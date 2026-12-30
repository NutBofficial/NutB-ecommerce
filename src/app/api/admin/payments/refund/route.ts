import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminApi } from '@/lib/auth'
import { createRazorpayRefund } from '@/lib/razorpay'
import {
  finalizeRefundTransaction,
  reserveRefundTransaction,
} from '@/lib/db/order-repo'
import { sendTransactionalEmail } from '@/lib/brevo'

const refundSchema = z.object({
  paymentId: z.coerce.number().int().positive(),
  amount: z.coerce.number().positive(),
  reason: z.string().trim().max(255).optional(),
})

export async function POST(req: NextRequest) {
  try {
    const guard = await requireAdminApi('payments.manage')
    if (guard.error) return guard.error

    const body = await req.json()
    const parsed = refundSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'paymentId and positive amount are required' },
        { status: 400 }
      )
    }

    const { paymentId, amount } = parsed.data
    const reason = parsed.data.reason || 'Admin initiated refund'

    let reservation
    try {
      reservation = await reserveRefundTransaction({
        paymentId,
        amount,
        reason,
        adminId: guard.session.sub,
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Refund validation failed'
      return NextResponse.json({ error: message }, { status: 400 })
    }

    const { refundId, refundReference, payment } = reservation

    let rzpRefundId: string | null = null
    let payload: Record<string, unknown> | null = null

    try {
      if (payment.gateway === 'razorpay' && payment.razorpay_payment_id) {
        const res = await createRazorpayRefund({
          razorpayPaymentId: payment.razorpay_payment_id,
          amountInr: amount,
          notes: { reason, refundReference },
        })
        rzpRefundId = res.id
        payload = res as unknown as Record<string, unknown>
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Razorpay refund failed'
      await finalizeRefundTransaction({
        refundId,
        paymentId: payment.id,
        orderId: payment.order_id,
        refundReference,
        reason: `${reason} (${message})`,
        adminId: guard.session.sub,
        status: 'failed',
      }).catch(() => undefined)
      return NextResponse.json({ error: message }, { status: 502 })
    }

    await finalizeRefundTransaction({
      refundId,
      paymentId: payment.id,
      orderId: payment.order_id,
      refundReference,
      razorpayRefundId: rzpRefundId,
      reason,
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
        refundAmount: `₹${amount.toFixed(2)}`,
      },
    }).catch(() => undefined)

    return NextResponse.json({ ok: true, refundReference })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
