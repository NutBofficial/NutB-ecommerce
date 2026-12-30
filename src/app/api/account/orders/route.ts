import { NextRequest, NextResponse } from 'next/server'
import { requireCustomerApi } from '@/lib/auth'
import { listOrdersByUser } from '@/lib/db/order-repo'

export async function GET(req: NextRequest) {
  const guard = await requireCustomerApi()
  if (guard.error) return guard.error
  const { searchParams } = new URL(req.url)
  const page = Math.max(1, Number(searchParams.get('page') || 1) || 1)
  const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit') || 20) || 20))
  const offset = (page - 1) * limit
  const rows = await listOrdersByUser(guard.session.sub, limit + 1, offset)
  const hasMore = rows.length > limit
  return NextResponse.json({ orders: rows.slice(0, limit), page, limit, hasMore })
}
