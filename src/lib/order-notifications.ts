import { findOrderByReference } from '@/lib/db/order-repo'
import { createAdminNotification } from '@/lib/db/cms-repo'
import { sendTransactionalEmail } from '@/lib/brevo'
import { formatWhatsAppOrderMessage, sendWhatsAppAdminNotification } from '@/lib/whatsapp'

export async function notifyRazorpayOrderCaptured(
  orderReference: string,
  options?: { outOfStockAfterExpiry?: boolean }
) {
  const details = await findOrderByReference(orderReference)
  if (!details) return

  const { order, items } = details

  if (options?.outOfStockAfterExpiry) {
    const alertMsg = `URGENT: Late Razorpay payment captured for ${order.order_reference} (${order.customer_name}, ₹${Number(order.grand_total).toFixed(2)}) after reservation expired, but stock is now unavailable. Manual review/refund required.`
    await Promise.allSettled([
      createAdminNotification({
        title: `Out-of-Stock Late Payment: ${order.order_reference}`,
        message: alertMsg,
        linkUrl: '/admin/orders',
        channel: 'in_app',
      }),
      sendWhatsAppAdminNotification({
        orderId: order.id,
        orderReference: order.order_reference,
        messageBody: alertMsg,
      }),
    ])
    return
  }
  const itemsHtml = items
    .map(
      (i) =>
        `<p style="margin:4px 0;">${i.product_name} × ${i.quantity} — ₹${Number(i.line_total).toFixed(2)}</p>`
    )
    .join('')

  const fullAddress = `${order.shipping_address_line1}, ${order.shipping_city}, ${order.shipping_state} - ${order.shipping_pincode}`
  const waMsg = formatWhatsAppOrderMessage({
    orderReference: order.order_reference,
    customerName: order.customer_name,
    customerPhone: order.customer_phone,
    customerEmail: order.customer_email,
    items: items.map((i) => ({
      productName: String(i.product_name),
      variantName: i.variant_name ? String(i.variant_name) : null,
      quantity: Number(i.quantity),
      unitPrice: Number(i.unit_price),
      lineTotal: Number(i.line_total),
    })),
    subtotal: Number(order.subtotal),
    discountAmount: Number(order.discount_amount),
    shippingAmount: Number(order.shipping_amount),
    grandTotal: Number(order.grand_total),
    deliveryAddress: fullAddress,
    paymentMethodLabel: 'Razorpay Online Payment',
    paymentStatusLabel: 'Paid',
  })

  await Promise.allSettled([
    sendTransactionalEmail({
      templateKey: 'order_confirmation',
      toEmail: order.customer_email,
      toName: order.customer_name,
      orderId: order.id,
      fallbackSubject: `Order Confirmed: ${order.order_reference} | NUTB`,
      fallbackTitle: 'Order Confirmed',
      fallbackBodyHtml: `<p>Thank you for your order, {{customerName}}!</p><p>Order Reference: <strong>{{orderReference}}</strong></p>{{itemsHtml}}<p>Total Paid: <strong>{{grandTotal}}</strong></p>`,
      variables: {
        customerName: order.customer_name,
        orderReference: order.order_reference,
        itemsHtml,
        grandTotal: `₹${Number(order.grand_total).toFixed(2)}`,
      },
    }),
    sendWhatsAppAdminNotification({
      orderId: order.id,
      orderReference: order.order_reference,
      messageBody: waMsg,
    }),
    createAdminNotification({
      title: `Paid Order ${order.order_reference}`,
      message: `${order.customer_name} paid ₹${Number(order.grand_total).toFixed(2)} via Razorpay.`,
      linkUrl: '/admin/orders',
      channel: 'in_app',
    }),
  ])
}

