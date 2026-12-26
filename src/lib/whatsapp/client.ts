import { logWhatsAppMessage } from '@/repositories/notification.repository'

export function isWhatsAppCloudConfigured(): boolean {
  return Boolean(
    process.env.WHATSAPP_ACCESS_TOKEN?.trim() &&
      process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() &&
      (process.env.WHATSAPP_ADMIN_NOTIFY_NUMBER?.trim() || process.env.WHATSAPP_BUSINESS_NUMBER?.trim())
  )
}

export function formatWhatsAppOrderMessage(input: {
  orderReference: string
  customerName: string
  customerPhone: string
  customerEmail: string
  items: Array<{
    productName: string
    variantName: string | null
    quantity: number
    unitPrice: number
    lineTotal: number
  }>
  subtotal: number
  discountAmount: number
  shippingAmount: number
  grandTotal: number
  deliveryAddress: string
  paymentMethodLabel: string
  paymentStatusLabel: string
}): string {
  const productLines = input.items
    .map(
      (item) =>
        `Product Name: ${item.productName}\nVariant: ${item.variantName || 'Standard'}\nQuantity: ${item.quantity}\nPrice: ₹${item.unitPrice.toFixed(2)}\nSubtotal: ₹${item.lineTotal.toFixed(2)}`
    )
    .join('\n\n')

  return [
    'NUTB – NEW ORDER',
    '',
    `Order ID: ${input.orderReference}`,
    `Customer Name: ${input.customerName}`,
    `Phone: ${input.customerPhone}`,
    `Email: ${input.customerEmail}`,
    '',
    'Products:',
    '',
    productLines,
    '',
    `Order Subtotal: ₹${input.subtotal.toFixed(2)}`,
    `Discount: ₹${input.discountAmount.toFixed(2)}`,
    `Shipping: ₹${input.shippingAmount.toFixed(2)}`,
    `Grand Total: ₹${input.grandTotal.toFixed(2)}`,
    '',
    `Delivery Address: ${input.deliveryAddress}`,
    `Payment Method: ${input.paymentMethodLabel}`,
    `Payment Status: ${input.paymentStatusLabel}`,
  ].join('\n')
}

export function buildWhatsAppClickToChatUrl(message: string, overrideNumber?: string): string {
  const rawNumber =
    overrideNumber?.trim() ||
    process.env.WHATSAPP_BUSINESS_NUMBER?.trim() ||
    process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER?.trim() ||
    '919000000000'
  const cleanPhone = rawNumber.replace(/[^\d]/g, '')
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
}

export async function sendWhatsAppAdminNotification(input: {
  orderId: number
  orderReference: string
  messageBody: string
}) {
  const adminPhone = (
    process.env.WHATSAPP_ADMIN_NOTIFY_NUMBER?.trim() ||
    process.env.WHATSAPP_BUSINESS_NUMBER?.trim() ||
    ''
  ).replace(/[^\d]/g, '')

  if (!isWhatsAppCloudConfigured() || !adminPhone) {
    await logWhatsAppMessage({
      orderId: input.orderId,
      orderReference: input.orderReference,
      recipientPhone: adminPhone || 'unconfigured',
      direction: 'outbound_admin',
      messageType: 'order_notification',
      messageBody: input.messageBody,
      status: 'failed',
      errorMessage: 'WhatsApp Business Cloud API credentials are not configured.',
    }).catch(() => undefined)
    return { sent: false, reason: 'WhatsApp Cloud API not configured' }
  }

  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!.trim()
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN!.trim()

  try {
    const response = await fetch(`https://graph.facebook.com/v21.0/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: adminPhone,
        type: 'text',
        text: { body: input.messageBody },
      }),
    })

    const data = (await response.json().catch(() => ({}))) as {
      messages?: Array<{ id: string }>
      error?: { message?: string }
    }

    if (!response.ok) {
      await logWhatsAppMessage({
        orderId: input.orderId,
        orderReference: input.orderReference,
        recipientPhone: adminPhone,
        direction: 'outbound_admin',
        messageType: 'order_notification',
        messageBody: input.messageBody,
        status: 'failed',
        errorMessage: data.error?.message || `WhatsApp API HTTP ${response.status}`,
        responsePayload: data as Record<string, unknown>,
      }).catch(() => undefined)
      return { sent: false, reason: data.error?.message || `HTTP ${response.status}` }
    }

    const msgId = data.messages?.[0]?.id ?? null
    await logWhatsAppMessage({
      orderId: input.orderId,
      orderReference: input.orderReference,
      recipientPhone: adminPhone,
      direction: 'outbound_admin',
      messageType: 'order_notification',
      messageBody: input.messageBody,
      providerMessageId: msgId,
      status: 'sent',
      responsePayload: data as Record<string, unknown>,
    }).catch(() => undefined)

    return { sent: true, messageId: msgId }
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'WhatsApp Cloud API request failed'
    await logWhatsAppMessage({
      orderId: input.orderId,
      orderReference: input.orderReference,
      recipientPhone: adminPhone,
      direction: 'outbound_admin',
      messageType: 'order_notification',
      messageBody: input.messageBody,
      status: 'failed',
      errorMessage: errMsg,
    }).catch(() => undefined)
    return { sent: false, reason: errMsg }
  }
}
