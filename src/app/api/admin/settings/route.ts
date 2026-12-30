import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth'
import {
  listAllWebsiteSettings,
  upsertWebsiteSetting,
} from '@/lib/db/cms-repo'
import { isRazorpayConfigured } from '@/lib/razorpay'
import { isBrevoConfigured } from '@/lib/brevo'
import { isWhatsAppCloudConfigured } from '@/lib/whatsapp'
import { invalidateStoreCache } from '@/lib/cache/store-cache'

export async function GET() {
  const guard = await requireAdminApi('settings.manage')
  if (guard.error) return guard.error

  const settings = await listAllWebsiteSettings()
  return NextResponse.json({
    settings,
    integrations: {
      razorpayConfigured: isRazorpayConfigured(),
      brevoConfigured: isBrevoConfigured(),
      whatsappCloudConfigured: isWhatsAppCloudConfigured(),
    },
  })
}

export async function PUT(req: NextRequest) {
  const guard = await requireAdminApi('settings.manage')
  if (guard.error) return guard.error

  const body = (await req.json()) as {
    updates?: Array<{ key: string; value: string; group?: string }>
  }
  if (!Array.isArray(body.updates)) {
    return NextResponse.json({ error: 'updates array is required' }, { status: 400 })
  }

  for (const item of body.updates) {
    if (item.key) {
      await upsertWebsiteSetting(item.key, String(item.value ?? ''), item.group || 'general')
    }
  }

  invalidateStoreCache()
  return NextResponse.json({ ok: true })
}
