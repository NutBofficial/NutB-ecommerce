import { NextRequest, NextResponse } from 'next/server'
import { validateCouponForSubtotal } from '@/repositories/coupon.repository'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { code?: string; subtotal?: number }
    if (!body.code || typeof body.subtotal !== 'number') {
      return NextResponse.json({ error: 'Coupon code and subtotal are required.' }, { status: 400 })
    }
    const result = await validateCouponForSubtotal(body.code, body.subtotal)
    if (!result.valid) {
      return NextResponse.json({ valid: false, error: result.error }, { status: 400 })
    }
    return NextResponse.json({
      valid: true,
      code: result.coupon.code,
      discountAmount: result.discount,
      description: result.coupon.description,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to validate coupon'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
