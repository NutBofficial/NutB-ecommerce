import { NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'

export async function GET() {
  const guard = await requireAdminApi()
  if (guard.error) return guard.error
  return NextResponse.json({
    admin: guard.session,
    permissions: guard.permissions,
  })
}
