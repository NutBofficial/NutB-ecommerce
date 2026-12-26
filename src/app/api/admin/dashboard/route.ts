import { NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'
import { getDashboardAnalytics } from '@/repositories/order.repository'

export async function GET() {
  const guard = await requireAdminApi('dashboard.view')
  if (guard.error) return guard.error

  try {
    const analytics = await getDashboardAnalytics()
    return NextResponse.json(analytics)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load dashboard analytics'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
