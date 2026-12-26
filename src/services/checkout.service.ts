import type { RowDataPacket } from 'mysql2/promise'
import { queryOne } from '@/lib/db/query'
import { validateCouponForSubtotal } from '@/repositories/coupon.repository'
import { calculateShippingFee } from '@/repositories/shipping.repository'
import { createOrderTransaction } from '@/repositories/order.repository'
import { createPaymentRecord } from '@/repositories/payment.repository'
import { createAdminNotification } from '@/repositories/notification.repository'
import { createRazorpayOrder } from '@/lib/razorpay/client'
import { getPublicWebsiteSettings } from '@/repositories/settings.repository'
import {
  buildWhatsAppClickToChatUrl,
  formatWhatsAppOrderMessage,
  sendWhatsAppAdminNotification,
} from '@/lib/whatsapp/client'

export interface CheckoutLineInput {
  productId: number
  variantId?: number | null
  quantity: number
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

  let subtotal = 0

  for (const line of input.items) {
    const product = await queryOne<
      RowDataPacket & {
        id: number
        name: string
        sku: string
        price: number
        short_size_label: string | null
        is_published: number
        stock_quantity: number | null
        image_url: string | null
      }
    >(
      `SELECT p.id, p.name, p.sku, p.price, p.short_size_label, p.is_published,
              COALESCE(i.stock_quantity, 0) AS stock_quantity,
              (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, display_order ASC LIMIT 1) AS image_url
       FROM products p
       LEFT JOIN inventory i ON i.product_id = p.id AND (? IS NULL OR i.variant_id = ?)
       WHERE p.id = ? LIMIT 1`,
      [line.variantId ?? null, line.variantId ?? null, line.productId]
    )

    if (!product || !product.is_published) {
      throw new Error('One or more selected products are no longer available.')
    }

    let unitPrice = Number(product.price)
    let variantName = product.short_size_label
    let sku = product.sku

    if (line.variantId) {
      const variant = await queryOne<
        RowDataPacket & { id: number; name: string; sku: string; price: number }
      >('SELECT id, name, sku, price FROM product_variants WHERE id = ? AND product_id = ? LIMIT 1', [
        line.variantId,
        line.productId,
      ])
      if (variant) {
        unitPrice = Number(variant.price)
        variantName = variant.name
        sku = variant.sku
      }
    }

    const stock = Number(product.stock_quantity ?? 0)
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
      imageUrl: product.image_url,
      unitPrice,
      quantity: line.quantity,
      lineTotal,
    })
  }

  let couponId: number | null = null
  let couponCode: string | null = null
  let discountAmount = 0

  if (input.couponCode?.trim()) {
    const couponCheck = await validateCouponForSubtotal(input.couponCode, subtotal)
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
    deductInventoryImmediately: input.paymentMethod === 'whatsapp',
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
  const rzpOrder = await createRazorpayOrder({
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
