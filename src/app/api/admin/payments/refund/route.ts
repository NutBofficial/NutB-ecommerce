import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'
import { createRazorpayRefund } from '@/lib/razorpay/client'
import { recordRefund } from '@/repositories/payment.repository'
import { queryOne } from '@/lib/db/query'
import { sendTransactionalEmail } from '@/lib/brevo/client'
import type { RowDataPacket } from 'mysql2/promise'

export async function POST(req: NextRequest) {
  const guard = await requireAdminApi('payments.manage')
  if (guard.error) return guard.error

  const body = (await req.json()) as {
    paymentId?: number
    amount?: number
    reason?: string
  }

  if (!body.paymentId || !body.amount || body.amount <= 0) {
    return NextResponse.json({ error: 'paymentId and positive amount are required' }, { status: 400 })
  }

  const payment = await queryOne<
    RowDataPacket & {
      id: number
      order_id: number
      gateway: string
      razorpay_payment_id: string | null
      amount: number
      status: string
      order_reference: string
      customer_email: string
      customer_name: string
    }
  >(
    `SELECT p.*, o.order_reference, o.customer_email, o.customer_name
     FROM payments p
     JOIN orders o ON o.id = p.order_id
     WHERE p.id = ? LIMIT 1`,
    [body.paymentId]
  )

  if (!payment || payment.status !== 'captured') {
    return NextResponse.json({ error: 'Only captured payments can be refunded' }, { status: 400 })
  }

  let rzpRefundId: string | null = null
  let payload: Record<string, unknown> | null = null

  if (payment.gateway === 'razorpay' && payment.razorpay_payment_id) {
    const res = await createRazorpayRefund({
      razorpayPaymentId: payment.razorpay_payment_id,
      amountInr: body.amount,
      notes: { reason: body.reason || 'Admin initiated refund' },
    })
    rzpRefundId = res.id
    payload = res as unknown as Record<string, unknown>
  }

  const refundRef = await recordRefund({
    paymentId: payment.id,
    orderId: payment.order_id,
    razorpayRefundId: rzpRefundId,
    amount: body.amount,
    reason: body.reason || 'Admin initiated refund',
    adminId: guard.session.sub,
    status: 'processed',
    payload,
  })

  await sendTransactionalEmail({
    templateKey: 'refund_confirmation',
    toEmail: payment.customer_email,
    toName: payment.customer_name,
    orderId: payment.order_id,
    fallbackSubject: `Refund Processed for Order ${payment.order_reference} | NUTB`,
    fallbackTitle: 'Refund Processed',
    fallbackBodyHtml: `<p>A refund of <strong>₹{{refundAmount}}</strong> for order <strong>{{orderReference}}</strong> has been processed.</p>`,
    variables: {
      orderReference: payment.order_reference,
      refundAmount: `₹${body.amount.toFixed(2)}`,
    },
  }).catch(() => undefined)

  return NextResponse.json({ ok: true, refundReference: refundRef })
}
