import { NextRequest, NextResponse } from 'next/server'
import { verifyRazorpayWebhookSignature } from '@/lib/razorpay'
import {
  markRazorpayPaymentCapturedIdempotent,
  markRazorpayPaymentFailed,
} from '@/lib/db/order-repo'
import { writeAuditLog } from '@/lib/db/user-repo'
import { notifyRazorpayOrderCaptured } from '@/lib/order-notifications'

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

    const paymentEntity = event.payload?.payment?.entity as
      | {
          id?: string
          order_id?: string
          status?: string
          amount?: number
          currency?: string
          method?: string
          error_description?: string
        }
      | undefined
    if (event.event === 'payment.captured' && paymentEntity?.order_id && paymentEntity?.id) {
      if (paymentEntity.status && paymentEntity.status !== 'captured') {
        return NextResponse.json({ error: 'Payment not in captured status' }, { status: 400 })
      }
      const result = await markRazorpayPaymentCapturedIdempotent({
        razorpayOrderId: paymentEntity.order_id,
        razorpayPaymentId: paymentEntity.id,
        methodDetail: paymentEntity.method || 'razorpay_webhook',
        paidAmountPaise:
          typeof paymentEntity.amount === 'number' ? paymentEntity.amount : undefined,
        paidCurrency: paymentEntity.currency,
        gatewayPayload: event as unknown as Record<string, unknown>,
      })
      if (!result.alreadyProcessed) {
        await notifyRazorpayOrderCaptured(result.orderReference, {
          outOfStockAfterExpiry: result.outOfStockAfterExpiry,
        }).catch(() => undefined)
      }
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
