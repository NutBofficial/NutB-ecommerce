import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'
import {
  createCoupon,
  deleteCoupon,
  listCouponsForAdmin,
  toggleCouponStatus,
} from '@/repositories/coupon.repository'

export async function GET() {
  const guard = await requireAdminApi('coupons.manage')
  if (guard.error) return guard.error
  const coupons = await listCouponsForAdmin()
  return NextResponse.json({ coupons })
}

export async function POST(req: NextRequest) {
  const guard = await requireAdminApi('coupons.manage')
  if (guard.error) return guard.error
  const body = await req.json()
  if (!body.code || typeof body.discount_value !== 'number') {
    return NextResponse.json({ error: 'Coupon code and discount_value are required' }, { status: 400 })
  }
  const id = await createCoupon({
    code: body.code,
    description: body.description,
    discount_type: body.discount_type === 'fixed' ? 'fixed' : 'percentage',
    discount_value: body.discount_value,
    min_order_amount: Number(body.min_order_amount || 0),
    max_discount_amount: body.max_discount_amount ? Number(body.max_discount_amount) : null,
    usage_limit: body.usage_limit ? Number(body.usage_limit) : null,
    expires_at: body.expires_at || null,
    is_active: body.is_active !== false,
  })
  return NextResponse.json({ id }, { status: 201 })
}

export async function PATCH(req: NextRequest) {
  const guard = await requireAdminApi('coupons.manage')
  if (guard.error) return guard.error
  const body = (await req.json()) as { id?: number; is_active?: boolean }
  if (!body.id) return NextResponse.json({ error: 'Coupon ID required' }, { status: 400 })
  await toggleCouponStatus(body.id, Boolean(body.is_active))
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const guard = await requireAdminApi('coupons.manage')
  if (guard.error) return guard.error
  const id = Number(new URL(req.url).searchParams.get('id'))
  if (!id) return NextResponse.json({ error: 'Coupon ID required' }, { status: 400 })
  await deleteCoupon(id)
  return NextResponse.json({ ok: true })
}
