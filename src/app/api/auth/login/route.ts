import { NextRequest, NextResponse } from 'next/server'
import { loginSchema } from '@/lib/validation/schemas'
import { verifyPassword } from '@/lib/auth/password'
import { setCustomerSessionCookie } from '@/lib/auth/session'
import { findUserByEmail, touchUserLastLogin } from '@/repositories/user.repository'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = loginSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
    }

    const user = await findUserByEmail(parsed.data.email)
    if (!user || !user.is_active) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    const valid = await verifyPassword(parsed.data.password, user.password_hash)
    if (!valid) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    await touchUserLastLogin(user.id)
    await setCustomerSessionCookie({
      sub: user.id,
      uuid: user.uuid,
      email: user.email,
      name: user.name,
    })

    return NextResponse.json({
      user: { id: user.id, uuid: user.uuid, name: user.name, email: user.email, phone: user.phone },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Login failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
