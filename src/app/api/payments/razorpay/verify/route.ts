import { NextRequest, NextResponse } from 'next/server'
import { verifyRazorpayPaymentSignature } from '@/lib/razorpay/client'
import { markRazorpayPaymentCapturedIdempotent } from '@/repositories/payment.repository'
import { findOrderByReference } from '@/repositories/order.repository'
import { createAdminNotification } from '@/repositories/notification.repository'
import { sendTransactionalEmail } from '@/lib/brevo/client'
import { formatWhatsAppOrderMessage, sendWhatsAppAdminNotification } from '@/lib/whatsapp/client'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      razorpay_order_id?: string
      razorpay_payment_id?: string
      razorpay_signature?: string
    }

    if (!body.razorpay_order_id || !body.razorpay_payment_id || !body.razorpay_signature) {
      return NextResponse.json({ error: 'Missing Razorpay payment parameters.' }, { status: 400 })
    }

    const isValid = verifyRazorpayPaymentSignature({
      razorpayOrderId: body.razorpay_order_id,
      razorpayPaymentId: body.razorpay_payment_id,
      razorpaySignature: body.razorpay_signature,
    })

    if (!isValid) {
      return NextResponse.json({ error: 'Invalid payment signature.' }, { status: 400 })
    }

    const result = await markRazorpayPaymentCapturedIdempotent({
      razorpayOrderId: body.razorpay_order_id,
      razorpayPaymentId: body.razorpay_payment_id,
      razorpaySignature: body.razorpay_signature,
      methodDetail: 'razorpay_checkout',
    })

    if (!result.alreadyProcessed) {
      const details = await findOrderByReference(result.orderReference)
      if (details) {
        const { order, items } = details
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
    }

    return NextResponse.json({
      verified: true,
      orderReference: result.orderReference,
      alreadyProcessed: result.alreadyProcessed,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Payment verification failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
