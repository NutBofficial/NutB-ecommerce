import { NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'
import { listWhatsAppLogs } from '@/repositories/notification.repository'

export async function GET() {
  const guard = await requireAdminApi('communications.manage')
  if (guard.error) return guard.error
  const logs = await listWhatsAppLogs()
  return NextResponse.json({ logs })
}
