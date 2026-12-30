import { NextResponse } from 'next/server'
import { testDatabaseConnection } from '@/lib/db/pool'
import { isRazorpayConfigured } from '@/lib/razorpay'
import { isBrevoConfigured } from '@/lib/brevo'
import { isWhatsAppCloudConfigured } from '@/lib/whatsapp'

export async function GET() {
  const db = await testDatabaseConnection()
  return NextResponse.json(
    {
      status: db.ok ? 'ok' : 'degraded',
      database: db,
      integrations: {
        razorpay: isRazorpayConfigured(),
        brevo: isBrevoConfigured(),
        whatsappCloud: isWhatsAppCloudConfigured(),
      },
      timestamp: new Date().toISOString(),
    },
    { status: db.ok ? 200 : 503 }
  )
}
