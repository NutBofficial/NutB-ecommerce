import { NextRequest, NextResponse } from 'next/server'
import { loginSchema } from '@/lib/validation/schemas'
import { verifyPassword } from '@/lib/auth/password'
import { setAdminSessionCookie } from '@/lib/auth/session'
import { findAdminByEmail, touchAdminLastLogin, writeAuditLog } from '@/repositories/admin.repository'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = loginSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
    }

    const admin = await findAdminByEmail(parsed.data.email)
    if (!admin || !admin.is_active) {
      return NextResponse.json({ error: 'Invalid admin credentials' }, { status: 401 })
    }

    const valid = await verifyPassword(parsed.data.password, admin.password_hash)
    if (!valid) {
      return NextResponse.json({ error: 'Invalid admin credentials' }, { status: 401 })
    }

    await touchAdminLastLogin(admin.id)
    await setAdminSessionCookie({
      sub: admin.id,
      uuid: admin.uuid,
      email: admin.email,
      name: admin.name,
      roleSlug: admin.role_slug,
    })

    await writeAuditLog({
      actorType: 'admin',
      actorId: admin.id,
      action: 'admin.login',
      entityType: 'admin',
      entityId: admin.id,
    }).catch(() => undefined)

    return NextResponse.json({
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        roleName: admin.role_name,
        roleSlug: admin.role_slug,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Admin login failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
