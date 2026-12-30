import { NextRequest, NextResponse } from 'next/server'
import { releaseExpiredRazorpayReservations } from '@/lib/db/order-repo'

async function handleReleaseReservations(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET?.trim()
  if (!cronSecret) {
    return NextResponse.json({ error: 'CRON_SECRET not configured' }, { status: 503 })
  }

  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const expiryMinutes = Number(process.env.RESERVATION_EXPIRY_MINUTES || 15)
  const released = await releaseExpiredRazorpayReservations(expiryMinutes)
  return NextResponse.json({ released, expiryMinutes })
}

export async function GET(req: NextRequest) {
  return handleReleaseReservations(req)
}

export async function POST(req: NextRequest) {
  return handleReleaseReservations(req)
}
