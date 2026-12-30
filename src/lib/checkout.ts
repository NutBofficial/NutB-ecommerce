import type { RowDataPacket } from 'mysql2/promise'
import { queryRows } from '@/lib/db/pool'
import {
  calculateShippingFee,
  createOrderTransaction,
  createPaymentRecord,
  failOrderAndReleaseReservation,
  releaseExpiredRazorpayReservations,
  validateCouponForSubtotal,
} from '@/lib/db/order-repo'
import { createAdminNotification } from '@/lib/db/cms-repo'
import { createRazorpayOrder } from '@/lib/razorpay'
import { getPublicWebsiteSettings } from '@/lib/db/cms-repo'
import {
  buildWhatsAppClickToChatUrl,
  formatWhatsAppOrderMessage,
  sendWhatsAppAdminNotification,
} from '@/lib/whatsapp'

export interface CheckoutLineInput {
  productId: number
  variantId?: number | null
  quantity: number
}

export interface CheckoutLineInput {
  productId: number
  variantId?: number | null
  quantity: number
}

export interface CheckoutProductRecord {
  id: number
  name: string
  sku: string
  price: number
  short_size_label: string | null
  is_published: number
}

export interface CheckoutVariantRecord {
  id: number
  product_id: number
  name: string
  sku: string
  price: number
  is_active: number
}

export interface CheckoutInventoryRecord {
  product_id: number
  variant_id: number | null
  stock_quantity: number
}

export interface CheckoutImageRecord {
  product_id: number
  image_url: string
}

export function resolveCheckoutLines(
  items: CheckoutLineInput[],
  data: {
    products: CheckoutProductRecord[]
    variants: CheckoutVariantRecord[]
    inventory: CheckoutInventoryRecord[]
    images: CheckoutImageRecord[]
  }
) {
  const productMap = new Map(data.products.map((p) => [p.id, p]))
  const imageMap = new Map<number, string>()
  for (const img of data.images) {
    if (!imageMap.has(img.product_id)) imageMap.set(img.product_id, img.image_url)
  }
  const variantMap = new Map(data.variants.map((v) => [`${v.product_id}:${v.id}`, v]))

  let subtotal = 0
  const resolvedItems: Array<{
    productId: number
    variantId: number | null
    productName: string
    variantName: string | null
    sku: string
    imageUrl: string | null
    unitPrice: number
    quantity: number
    lineTotal: number
  }> = []

  for (const line of items) {
    const product = productMap.get(line.productId)

    if (!product || !product.is_published) {
      throw new Error('One or more selected products are no longer available.')
    }

    let unitPrice = Number(product.price)
    let variantName = product.short_size_label
    let sku = product.sku

    if (line.variantId) {
      const variant = variantMap.get(`${line.productId}:${line.variantId}`)
      if (!variant || !variant.is_active) {
        throw new Error('Selected product variant is unavailable or does not match the product.')
      }
      unitPrice = Number(variant.price)
      variantName = variant.name
      sku = variant.sku
    }

    const matchedInv = line.variantId
      ? data.inventory.find((i) => i.product_id === line.productId && i.variant_id === line.variantId)
      : data.inventory.find((i) => i.product_id === line.productId && i.variant_id === null) ??
        data.inventory.find((i) => i.product_id === line.productId)
    const stock = Number(matchedInv?.stock_quantity ?? 0)
    if (stock < line.quantity) {
      throw new Error(`Only ${stock} unit(s) of ${product.name} available in stock.`)
    }

    const lineTotal = Math.round(unitPrice * line.quantity * 100) / 100
    subtotal += lineTotal

    resolvedItems.push({
      productId: product.id,
      variantId: line.variantId ?? null,
      productName: product.name,
      variantName,
      sku,
      imageUrl: imageMap.get(product.id) ?? null,
      unitPrice,
      quantity: line.quantity,
      lineTotal,
    })
  }

  return { resolvedItems, subtotal }
}

export async function processCheckout(input: {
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
  couponCode?: string | null
  paymentMethod: 'razorpay' | 'whatsapp'
  notes?: string | null
  items: CheckoutLineInput[]
}) {
  const productIds = Array.from(new Set(input.items.map((l) => l.productId)))
  const variantIds = Array.from(
    new Set(input.items.map((l) => l.variantId).filter((id): id is number => Boolean(id)))
  )

  const productPlaceholders = productIds.map(() => '?').join(',')
  const [productRows, imageRows, inventoryRows, variantRows] = await Promise.all([
    queryRows<Array<RowDataPacket & CheckoutProductRecord>>(
      `SELECT id, name, sku, price, short_size_label, is_published
       FROM products
       WHERE id IN (${productPlaceholders})`,
      productIds
    ),
    queryRows<Array<RowDataPacket & CheckoutImageRecord>>(
      `SELECT product_id, image_url
       FROM product_images
       WHERE product_id IN (${productPlaceholders})
       ORDER BY is_primary DESC, display_order ASC, id ASC`,
      productIds
    ),
    queryRows<Array<RowDataPacket & CheckoutInventoryRecord>>(
      `SELECT product_id, variant_id, stock_quantity
       FROM inventory
       WHERE product_id IN (${productPlaceholders})`,
      productIds
    ),
    variantIds.length > 0
      ? queryRows<Array<RowDataPacket & CheckoutVariantRecord>>(
          `SELECT id, product_id, name, sku, price, is_active
           FROM product_variants
           WHERE id IN (${variantIds.map(() => '?').join(',')}) AND is_active = 1`,
          variantIds
        )
      : Promise.resolve([]),
  ])

  const { resolvedItems, subtotal } = resolveCheckoutLines(input.items, {
    products: productRows,
    variants: variantRows,
    inventory: inventoryRows,
    images: imageRows,
  })

  let couponId: number | null = null
  let couponCode: string | null = null
  let discountAmount = 0

  if (input.couponCode?.trim()) {
    const couponCheck = await validateCouponForSubtotal(input.couponCode, subtotal, {
      userId: input.userId,
      customerEmail: input.customerEmail,
    })
    if (!couponCheck.valid) {
      throw new Error(couponCheck.error)
    }
    couponId = couponCheck.coupon.id
    couponCode = couponCheck.coupon.code
    discountAmount = couponCheck.discount
  }

  const afterDiscount = Math.max(0, subtotal - discountAmount)
  const shipping = await calculateShippingFee(afterDiscount)
  const taxAmount = 0
  const grandTotal = Math.round((afterDiscount + shipping.shippingAmount + taxAmount) * 100) / 100

  // Release any expired unpaid Razorpay reservations on-demand (replaces cron job)
  const expiryMinutes = Number(process.env.RESERVATION_EXPIRY_MINUTES || 15)
  await releaseExpiredRazorpayReservations(expiryMinutes).catch(() => undefined)

  const { orderId, orderReference, trackingToken } = await createOrderTransaction({
    userId: input.userId,
    customerName: input.customerName,
    customerEmail: input.customerEmail,
    customerPhone: input.customerPhone,
    addressLine1: input.addressLine1,
    addressLine2: input.addressLine2,
    city: input.city,
    state: input.state,
    pincode: input.pincode,
    country: input.country,
    shippingMethodId: shipping.methodId,
    couponId,
    couponCode,
    subtotal,
    discountAmount,
    shippingAmount: shipping.shippingAmount,
    taxAmount,
    grandTotal,
    paymentMethod: input.paymentMethod,
    notes: input.notes,
    deductInventoryImmediately: true,
    items: resolvedItems,
  })

  const fullAddress = `${input.addressLine1}${input.addressLine2 ? ', ' + input.addressLine2 : ''}, ${input.city}, ${input.state} - ${input.pincode}, ${input.country}`

  if (input.paymentMethod === 'whatsapp') {
    await createPaymentRecord({
      orderId,
      gateway: 'whatsapp',
      amount: grandTotal,
      status: 'pending',
    })

    const waMessage = formatWhatsAppOrderMessage({
      orderReference,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerEmail: input.customerEmail,
      items: resolvedItems,
      subtotal,
      discountAmount,
      shippingAmount: shipping.shippingAmount,
      grandTotal,
      deliveryAddress: fullAddress,
      paymentMethodLabel: 'WhatsApp Order',
      paymentStatusLabel: 'Pending',
    })

    const settings = await getPublicWebsiteSettings().catch(() => ({} as Record<string, string>))
    const whatsappUrl = buildWhatsAppClickToChatUrl(waMessage, settings.whatsapp_business_number)

    // Fire-and-forget admin notifications without sending Brevo email for WhatsApp orders
    await Promise.allSettled([
      sendWhatsAppAdminNotification({ orderId, orderReference, messageBody: waMessage }),
      createAdminNotification({
        title: `New WhatsApp Order ${orderReference}`,
        message: `${input.customerName} placed a WhatsApp order for ₹${grandTotal.toFixed(2)}`,
        linkUrl: `/admin/orders`,
        channel: 'whatsapp',
      }),
    ])

    return {
      paymentMethod: 'whatsapp' as const,
      orderId,
      orderReference,
      trackingToken,
      grandTotal,
      whatsappUrl,
      whatsappMessage: waMessage,
    }
  }

  // Razorpay online payment flow
  let rzpOrder
  try {
    rzpOrder = await createRazorpayOrder({
      amountInr: grandTotal,
      receipt: orderReference,
      notes: {
        orderReference,
        customerEmail: input.customerEmail,
      },
    })

    await createPaymentRecord({
      orderId,
      gateway: 'razorpay',
      razorpayOrderId: rzpOrder.id,
      amount: grandTotal,
      status: 'created',
    })
  } catch (err) {
    const reason = err instanceof Error ? err.message : 'Razorpay order creation failed'
    await failOrderAndReleaseReservation(orderId, `Razorpay order creation failed: ${reason}`).catch(
      () => undefined
    )
    throw err
  }

  return {
    paymentMethod: 'razorpay' as const,
    orderId,
    orderReference,
    trackingToken,
    grandTotal,
    razorpayOrderId: rzpOrder.id,
    razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || '',
    amountPaise: rzpOrder.amount,
    currency: rzpOrder.currency,
  }
}
