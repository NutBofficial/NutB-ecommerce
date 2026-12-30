import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { hashPassword, requireCustomerApi, verifyPassword } from '@/lib/auth'
import { findUserById, updateUserPassword, updateUserProfile } from '@/lib/db/user-repo'

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().min(7).max(24).optional(),
  currentPassword: z.string().min(1).optional(),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').optional(),
})

export async function GET() {
  try {
    const guard = await requireCustomerApi()
    if (guard.error) return guard.error
    const user = await findUserById(guard.session.sub)
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    return NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: guard.role },
    })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const guard = await requireCustomerApi()
    if (guard.error) return guard.error

    const body = await req.json()
    const parsed = updateProfileSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid profile input' },
        { status: 400 }
      )
    }

    const { name, phone, currentPassword, newPassword } = parsed.data
    if (name && phone) {
      await updateUserProfile(guard.session.sub, { name, phone })
    }

    if (currentPassword && newPassword) {
      const user = await findUserById(guard.session.sub)
      if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
      const ok = await verifyPassword(currentPassword, user.password_hash)
      if (!ok) {
        return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 })
      }
      await updateUserPassword(user.id, await hashPassword(newPassword))
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
