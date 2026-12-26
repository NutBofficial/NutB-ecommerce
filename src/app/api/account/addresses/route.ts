import { NextRequest, NextResponse } from 'next/server'
import { requireCustomerApi } from '@/lib/auth/guards'
import { addressSchema } from '@/lib/validation/schemas'
import {
  createUserAddress,
  deleteUserAddress,
  getUserAddresses,
} from '@/repositories/user.repository'

export async function GET() {
  const guard = await requireCustomerApi()
  if (guard.error) return guard.error
  const addresses = await getUserAddresses(guard.session.sub)
  return NextResponse.json({ addresses })
}

export async function POST(req: NextRequest) {
  const guard = await requireCustomerApi()
  if (guard.error) return guard.error

  const body = await req.json()
  const parsed = addressSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid address' },
      { status: 400 }
    )
  }

  const id = await createUserAddress(guard.session.sub, parsed.data)
  return NextResponse.json({ id }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const guard = await requireCustomerApi()
  if (guard.error) return guard.error
  const { searchParams } = new URL(req.url)
  const id = Number(searchParams.get('id'))
  if (!id) return NextResponse.json({ error: 'Address ID required' }, { status: 400 })
  await deleteUserAddress(guard.session.sub, id)
  return NextResponse.json({ ok: true })
}
