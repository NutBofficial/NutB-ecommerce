import { NextRequest, NextResponse } from 'next/server'
import {
  assertValidCapturedRazorpayPayment,
  fetchRazorpayPayment,
  verifyRazorpayPaymentSignature,
} from '@/lib/razorpay'
import {
  findPaymentByRazorpayOrderId,
  markRazorpayPaymentCapturedIdempotent,
} from '@/lib/db/order-repo'
import { notifyRazorpayOrderCaptured } from '@/lib/order-notifications'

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

    const existingPayment = await findPaymentByRazorpayOrderId(body.razorpay_order_id)
    if (!existingPayment) {
      return NextResponse.json({ error: 'Payment record not found.' }, { status: 404 })
    }

    const rzpPayment = await fetchRazorpayPayment(body.razorpay_payment_id)
    assertValidCapturedRazorpayPayment({
      expectedOrderId: body.razorpay_order_id,
      expectedAmountInr: Number(existingPayment.amount),
      payment: rzpPayment,
    })

    const result = await markRazorpayPaymentCapturedIdempotent({
      razorpayOrderId: body.razorpay_order_id,
      razorpayPaymentId: body.razorpay_payment_id,
      razorpaySignature: body.razorpay_signature,
      methodDetail: rzpPayment.method || 'razorpay_checkout',
      paidAmountPaise: Number(rzpPayment.amount),
      paidCurrency: rzpPayment.currency,
    })

    if (!result.alreadyProcessed) {
      await notifyRazorpayOrderCaptured(result.orderReference, {
        outOfStockAfterExpiry: result.outOfStockAfterExpiry,
      })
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
