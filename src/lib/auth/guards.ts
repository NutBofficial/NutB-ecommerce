import { NextResponse } from 'next/server'
import { getAdminSession, getCustomerSession } from './session'
import { findAdminWithPermissions } from '@/repositories/admin.repository'
import type { SessionPayload } from '@/types'

export async function requireCustomerApi(): Promise<
  { session: SessionPayload; error?: never } | { session?: never; error: NextResponse }
> {
  const session = await getCustomerSession()
  if (!session) {
    return {
      error: NextResponse.json({ error: 'Authentication required' }, { status: 401 }),
    }
  }
  return { session }
}

export async function requireAdminApi(requiredPermission?: string): Promise<
  | { session: SessionPayload; permissions: string[]; error?: never }
  | { session?: never; permissions?: never; error: NextResponse }
> {
  const session = await getAdminSession()
  if (!session) {
    return {
      error: NextResponse.json({ error: 'Admin authentication required' }, { status: 401 }),
    }
  }

  const adminRecord = await findAdminWithPermissions(session.sub)
  if (!adminRecord || !adminRecord.is_active) {
    return {
      error: NextResponse.json({ error: 'Admin account inactive or not found' }, { status: 403 }),
    }
  }

  if (
    requiredPermission &&
    adminRecord.role_slug !== 'super-admin' &&
    !adminRecord.permissions.includes(requiredPermission)
  ) {
    return {
      error: NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 }),
    }
  }

  return { session, permissions: adminRecord.permissions }
}
