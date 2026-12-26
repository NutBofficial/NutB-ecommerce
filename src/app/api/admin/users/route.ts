import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'
import { hashPassword } from '@/lib/auth/password'
import {
  createAdminUser,
  listAdmins,
  listAuditLogs,
  listRolesWithPermissions,
} from '@/repositories/admin.repository'

export async function GET(req: NextRequest) {
  const guard = await requireAdminApi('users.manage')
  if (guard.error) return guard.error

  const mode = new URL(req.url).searchParams.get('mode')
  if (mode === 'roles') {
    return NextResponse.json(await listRolesWithPermissions())
  }
  if (mode === 'audit') {
    return NextResponse.json({ logs: await listAuditLogs() })
  }

  const admins = await listAdmins()
  return NextResponse.json({ admins })
}

export async function POST(req: NextRequest) {
  const guard = await requireAdminApi('users.manage')
  if (guard.error) return guard.error

  const body = (await req.json()) as {
    name?: string
    email?: string
    password?: string
    roleId?: number
  }
  if (!body.name || !body.email || !body.password || !body.roleId) {
    return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
  }

  const passwordHash = await hashPassword(body.password)
  const id = await createAdminUser({
    name: body.name,
    email: body.email,
    passwordHash,
    roleId: Number(body.roleId),
  })
  return NextResponse.json({ id }, { status: 201 })
}
