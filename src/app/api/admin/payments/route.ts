import { NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'
import { listPaymentsForAdmin } from '@/repositories/payment.repository'

export async function GET() {
  const guard = await requireAdminApi('payments.manage')
  if (guard.error) return guard.error
  const payments = await listPaymentsForAdmin()
  return NextResponse.json({ payments })
}
