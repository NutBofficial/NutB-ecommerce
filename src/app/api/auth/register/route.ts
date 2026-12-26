import { NextRequest, NextResponse } from 'next/server'
import { registerSchema } from '@/lib/validation/schemas'
import { hashPassword } from '@/lib/auth/password'
import { setCustomerSessionCookie } from '@/lib/auth/session'
import { createUser, findUserByEmail, findUserById } from '@/repositories/user.repository'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = registerSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid registration data' },
        { status: 400 }
      )
    }

    const existing = await findUserByEmail(parsed.data.email)
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      )
    }

    const passwordHash = await hashPassword(parsed.data.password)
    const userId = await createUser({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      passwordHash,
    })

    const user = await findUserById(userId)
    if (!user) {
      return NextResponse.json({ error: 'Account creation failed' }, { status: 500 })
    }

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
    const message = err instanceof Error ? err.message : 'Registration failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
