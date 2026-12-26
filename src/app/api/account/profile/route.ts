import { NextRequest, NextResponse } from 'next/server'
import { requireCustomerApi } from '@/lib/auth/guards'
import { hashPassword, verifyPassword } from '@/lib/auth/password'
import { findUserById, updateUserPassword, updateUserProfile } from '@/repositories/user.repository'

export async function GET() {
  const guard = await requireCustomerApi()
  if (guard.error) return guard.error
  const user = await findUserById(guard.session.sub)
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
  return NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email, phone: user.phone },
  })
}

export async function PATCH(req: NextRequest) {
  const guard = await requireCustomerApi()
  if (guard.error) return guard.error

  const body = (await req.json()) as {
    name?: string
    phone?: string
    currentPassword?: string
    newPassword?: string
  }

  if (body.name && body.phone) {
    await updateUserProfile(guard.session.sub, { name: body.name.trim(), phone: body.phone.trim() })
  }

  if (body.currentPassword && body.newPassword) {
    if (body.newPassword.length < 8) {
      return NextResponse.json({ error: 'New password must be at least 8 characters' }, { status: 400 })
    }
    const user = await findUserById(guard.session.sub)
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    const ok = await verifyPassword(body.currentPassword, user.password_hash)
    if (!ok) {
      return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 })
    }
    await updateUserPassword(user.id, await hashPassword(body.newPassword))
  }

  return NextResponse.json({ ok: true })
}
