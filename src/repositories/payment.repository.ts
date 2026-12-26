import crypto from 'node:crypto'
import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryOne, queryRows } from '@/lib/db/query'
import { withTransaction } from '@/lib/db/transaction'

export interface PaymentRow extends RowDataPacket {
  id: number
  order_id: number
  payment_reference: string
  gateway: 'razorpay' | 'whatsapp' | 'manual'
  razorpay_order_id: string | null
  razorpay_payment_id: string | null
  razorpay_signature: string | null
  amount: number
  currency: string
  status: 'created' | 'pending' | 'captured' | 'failed' | 'refunded'
  method_detail: string | null
  failure_reason: string | null
  verified_at: string | null
  created_at: string
}

export async function createPaymentRecord(input: {
  orderId: number
  gateway: 'razorpay' | 'whatsapp' | 'manual'
  razorpayOrderId?: string | null
  amount: number
  status: 'created' | 'pending'
}) {
  const ref = `PAY-${crypto.randomBytes(6).toString('hex').toUpperCase()}`
  const res = await executeSql(
    `INSERT INTO payments (order_id, payment_reference, gateway, razorpay_order_id, amount, currency, status)
     VALUES (?, ?, ?, ?, ?, 'INR', ?)`,
    [input.orderId, ref, input.gateway, input.razorpayOrderId ?? null, input.amount, input.status]
  )
  return { id: res.insertId, paymentReference: ref }
}

export async function findPaymentByRazorpayOrderId(razorpayOrderId: string): Promise<PaymentRow | null> {
  return queryOne<PaymentRow>(
    'SELECT * FROM payments WHERE razorpay_order_id = ? LIMIT 1',
    [razorpayOrderId]
  )
}

export async function markRazorpayPaymentCapturedIdempotent(input: {
  razorpayOrderId: string
  razorpayPaymentId: string
  razorpaySignature?: string | null
  methodDetail?: string | null
  gatewayPayload?: Record<string, unknown> | null
}): Promise<{ alreadyProcessed: boolean; orderId: number; orderReference: string }> {
  return withTransaction(async (tx) => {
    const payment = await tx.queryOne<PaymentRow>(
      'SELECT * FROM payments WHERE razorpay_order_id = ? FOR UPDATE',
      [input.razorpayOrderId]
    )
    if (!payment) {
      throw new Error('Payment record not found for Razorpay order')
    }

    const order = await tx.queryOne<
      RowDataPacket & { id: number; order_reference: string; payment_status: string; inventory_deducted: number }
    >('SELECT id, order_reference, payment_status, inventory_deducted FROM orders WHERE id = ? FOR UPDATE', [
      payment.order_id,
    ])
    if (!order) {
      throw new Error('Order not found')
    }

    if (payment.status === 'captured' || order.payment_status === 'paid') {
      return {
        alreadyProcessed: true,
        orderId: order.id,
        orderReference: order.order_reference,
      }
    }

    await tx.execute(
      `UPDATE payments
       SET status = 'captured',
           razorpay_payment_id = ?,
           razorpay_signature = COALESCE(?, razorpay_signature),
           method_detail = COALESCE(?, method_detail),
           gateway_payload = COALESCE(?, gateway_payload),
           verified_at = NOW()
       WHERE id = ?`,
      [
        input.razorpayPaymentId,
        input.razorpaySignature ?? null,
        input.methodDetail ?? null,
        input.gatewayPayload ? JSON.stringify(input.gatewayPayload) : null,
        payment.id,
      ]
    )

    if (!order.inventory_deducted) {
      const items = await tx.queryRows<
        Array<RowDataPacket & { product_id: number | null; variant_id: number | null; quantity: number; product_name: string }>
      >('SELECT product_id, variant_id, quantity, product_name FROM order_items WHERE order_id = ?', [order.id])

      for (const item of items) {
        if (!item.product_id) continue
        await tx.execute(
          `UPDATE inventory
           SET stock_quantity = GREATEST(0, stock_quantity - ?)
           WHERE product_id = ? AND (? IS NULL OR variant_id = ?)`,
          [item.quantity, item.product_id, item.variant_id, item.variant_id]
        )
      }
    }

    await tx.execute(
      `UPDATE orders
       SET payment_status = 'paid',
           order_status = CASE WHEN order_status = 'pending' THEN 'confirmed' ELSE order_status END,
           inventory_deducted = 1
       WHERE id = ?`,
      [order.id]
    )

    await tx.execute(
      `INSERT INTO order_status_history (order_id, status, note)
       VALUES (?, 'confirmed', ?)`,
      [order.id, `Razorpay payment captured (${input.razorpayPaymentId})`]
    )

    return {
      alreadyProcessed: false,
      orderId: order.id,
      orderReference: order.order_reference,
    }
  })
}

export async function markRazorpayPaymentFailed(input: {
  razorpayOrderId: string
  reason: string
  gatewayPayload?: Record<string, unknown> | null
}) {
  await withTransaction(async (tx) => {
    const payment = await tx.queryOne<PaymentRow>(
      'SELECT * FROM payments WHERE razorpay_order_id = ? FOR UPDATE',
      [input.razorpayOrderId]
    )
    if (!payment || payment.status === 'captured') return

    await tx.execute(
      `UPDATE payments
       SET status = 'failed', failure_reason = ?, gateway_payload = COALESCE(?, gateway_payload)
       WHERE id = ?`,
      [input.reason, input.gatewayPayload ? JSON.stringify(input.gatewayPayload) : null, payment.id]
    )

    await tx.execute("UPDATE orders SET payment_status = 'failed' WHERE id = ?", [payment.order_id])
  })
}

export async function listPaymentsForAdmin(limit = 100) {
  return queryRows<RowDataPacket[]>(
    `SELECT p.*, o.order_reference, o.customer_name, o.customer_email
     FROM payments p
     JOIN orders o ON o.id = p.order_id
     ORDER BY p.created_at DESC
     LIMIT ?`,
    [limit]
  )
}

export async function recordRefund(input: {
  paymentId: number
  orderId: number
  razorpayRefundId?: string | null
  amount: number
  reason: string
  adminId: number
  status: 'processed' | 'failed'
  payload?: Record<string, unknown> | null
}) {
  const ref = `REF-${crypto.randomBytes(5).toString('hex').toUpperCase()}`
  await withTransaction(async (tx) => {
    await tx.execute(
      `INSERT INTO payment_refunds (payment_id, order_id, refund_reference, razorpay_refund_id, amount, reason, status, processed_by_admin_id, gateway_payload)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.paymentId,
        input.orderId,
        ref,
        input.razorpayRefundId ?? null,
        input.amount,
        input.reason,
        input.status,
        input.adminId,
        input.payload ? JSON.stringify(input.payload) : null,
      ]
    )
    if (input.status === 'processed') {
      await tx.execute("UPDATE payments SET status = 'refunded' WHERE id = ?", [input.paymentId])
      await tx.execute("UPDATE orders SET payment_status = 'refunded', order_status = 'refunded' WHERE id = ?", [
        input.orderId,
      ])
      await tx.execute(
        "INSERT INTO order_status_history (order_id, status, note, changed_by_admin_id) VALUES (?, 'refunded', ?, ?)",
        [input.orderId, `Refund processed (${ref}): ${input.reason}`, input.adminId]
      )
    }
  })
  return ref
}
