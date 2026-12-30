import crypto from 'node:crypto'
import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryOne, queryRows, withTransaction, type TxContext } from './pool'

// --- coupon.repository.ts ---
export interface CouponRow extends RowDataPacket {
  id: number
  code: string
  description: string | null
  discount_type: 'percentage' | 'fixed'
  discount_value: number
  min_order_amount: number
  max_discount_amount: number | null
  usage_limit: number | null
  used_count: number
  per_user_limit: number
  starts_at: string | null
  expires_at: string | null
  is_active: number
}

export function assertCouponWithinLimits(
  coupon: { usage_limit: number | null; used_count: number; per_user_limit: number },
  userUsageCount: number
): { ok: true } | { ok: false; error: string } {
  if (coupon.usage_limit != null && Number(coupon.used_count) >= Number(coupon.usage_limit)) {
    return { ok: false, error: 'This coupon has reached its usage limit.' }
  }
  if (Number(coupon.per_user_limit) > 0 && userUsageCount >= Number(coupon.per_user_limit)) {
    return { ok: false, error: 'You have already reached the usage limit for this coupon.' }
  }
  return { ok: true }
}

export async function validateCouponForSubtotal(
  code: string,
  subtotal: number,
  identity?: { userId?: number | null; customerEmail?: string | null }
) {
  const coupon = await queryOne<CouponRow>(
    `SELECT * FROM coupons
     WHERE code = ? AND is_active = 1
       AND (starts_at IS NULL OR starts_at <= NOW())
       AND (expires_at IS NULL OR expires_at >= NOW())
     LIMIT 1`,
    [code.trim().toUpperCase()]
  )

  if (!coupon) {
    return { valid: false as const, error: 'Invalid or expired coupon code.' }
  }

  let userUsageCount = 0
  if (identity?.userId || identity?.customerEmail) {
    const email = identity.customerEmail?.trim().toLowerCase() || ''
    const row = identity.userId
      ? await queryOne<RowDataPacket & { cnt: number }>(
          'SELECT COUNT(*) AS cnt FROM coupon_usages WHERE coupon_id = ? AND (user_id = ? OR (? != \'\' AND customer_email = ?))',
          [coupon.id, identity.userId, email, email]
        )
      : await queryOne<RowDataPacket & { cnt: number }>(
          'SELECT COUNT(*) AS cnt FROM coupon_usages WHERE coupon_id = ? AND customer_email = ?',
          [coupon.id, email]
        )
    userUsageCount = Number(row?.cnt ?? 0)
  }

  const limitCheck = assertCouponWithinLimits(coupon, userUsageCount)
  if (!limitCheck.ok) {
    return { valid: false as const, error: limitCheck.error }
  }
  if (subtotal < Number(coupon.min_order_amount)) {
    return {
      valid: false as const,
      error: `Minimum order of ₹${Number(coupon.min_order_amount)} required for ${coupon.code}.`,
    }
  }

  let discount =
    coupon.discount_type === 'percentage'
      ? (subtotal * Number(coupon.discount_value)) / 100
      : Number(coupon.discount_value)

  if (coupon.max_discount_amount != null) {
    discount = Math.min(discount, Number(coupon.max_discount_amount))
  }
  discount = Math.min(subtotal, Math.round(discount * 100) / 100)

  return { valid: true as const, coupon, discount }
}

export async function listCouponsForAdmin() {
  return queryRows<CouponRow[]>('SELECT * FROM coupons ORDER BY id DESC')
}

export async function createCoupon(input: {
  code: string
  description?: string | null
  discount_type: 'percentage' | 'fixed'
  discount_value: number
  min_order_amount: number
  max_discount_amount?: number | null
  usage_limit?: number | null
  expires_at?: string | null
  is_active: boolean
}) {
  const res = await executeSql(
    `INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, expires_at, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.code.trim().toUpperCase(),
      input.description ?? null,
      input.discount_type,
      input.discount_value,
      input.min_order_amount,
      input.max_discount_amount ?? null,
      input.usage_limit ?? null,
      input.expires_at ?? null,
      input.is_active ? 1 : 0,
    ]
  )
  return res.insertId
}

export async function toggleCouponStatus(id: number, isActive: boolean) {
  await executeSql('UPDATE coupons SET is_active = ? WHERE id = ?', [isActive ? 1 : 0, id])
}

export async function deleteCoupon(id: number) {
  await executeSql('DELETE FROM coupons WHERE id = ?', [id])
}

// --- shipping.repository.ts ---
export interface ShippingMethodRow extends RowDataPacket {
  id: number
  name: string
  code: string
  description: string | null
  flat_rate: number
  free_shipping_threshold: number | null
  estimated_days: string
  is_active: number
}

export async function getActiveShippingMethod(): Promise<ShippingMethodRow | null> {
  return queryOne<ShippingMethodRow>(
    'SELECT * FROM shipping_methods WHERE is_active = 1 ORDER BY id ASC LIMIT 1'
  )
}

export async function calculateShippingFee(subtotalAfterDiscount: number): Promise<{
  methodId: number | null
  shippingAmount: number
}> {
  const method = await getActiveShippingMethod()
  if (!method) {
    return {
      methodId: null,
      shippingAmount: subtotalAfterDiscount >= 699 || subtotalAfterDiscount === 0 ? 0 : 49,
    }
  }
  const threshold = method.free_shipping_threshold != null ? Number(method.free_shipping_threshold) : 699
  const fee = subtotalAfterDiscount >= threshold || subtotalAfterDiscount === 0 ? 0 : Number(method.flat_rate)
  return { methodId: method.id, shippingAmount: fee }
}

export async function listShippingMethodsForAdmin() {
  return queryRows<ShippingMethodRow[]>('SELECT * FROM shipping_methods ORDER BY id ASC')
}

export async function updateShippingMethod(
  id: number,
  input: { flat_rate: number; free_shipping_threshold: number | null; estimated_days: string; is_active: boolean }
) {
  await executeSql(
    'UPDATE shipping_methods SET flat_rate = ?, free_shipping_threshold = ?, estimated_days = ?, is_active = ? WHERE id = ?',
    [input.flat_rate, input.free_shipping_threshold, input.estimated_days, input.is_active ? 1 : 0, id]
  )
}

// --- order.repository.ts ---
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
    // Lock and deduct inventory rows in deterministic order before creating the order
    // so concurrent purchases for the same stock item serialize cleanly without deadlocks.
    if (input.deductInventoryImmediately && input.items.length > 0) {
      const sortedItems = [...input.items].sort((a, b) => {
        if (a.productId !== b.productId) return a.productId - b.productId
        return (a.variantId ?? 0) - (b.variantId ?? 0)
      })

      for (const item of sortedItems) {
        const invRow = await tx.queryOne<RowDataPacket & { id: number; stock_quantity: number }>(
          `SELECT id, stock_quantity
           FROM inventory
           WHERE product_id = ? AND (variant_id <=> ?)
           FOR UPDATE`,
          [item.productId, item.variantId]
        )
        if (!invRow || Number(invRow.stock_quantity) < item.quantity) {
          throw new Error(`Insufficient stock for ${item.productName}`)
        }

        const invRes = await tx.execute(
          `UPDATE inventory
           SET stock_quantity = stock_quantity - ?
           WHERE id = ? AND stock_quantity >= ?`,
          [item.quantity, invRow.id, item.quantity]
        )
        if (invRes.affectedRows === 0) {
          throw new Error(`Insufficient stock for ${item.productName}`)
        }
      }
    }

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

    if (input.items.length > 0) {
      const itemPlaceholders = input.items.map(() => '(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').join(', ')
      const itemParams = input.items.flatMap((item) => [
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
      ])
      await tx.execute(
        `INSERT INTO order_items (
          order_id, product_id, variant_id, product_name, variant_name, sku, image_url, unit_price, quantity, line_total
        ) VALUES ${itemPlaceholders}`,
        itemParams
      )
    }

    if (input.couponId) {
      const couponRow = await tx.queryOne<
        RowDataPacket & {
          id: number
          usage_limit: number | null
          used_count: number
          per_user_limit: number
          is_active: number
        }
      >(
        'SELECT id, usage_limit, used_count, per_user_limit, is_active FROM coupons WHERE id = ? FOR UPDATE',
        [input.couponId]
      )
      if (!couponRow || !couponRow.is_active) {
        throw new Error('Coupon is no longer active.')
      }

      const email = input.customerEmail.toLowerCase()
      const usageRow = input.userId
        ? await tx.queryOne<RowDataPacket & { cnt: number }>(
            'SELECT COUNT(*) AS cnt FROM coupon_usages WHERE coupon_id = ? AND (user_id = ? OR customer_email = ?)',
            [input.couponId, input.userId, email]
          )
        : await tx.queryOne<RowDataPacket & { cnt: number }>(
            'SELECT COUNT(*) AS cnt FROM coupon_usages WHERE coupon_id = ? AND customer_email = ?',
            [input.couponId, email]
          )

      const limitCheck = assertCouponWithinLimits(couponRow, Number(usageRow?.cnt ?? 0))
      if (!limitCheck.ok) {
        throw new Error(limitCheck.error)
      }

      const updRes = await tx.execute(
        `UPDATE coupons
         SET used_count = used_count + 1
         WHERE id = ? AND (usage_limit IS NULL OR used_count < usage_limit)`,
        [input.couponId]
      )
      if (updRes.affectedRows === 0) {
        throw new Error('This coupon has reached its usage limit.')
      }

      await tx.execute(
        `INSERT INTO coupon_usages (coupon_id, order_id, user_id, customer_email, discount_applied)
         VALUES (?, ?, ?, ?, ?)`,
        [input.couponId, orderId, input.userId, email, input.discountAmount]
      )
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

async function hydrateOrderDetails(order: OrderRow) {
  const [items, history, shipments, payments] = await Promise.all([
    queryRows<RowDataPacket[]>(
      'SELECT id, order_id, product_id, variant_id, product_name, variant_name, sku, image_url, unit_price, quantity, line_total FROM order_items WHERE order_id = ? ORDER BY id ASC',
      [order.id]
    ),
    queryRows<RowDataPacket[]>(
      'SELECT id, order_id, status, note, changed_by_admin_id, created_at FROM order_status_history WHERE order_id = ? ORDER BY created_at DESC',
      [order.id]
    ),
    queryRows<RowDataPacket[]>(
      'SELECT id, order_id, carrier, tracking_number, tracking_url, status, shipped_at, delivered_at, created_at FROM shipments WHERE order_id = ? ORDER BY created_at DESC',
      [order.id]
    ),
    queryRows<RowDataPacket[]>(
      'SELECT id, order_id, payment_reference, gateway, razorpay_order_id, razorpay_payment_id, amount, currency, status, method_detail, failure_reason, verified_at, created_at FROM payments WHERE order_id = ? ORDER BY created_at DESC',
      [order.id]
    ),
  ])

  return { order, items, history, shipments, payments }
}

export async function findOrderByReference(orderReference: string) {
  const order = await queryOne<OrderRow>(
    'SELECT * FROM orders WHERE order_reference = ? LIMIT 1',
    [orderReference]
  )
  if (!order) return null
  return hydrateOrderDetails(order)
}

export async function findOrderForTracking(orderReference: string, trackingTokenOrEmail: string) {
  const order = await queryOne<OrderRow>(
    `SELECT * FROM orders
     WHERE order_reference = ? AND (tracking_token = ? OR customer_email = ?)
     LIMIT 1`,
    [orderReference, trackingTokenOrEmail, trackingTokenOrEmail.toLowerCase()]
  )
  if (!order) return null
  return hydrateOrderDetails(order)
}

export async function listOrdersByUser(userId: number, limit = 20, offset = 0) {
  return queryRows<OrderRow[]>(
    `SELECT id, order_reference, tracking_token, subtotal, discount_amount, shipping_amount, grand_total,
            currency, payment_method, payment_status, order_status, created_at
     FROM orders
     WHERE user_id = ?
     ORDER BY created_at DESC
     LIMIT ? OFFSET ?`,
    [userId, limit, offset]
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
    `SELECT o.id, o.order_reference, o.user_id, o.is_guest, o.customer_name, o.customer_email, o.customer_phone,
            o.shipping_city, o.shipping_state, o.shipping_pincode, o.coupon_code,
            o.subtotal, o.discount_amount, o.shipping_amount, o.grand_total, o.currency,
            o.payment_method, o.payment_status, o.order_status, o.created_at
     FROM orders o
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
  const [
    [summary],
    [customerCount],
    [productCount],
    [lowStockCount],
    recentOrders,
    revenueByDay,
  ] = await Promise.all([
    queryRows<RowDataPacket[]>(`
      SELECT
        COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN grand_total ELSE 0 END), 0) AS total_revenue,
        COUNT(*) AS total_orders,
        SUM(CASE WHEN order_status = 'pending' THEN 1 ELSE 0 END) AS pending_orders,
        SUM(CASE WHEN payment_status = 'paid' THEN 1 ELSE 0 END) AS paid_orders,
        SUM(CASE WHEN payment_status = 'failed' THEN 1 ELSE 0 END) AS failed_payments,
        SUM(CASE WHEN payment_method = 'whatsapp' THEN 1 ELSE 0 END) AS whatsapp_orders,
        SUM(CASE WHEN payment_method = 'razorpay' THEN 1 ELSE 0 END) AS razorpay_orders
      FROM orders
    `),
    queryRows<RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM users'),
    queryRows<RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM products'),
    queryRows<RowDataPacket[]>(
      'SELECT COUNT(*) AS cnt FROM inventory WHERE stock_quantity <= low_stock_threshold'
    ),
    queryRows<OrderRow[]>(
      `SELECT id, order_reference, customer_name, customer_email, grand_total, payment_method, payment_status, order_status, created_at
       FROM orders
       ORDER BY created_at DESC
       LIMIT 8`
    ),
    queryRows<RowDataPacket[]>(`
      SELECT DATE(created_at) AS day,
             COUNT(*) AS orders_count,
             COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN grand_total ELSE 0 END), 0) AS revenue
      FROM orders
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 14 DAY)
      GROUP BY DATE(created_at)
      ORDER BY day ASC
    `),
  ])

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

// --- payment.repository.ts ---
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
  paidAmountPaise?: number
  paidCurrency?: string
  gatewayPayload?: Record<string, unknown> | null
}): Promise<{
  alreadyProcessed: boolean
  orderId: number
  orderReference: string
  outOfStockAfterExpiry: boolean
}> {
  return withTransaction(async (tx) => {
    const payment = await tx.queryOne<PaymentRow>(
      'SELECT * FROM payments WHERE razorpay_order_id = ? FOR UPDATE',
      [input.razorpayOrderId]
    )
    if (!payment) {
      throw new Error('Payment record not found for Razorpay order')
    }

    if (input.paidCurrency && input.paidCurrency !== payment.currency) {
      throw new Error(`Currency mismatch: expected ${payment.currency}, got ${input.paidCurrency}`)
    }
    if (typeof input.paidAmountPaise === 'number') {
      const expectedPaise = Math.round(Number(payment.amount) * 100)
      if (input.paidAmountPaise !== expectedPaise) {
        throw new Error(
          `Payment amount mismatch: expected ${expectedPaise} paise, got ${input.paidAmountPaise}`
        )
      }
    }

    const order = await tx.queryOne<
      RowDataPacket & {
        id: number
        order_reference: string
        payment_status: string
        order_status: string
        inventory_deducted: number
        coupon_id: number | null
      }
    >(
      'SELECT id, order_reference, payment_status, order_status, inventory_deducted, coupon_id FROM orders WHERE id = ? FOR UPDATE',
      [payment.order_id]
    )
    if (!order) {
      throw new Error('Order not found')
    }

    if (payment.status === 'captured' || order.payment_status === 'paid') {
      return {
        alreadyProcessed: true,
        orderId: order.id,
        orderReference: order.order_reference,
        outOfStockAfterExpiry: false,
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

    let nextOrderStatus: string = order.order_status === 'pending' ? 'confirmed' : order.order_status
    let nextInventoryDeducted = Number(order.inventory_deducted) === 1 ? 1 : 0
    let outOfStockAfterExpiry = false
    let historyNote = `Razorpay payment captured (${input.razorpayPaymentId})`

    // Only re-reserve stock if reservation was previously released (e.g. captured after expiry)
    if (!nextInventoryDeducted) {
      const items = await tx.queryRows<
        Array<RowDataPacket & { product_id: number | null; variant_id: number | null; quantity: number; product_name: string }>
      >('SELECT product_id, variant_id, quantity, product_name FROM order_items WHERE order_id = ?', [order.id])

      const productIds = Array.from(
        new Set(items.map((i) => i.product_id).filter((id): id is number => id !== null))
      )
      const invRows =
        productIds.length > 0
          ? await tx.queryRows<
              Array<RowDataPacket & { id: number; product_id: number; variant_id: number | null; stock_quantity: number }>
            >(
              `SELECT id, product_id, variant_id, stock_quantity
               FROM inventory
               WHERE product_id IN (${productIds.map(() => '?').join(',')})
               FOR UPDATE`,
              productIds
            )
          : []

      const canReserveAll = items.every((item) => {
        if (!item.product_id) return true
        const row = invRows.find(
          (inv) => inv.product_id === item.product_id && (inv.variant_id ?? null) === (item.variant_id ?? null)
        )
        return Number(row?.stock_quantity ?? 0) >= Number(item.quantity)
      })

      if (canReserveAll) {
        for (const item of items) {
          if (!item.product_id) continue
          await tx.execute(
            `UPDATE inventory
             SET stock_quantity = stock_quantity - ?
             WHERE product_id = ? AND (variant_id <=> ?) AND stock_quantity >= ?`,
            [item.quantity, item.product_id, item.variant_id, item.quantity]
          )
        }
        nextInventoryDeducted = 1
        nextOrderStatus = 'confirmed'
        historyNote = `Razorpay payment captured after expiry (${input.razorpayPaymentId}); stock re-reserved`
      } else {
        nextInventoryDeducted = 0
        nextOrderStatus = 'pending'
        outOfStockAfterExpiry = true
        historyNote = `Razorpay payment captured after expiry (${input.razorpayPaymentId}) — OUT OF STOCK; manual review/refund required`
      }
    }

    await tx.execute(
      `UPDATE orders
       SET payment_status = 'paid',
           order_status = ?,
           inventory_deducted = ?
       WHERE id = ?`,
      [nextOrderStatus, nextInventoryDeducted, order.id]
    )

    await tx.execute(
      `INSERT INTO order_status_history (order_id, status, note)
       VALUES (?, ?, ?)`,
      [order.id, nextOrderStatus, historyNote]
    )

    return {
      alreadyProcessed: false,
      orderId: order.id,
      orderReference: order.order_reference,
      outOfStockAfterExpiry,
    }
  })
}

async function releaseOrderReservationTx(
  tx: TxContext,
  orderId: number,
  note: string
) {
  const order = await tx.queryOne<
    RowDataPacket & {
      id: number
      order_status: string
      payment_status: string
      inventory_deducted: number
      coupon_id: number | null
    }
  >(
    'SELECT id, order_status, payment_status, inventory_deducted, coupon_id FROM orders WHERE id = ? FOR UPDATE',
    [orderId]
  )
  if (!order || order.payment_status === 'paid' || !order.inventory_deducted) {
    return false
  }

  const items = await tx.queryRows<
    Array<RowDataPacket & { product_id: number | null; variant_id: number | null; quantity: number }>
  >('SELECT product_id, variant_id, quantity FROM order_items WHERE order_id = ?', [order.id])

  for (const item of items) {
    if (!item.product_id) continue
    await tx.execute(
      `UPDATE inventory
       SET stock_quantity = stock_quantity + ?
       WHERE product_id = ? AND (variant_id <=> ?)`,
      [item.quantity, item.product_id, item.variant_id]
    )
  }

  if (order.coupon_id) {
    const delRes = await tx.execute('DELETE FROM coupon_usages WHERE order_id = ?', [order.id])
    if (delRes.affectedRows > 0) {
      await tx.execute('UPDATE coupons SET used_count = GREATEST(0, used_count - 1) WHERE id = ?', [
        order.coupon_id,
      ])
    }
  }

  await tx.execute(
    `UPDATE orders
     SET inventory_deducted = 0,
         payment_status = 'failed',
         order_status = CASE WHEN order_status = 'pending' THEN 'cancelled' ELSE order_status END
     WHERE id = ?`,
    [order.id]
  )

  await tx.execute(
    `INSERT INTO order_status_history (order_id, status, note)
     VALUES (?, 'cancelled', ?)`,
    [order.id, note]
  )

  return true
}

export async function releaseExpiredRazorpayReservations(expiryMinutes = 15): Promise<number> {
  const safeMinutes = Math.max(1, Math.floor(expiryMinutes))
  const candidates = await queryRows<Array<RowDataPacket & { id: number }>>(
    `SELECT id
     FROM orders
     WHERE payment_method = 'razorpay'
       AND payment_status = 'pending'
       AND order_status = 'pending'
       AND inventory_deducted = 1
       AND created_at <= DATE_SUB(NOW(), INTERVAL ? MINUTE)
     ORDER BY id ASC
     LIMIT 100`,
    [safeMinutes]
  )

  let released = 0
  for (const row of candidates) {
    const didRelease = await withTransaction(async (tx) => {
      const ok = await releaseOrderReservationTx(
        tx,
        row.id,
        `Unpaid Razorpay reservation expired after ${safeMinutes} minutes`
      )
      if (ok) {
        await tx.execute(
          `UPDATE payments
           SET status = 'failed', failure_reason = 'Reservation expired'
           WHERE order_id = ? AND status IN ('created', 'pending')`,
          [row.id]
        )
      }
      return ok
    })
    if (didRelease) released += 1
  }

  return released
}

export async function failOrderAndReleaseReservation(orderId: number, reason: string) {
  await withTransaction(async (tx) => {
    await releaseOrderReservationTx(tx, orderId, reason)
    await tx.execute(
      `UPDATE payments
       SET status = 'failed', failure_reason = ?
       WHERE order_id = ? AND status IN ('created', 'pending')`,
      [reason.slice(0, 255), orderId]
    )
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

    const released = await releaseOrderReservationTx(
      tx,
      payment.order_id,
      `Razorpay payment failed: ${input.reason}`
    )
    if (!released) {
      await tx.execute("UPDATE orders SET payment_status = 'failed' WHERE id = ? AND payment_status != 'paid'", [
        payment.order_id,
      ])
    }
  })
}

export async function listPaymentsForAdmin(limit = 50, offset = 0) {
  return queryRows<RowDataPacket[]>(
    `SELECT p.*, o.order_reference, o.customer_name, o.customer_email
     FROM payments p
     JOIN orders o ON o.id = p.order_id
     ORDER BY p.created_at DESC
     LIMIT ? OFFSET ?`,
    [limit, offset]
  )
}

export function assertRefundWithinCapturedAmount(
  capturedAmount: number,
  alreadyRefunded: number,
  requestedAmount: number
) {
  const capturedPaise = Math.round(Number(capturedAmount) * 100)
  const refundedPaise = Math.round(Number(alreadyRefunded) * 100)
  const requestedPaise = Math.round(Number(requestedAmount) * 100)

  if (!Number.isFinite(requestedPaise) || requestedPaise <= 0) {
    throw new Error('Refund amount must be positive')
  }
  if (refundedPaise + requestedPaise > capturedPaise) {
    const remainingInr = Math.max(0, (capturedPaise - refundedPaise) / 100).toFixed(2)
    throw new Error(`Refund exceeds captured amount. Remaining refundable: ₹${remainingInr}`)
  }
}

export async function reserveRefundTransaction(input: {
  paymentId: number
  amount: number
  reason: string
  adminId: number
}) {
  const ref = `REF-${crypto.randomBytes(5).toString('hex').toUpperCase()}`
  return withTransaction(async (tx) => {
    const paymentRow = await tx.queryOne<
      RowDataPacket & {
        id: number
        order_id: number
        gateway: string
        razorpay_payment_id: string | null
        amount: number
        status: string
      }
    >(
      `SELECT id, order_id, gateway, razorpay_payment_id, amount, status
       FROM payments
       WHERE id = ?
       FOR UPDATE`,
      [input.paymentId]
    )

    if (!paymentRow || paymentRow.status !== 'captured') {
      throw new Error('Only captured payments can be refunded')
    }

    const orderRow = await tx.queryOne<
      RowDataPacket & {
        order_reference: string
        customer_email: string
        customer_name: string
      }
    >(
      'SELECT order_reference, customer_email, customer_name FROM orders WHERE id = ? LIMIT 1',
      [paymentRow.order_id]
    )
    const payment = {
      ...paymentRow,
      order_reference: orderRow?.order_reference ?? '',
      customer_email: orderRow?.customer_email ?? '',
      customer_name: orderRow?.customer_name ?? '',
    }

    const existingRefunds = await tx.queryRows<Array<RowDataPacket & { amount: number }>>(
      `SELECT amount
       FROM payment_refunds
       WHERE payment_id = ? AND status IN ('pending', 'processed')
       FOR UPDATE`,
      [payment.id]
    )
    const totalRefunded = existingRefunds.reduce((sum, r) => sum + Number(r.amount), 0)

    assertRefundWithinCapturedAmount(
      Number(payment.amount),
      totalRefunded,
      input.amount
    )

    const ins = await tx.execute(
      `INSERT INTO payment_refunds
         (payment_id, order_id, refund_reference, amount, reason, status, processed_by_admin_id)
       VALUES (?, ?, ?, ?, ?, 'pending', ?)`,
      [payment.id, payment.order_id, ref, input.amount, input.reason, input.adminId]
    )

    return {
      refundId: ins.insertId,
      refundReference: ref,
      payment,
    }
  })
}

export async function finalizeRefundTransaction(input: {
  refundId: number
  paymentId: number
  orderId: number
  refundReference: string
  razorpayRefundId?: string | null
  reason: string
  adminId: number
  status: 'processed' | 'failed'
  payload?: Record<string, unknown> | null
}) {
  await withTransaction(async (tx) => {
    const payment = await tx.queryOne<RowDataPacket & { id: number; amount: number }>(
      'SELECT id, amount FROM payments WHERE id = ? FOR UPDATE',
      [input.paymentId]
    )

    await tx.execute(
      `UPDATE payment_refunds
       SET status = ?,
           razorpay_refund_id = COALESCE(?, razorpay_refund_id),
           gateway_payload = COALESCE(?, gateway_payload)
       WHERE id = ?`,
      [
        input.status,
        input.razorpayRefundId ?? null,
        input.payload ? JSON.stringify(input.payload) : null,
        input.refundId,
      ]
    )

    if (input.status === 'processed' && payment) {
      const sumRow = await tx.queryOne<RowDataPacket & { total_refunded: number }>(
        `SELECT COALESCE(SUM(amount), 0) AS total_refunded
         FROM payment_refunds
         WHERE payment_id = ? AND status = 'processed'`,
        [input.paymentId]
      )
      const totalRefundedPaise = Math.round(Number(sumRow?.total_refunded ?? 0) * 100)
      const capturedPaise = Math.round(Number(payment.amount) * 100)
      const isFullRefund = totalRefundedPaise >= capturedPaise

      if (isFullRefund) {
        await tx.execute("UPDATE payments SET status = 'refunded' WHERE id = ?", [input.paymentId])
        await tx.execute("UPDATE orders SET payment_status = 'refunded', order_status = 'refunded' WHERE id = ?", [
          input.orderId,
        ])
      } else {
        await tx.execute("UPDATE orders SET payment_status = 'partially_refunded' WHERE id = ?", [
          input.orderId,
        ])
      }

      await tx.execute(
        "INSERT INTO order_status_history (order_id, status, note, changed_by_admin_id) VALUES (?, ?, ?, ?)",
        [
          input.orderId,
          isFullRefund ? 'refunded' : 'partially_refunded',
          `Refund processed (${input.refundReference}): ${input.reason}`,
          input.adminId,
        ]
      )
    }
  })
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
