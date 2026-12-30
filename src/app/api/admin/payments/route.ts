import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth'
import { listPaymentsForAdmin } from '@/lib/db/order-repo'

export async function GET(req: NextRequest) {
  const guard = await requireAdminApi('payments.manage')
  if (guard.error) return guard.error
  const { searchParams } = new URL(req.url)
  const page = Math.max(1, Number(searchParams.get('page') || 1) || 1)
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 50) || 50))
  const offset = (page - 1) * limit
  const rows = await listPaymentsForAdmin(limit + 1, offset)
  const hasMore = rows.length > limit
  return NextResponse.json({ payments: rows.slice(0, limit), page, limit, hasMore })
}
