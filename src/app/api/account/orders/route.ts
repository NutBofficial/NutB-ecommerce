import { NextResponse } from 'next/server'
import { requireCustomerApi } from '@/lib/auth/guards'
import { listOrdersByUser } from '@/repositories/order.repository'

export async function GET() {
  const guard = await requireCustomerApi()
  if (guard.error) return guard.error
  const orders = await listOrdersByUser(guard.session.sub)
  return NextResponse.json({ orders })
}
