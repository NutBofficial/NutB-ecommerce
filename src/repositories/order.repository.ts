import crypto from 'node:crypto'
import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryOne, queryRows } from '@/lib/db/query'
import { withTransaction } from '@/lib/db/transaction'

export interface OrderRow extends RowDataPacket {
  id: number
  order_reference: string
  tracking_token: string
  user_id: number | null
  is_guest: number
  customer_name: string
  customer_email: string
  customer_phone: string
  shipping_address_line1: string
  shipping_address_line2: string | null
  shipping_city: string
  shipping_state: string
  shipping_pincode: string
  shipping_country: string
  shipping_method_id: number | null
  coupon_id: number | null
  coupon_code: string | null
  subtotal: number
  discount_amount: number
  shipping_amount: number
  tax_amount: number
  grand_total: number
  currency: string
  payment_method: 'razorpay' | 'whatsapp' | 'cod'
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded'
  order_status: 'pending' | 'confirmed' | 'processing' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
  inventory_deducted: number
  notes: string | null
  created_at: string
  updated_at: string
}

export function generateOrderReference(): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '')
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase()
  return `NUTB-${datePart}-${randPart}`
}

export async function createOrderTransaction(input: {
  userId: number | null
  customerName: string
  customerEmail: string
  customerPhone: string
  addressLine1: string
  addressLine2?: string | null
  city: string
  state: string
  pincode: string
  country: string
  shippingMethodId: number | null
  couponId: number | null
  couponCode: string | null
  subtotal: number
  discountAmount: number
  shippingAmount: number
  taxAmount: number
  grandTotal: number
  paymentMethod: 'razorpay' | 'whatsapp'
  notes?: string | null
  deductInventoryImmediately: boolean
  items: Array<{
    productId: number
    variantId: number | null
    productName: string
    variantName: string | null
    sku: string
    imageUrl: string | null
    unitPrice: number
    quantity: number
    lineTotal: number
  }>
}) {
  return withTransaction(async (tx) => {
    const orderReference = generateOrderReference()
    const trackingToken = crypto.randomBytes(16).toString('hex')

    const orderRes = await tx.execute(
      `INSERT INTO orders (
        order_reference, tracking_token, user_id, is_guest,
        customer_name, customer_email, customer_phone,
        shipping_address_line1, shipping_address_line2, shipping_city, shipping_state, shipping_pincode, shipping_country,
        shipping_method_id, coupon_id, coupon_code,
        subtotal, discount_amount, shipping_amount, tax_amount, grand_total, currency,
        payment_method, payment_status, order_status, inventory_deducted, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'INR', ?, 'pending', 'pending', ?, ?)`,
      [
        orderReference,
        trackingToken,
        input.userId,
        input.userId ? 0 : 1,
        input.customerName,
        input.customerEmail.toLowerCase(),
        input.customerPhone,
        input.addressLine1,
        input.addressLine2 ?? null,
        input.city,
        input.state,
        input.pincode,
        input.country,
        input.shippingMethodId,
        input.couponId,
        input.couponCode,
        input.subtotal,
        input.discountAmount,
        input.shippingAmount,
        input.taxAmount,
        input.grandTotal,
        input.paymentMethod,
        input.deductInventoryImmediately ? 1 : 0,
        input.notes ?? null,
      ]
    )

    const orderId = orderRes.insertId

    for (const item of input.items) {
      await tx.execute(
        `INSERT INTO order_items (
          order_id, product_id, variant_id, product_name, variant_name, sku, image_url, unit_price, quantity, line_total
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.productId,
          item.variantId,
          item.productName,
          item.variantName,
          item.sku,
          item.imageUrl,
          item.unitPrice,
          item.quantity,
          item.lineTotal,
        ]
      )

      if (input.deductInventoryImmediately) {
        const invRes = await tx.execute(
          `UPDATE inventory
           SET stock_quantity = stock_quantity - ?
           WHERE product_id = ? AND (? IS NULL OR variant_id = ?) AND stock_quantity >= ?`,
          [item.quantity, item.productId, item.variantId, item.variantId, item.quantity]
        )
        if (invRes.affectedRows === 0) {
          throw new Error(`Insufficient stock for ${item.productName}`)
        }
      }
    }

    if (input.couponId) {
      await tx.execute(
        `INSERT INTO coupon_usages (coupon_id, order_id, user_id, customer_email, discount_applied)
         VALUES (?, ?, ?, ?, ?)`,
        [input.couponId, orderId, input.userId, input.customerEmail.toLowerCase(), input.discountAmount]
      )
      await tx.execute('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?', [input.couponId])
    }

    await tx.execute(
      `INSERT INTO order_status_history (order_id, status, note)
       VALUES (?, 'pending', ?)`,
      [
        orderId,
        input.paymentMethod === 'whatsapp'
          ? 'WhatsApp order created (payment pending)'
          : 'Order created awaiting Razorpay payment',
      ]
    )

    return { orderId, orderReference, trackingToken }
  })
}

export async function findOrderByReference(orderReference: string) {
  const order = await queryOne<OrderRow>(
    'SELECT * FROM orders WHERE order_reference = ? LIMIT 1',
    [orderReference]
  )
  if (!order) return null

  const items = await queryRows<RowDataPacket[]>(
    'SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC',
    [order.id]
  )
  const history = await queryRows<RowDataPacket[]>(
    'SELECT * FROM order_status_history WHERE order_id = ? ORDER BY created_at DESC',
    [order.id]
  )
  const shipments = await queryRows<RowDataPacket[]>(
    'SELECT * FROM shipments WHERE order_id = ? ORDER BY created_at DESC',
    [order.id]
  )
  const payments = await queryRows<RowDataPacket[]>(
    'SELECT * FROM payments WHERE order_id = ? ORDER BY created_at DESC',
    [order.id]
  )

  return { order, items, history, shipments, payments }
}

export async function findOrderForTracking(orderReference: string, trackingTokenOrEmail: string) {
  const row = await queryOne<OrderRow>(
    `SELECT * FROM orders
     WHERE order_reference = ? AND (tracking_token = ? OR customer_email = ?)
     LIMIT 1`,
    [orderReference, trackingTokenOrEmail, trackingTokenOrEmail.toLowerCase()]
  )
  if (!row) return null
  return findOrderByReference(row.order_reference)
}

export async function listOrdersByUser(userId: number) {
  return queryRows<OrderRow[]>(
    'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
    [userId]
  )
}

export async function listOrdersForAdmin(filters?: {
  search?: string
  paymentMethod?: string
  paymentStatus?: string
  orderStatus?: string
  limit?: number
  offset?: number
}) {
  const conditions = ['1 = 1']
  const params: (string | number)[] = []

  if (filters?.search?.trim()) {
    const q = `%${filters.search.trim()}%`
    conditions.push('(o.order_reference LIKE ? OR o.customer_name LIKE ? OR o.customer_email LIKE ? OR o.customer_phone LIKE ?)')
    params.push(q, q, q, q)
  }
  if (filters?.paymentMethod) {
    conditions.push('o.payment_method = ?')
    params.push(filters.paymentMethod)
  }
  if (filters?.paymentStatus) {
    conditions.push('o.payment_status = ?')
    params.push(filters.paymentStatus)
  }
  if (filters?.orderStatus) {
    conditions.push('o.order_status = ?')
    params.push(filters.orderStatus)
  }

  params.push(filters?.limit ?? 50, filters?.offset ?? 0)

  return queryRows<OrderRow[]>(
    `SELECT o.* FROM orders o
     WHERE ${conditions.join(' AND ')}
     ORDER BY o.created_at DESC
     LIMIT ? OFFSET ?`,
    params
  )
}

export async function updateOrderStatusByAdmin(input: {
  orderId: number
  orderStatus: OrderRow['order_status']
  paymentStatus?: OrderRow['payment_status']
  note?: string
  adminId: number
}) {
  await withTransaction(async (tx) => {
    if (input.paymentStatus) {
      await tx.execute('UPDATE orders SET order_status = ?, payment_status = ? WHERE id = ?', [
        input.orderStatus,
        input.paymentStatus,
        input.orderId,
      ])
    } else {
      await tx.execute('UPDATE orders SET order_status = ? WHERE id = ?', [
        input.orderStatus,
        input.orderId,
      ])
    }

    await tx.execute(
      'INSERT INTO order_status_history (order_id, status, note, changed_by_admin_id) VALUES (?, ?, ?, ?)',
      [input.orderId, input.orderStatus, input.note || `Updated to ${input.orderStatus}`, input.adminId]
    )
  })
}

export async function addOrderShipment(input: {
  orderId: number
  carrier: string
  trackingNumber: string
  trackingUrl?: string | null
  adminId: number
}) {
  await withTransaction(async (tx) => {
    await tx.execute(
      `INSERT INTO shipments (order_id, carrier, tracking_number, tracking_url, status, shipped_at)
       VALUES (?, ?, ?, ?, 'in_transit', NOW())`,
      [input.orderId, input.carrier, input.trackingNumber, input.trackingUrl ?? null]
    )
    await tx.execute("UPDATE orders SET order_status = 'shipped' WHERE id = ?", [input.orderId])
    await tx.execute(
      `INSERT INTO order_status_history (order_id, status, note, changed_by_admin_id)
       VALUES (?, 'shipped', ?, ?)`,
      [input.orderId, `Shipped via ${input.carrier} (${input.trackingNumber})`, input.adminId]
    )
  })
}

export async function getDashboardAnalytics() {
  const [summary] = await queryRows<RowDataPacket[]>(`
    SELECT
      COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN grand_total ELSE 0 END), 0) AS total_revenue,
      COUNT(*) AS total_orders,
      SUM(CASE WHEN order_status = 'pending' THEN 1 ELSE 0 END) AS pending_orders,
      SUM(CASE WHEN payment_status = 'paid' THEN 1 ELSE 0 END) AS paid_orders,
      SUM(CASE WHEN payment_status = 'failed' THEN 1 ELSE 0 END) AS failed_payments,
      SUM(CASE WHEN payment_method = 'whatsapp' THEN 1 ELSE 0 END) AS whatsapp_orders,
      SUM(CASE WHEN payment_method = 'razorpay' THEN 1 ELSE 0 END) AS razorpay_orders
    FROM orders
  `)

  const [customerCount] = await queryRows<RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM users')
  const [productCount] = await queryRows<RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM products')
  const [lowStockCount] = await queryRows<RowDataPacket[]>(
    'SELECT COUNT(*) AS cnt FROM inventory WHERE stock_quantity <= low_stock_threshold'
  )

  const recentOrders = await queryRows<OrderRow[]>(
    'SELECT * FROM orders ORDER BY created_at DESC LIMIT 8'
  )

  const revenueByDay = await queryRows<RowDataPacket[]>(`
    SELECT DATE(created_at) AS day,
           COUNT(*) AS orders_count,
           COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN grand_total ELSE 0 END), 0) AS revenue
    FROM orders
    WHERE created_at >= DATE_SUB(NOW(), INTERVAL 14 DAY)
    GROUP BY DATE(created_at)
    ORDER BY day ASC
  `)

  return {
    totalRevenue: Number(summary?.total_revenue ?? 0),
    totalOrders: Number(summary?.total_orders ?? 0),
    pendingOrders: Number(summary?.pending_orders ?? 0),
    paidOrders: Number(summary?.paid_orders ?? 0),
    failedPayments: Number(summary?.failed_payments ?? 0),
    whatsappOrders: Number(summary?.whatsapp_orders ?? 0),
    razorpayOrders: Number(summary?.razorpay_orders ?? 0),
    totalCustomers: Number(customerCount?.cnt ?? 0),
    totalProducts: Number(productCount?.cnt ?? 0),
    lowStockCount: Number(lowStockCount?.cnt ?? 0),
    recentOrders,
    revenueByDay,
  }
}
