import { NextResponse } from 'next/server'
import { getCustomerSession } from '@/lib/auth/session'
import { findUserById } from '@/repositories/user.repository'

export async function GET() {
  const session = await getCustomerSession()
  if (!session) {
    return NextResponse.json({ user: null })
  }
  const user = await findUserById(session.sub).catch(() => null)
  if (!user) {
    return NextResponse.json({ user: null })
  }
  return NextResponse.json({
    user: { id: user.id, uuid: user.uuid, name: user.name, email: user.email, phone: user.phone },
  })
}
