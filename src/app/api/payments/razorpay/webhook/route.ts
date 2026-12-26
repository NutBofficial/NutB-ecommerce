import { NextRequest, NextResponse } from 'next/server'
import { verifyRazorpayWebhookSignature } from '@/lib/razorpay/client'
import {
  markRazorpayPaymentCapturedIdempotent,
  markRazorpayPaymentFailed,
} from '@/repositories/payment.repository'
import { writeAuditLog } from '@/repositories/admin.repository'

export async function POST(req: NextRequest) {
  const rawBody = await req.text()
  const signature = req.headers.get('x-razorpay-signature')

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 })
  }

  try {
    const event = JSON.parse(rawBody) as {
      event: string
      payload?: {
        payment?: {
          entity?: {
            id?: string
            order_id?: string
            method?: string
            error_description?: string
          }
        }
      }
    }

    const paymentEntity = event.payload?.payment?.entity
    if (event.event === 'payment.captured' && paymentEntity?.order_id && paymentEntity?.id) {
      await markRazorpayPaymentCapturedIdempotent({
        razorpayOrderId: paymentEntity.order_id,
        razorpayPaymentId: paymentEntity.id,
        methodDetail: paymentEntity.method || 'razorpay_webhook',
        gatewayPayload: event as unknown as Record<string, unknown>,
      })
    } else if (event.event === 'payment.failed' && paymentEntity?.order_id) {
      await markRazorpayPaymentFailed({
        razorpayOrderId: paymentEntity.order_id,
        reason: paymentEntity.error_description || 'Payment failed at Razorpay',
        gatewayPayload: event as unknown as Record<string, unknown>,
      })
    }

    await writeAuditLog({
      actorType: 'webhook',
      action: `razorpay.${event.event}`,
      entityType: 'payment',
      entityId: paymentEntity?.order_id ?? null,
      details: { paymentId: paymentEntity?.id },
    }).catch(() => undefined)

    return NextResponse.json({ received: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Webhook processing error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
