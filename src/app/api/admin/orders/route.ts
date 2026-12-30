import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth'
import { listOrdersForAdmin } from '@/lib/db/order-repo'

export async function GET(req: NextRequest) {
  const guard = await requireAdminApi('orders.manage')
  if (guard.error) return guard.error

  const { searchParams } = new URL(req.url)
  const page = Math.max(1, Number(searchParams.get('page') || 1) || 1)
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 50) || 50))
  const offset = (page - 1) * limit
  const rows = await listOrdersForAdmin({
    search: searchParams.get('search') || undefined,
    paymentMethod: searchParams.get('paymentMethod') || undefined,
    paymentStatus: searchParams.get('paymentStatus') || undefined,
    orderStatus: searchParams.get('orderStatus') || undefined,
    limit: limit + 1,
    offset,
  })
  const hasMore = rows.length > limit
  return NextResponse.json({ orders: rows.slice(0, limit), page, limit, hasMore })
}
