import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'
import { listCustomersForAdmin } from '@/repositories/user.repository'

export async function GET(req: NextRequest) {
  const guard = await requireAdminApi('customers.manage')
  if (guard.error) return guard.error
  const search = new URL(req.url).searchParams.get('search') || ''
  const customers = await listCustomersForAdmin(search)
  return NextResponse.json({ customers })
}
