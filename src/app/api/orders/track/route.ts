import { NextRequest, NextResponse } from 'next/server'
import { findOrderForTracking } from '@/repositories/order.repository'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const reference = searchParams.get('reference')?.trim()
  const verifier = searchParams.get('verifier')?.trim()

  if (!reference || !verifier) {
    return NextResponse.json(
      { error: 'Order reference and email or tracking token are required.' },
      { status: 400 }
    )
  }

  try {
    const data = await findOrderForTracking(reference, verifier)
    if (!data) {
      return NextResponse.json({ error: 'No matching order found.' }, { status: 404 })
    }

    return NextResponse.json({
      order: {
        order_reference: data.order.order_reference,
        customer_name: data.order.customer_name,
        order_status: data.order.order_status,
        payment_method: data.order.payment_method,
        payment_status: data.order.payment_status,
        subtotal: data.order.subtotal,
        discount_amount: data.order.discount_amount,
        shipping_amount: data.order.shipping_amount,
        grand_total: data.order.grand_total,
        shipping_city: data.order.shipping_city,
        shipping_state: data.order.shipping_state,
        shipping_pincode: data.order.shipping_pincode,
        created_at: data.order.created_at,
      },
      items: data.items,
      history: data.history,
      shipments: data.shipments,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Order lookup failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
