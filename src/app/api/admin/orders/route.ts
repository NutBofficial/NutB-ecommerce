import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'
import { listOrdersForAdmin } from '@/repositories/order.repository'

export async function GET(req: NextRequest) {
  const guard = await requireAdminApi('orders.manage')
  if (guard.error) return guard.error

  const { searchParams } = new URL(req.url)
  const orders = await listOrdersForAdmin({
    search: searchParams.get('search') || undefined,
    paymentMethod: searchParams.get('paymentMethod') || undefined,
    paymentStatus: searchParams.get('paymentStatus') || undefined,
    orderStatus: searchParams.get('orderStatus') || undefined,
  })
  return NextResponse.json({ orders })
}
