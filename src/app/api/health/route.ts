import { NextResponse } from 'next/server'
import { testDatabaseConnection } from '@/lib/db/connection'
import { isRazorpayConfigured } from '@/lib/razorpay/client'
import { isBrevoConfigured } from '@/lib/brevo/client'
import { isWhatsAppCloudConfigured } from '@/lib/whatsapp/client'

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
