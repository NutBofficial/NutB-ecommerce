import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'
import { executeSql } from '@/lib/db/query'
import {
  listBannersForAdmin,
  listEmailTemplatesForAdmin,
  listPagesForAdmin,
  listReviewsForAdmin,
} from '@/repositories/settings.repository'
import { listShippingMethodsForAdmin, updateShippingMethod } from '@/repositories/shipping.repository'
import { invalidateStoreCache } from '@/lib/cache/store-cache'

export async function GET(req: NextRequest) {
  const guard = await requireAdminApi('content.manage')
  if (guard.error) return guard.error

  const section = new URL(req.url).searchParams.get('section') || 'pages'
  if (section === 'banners') return NextResponse.json({ banners: await listBannersForAdmin() })
  if (section === 'reviews') return NextResponse.json({ reviews: await listReviewsForAdmin() })
  if (section === 'email-templates') return NextResponse.json({ templates: await listEmailTemplatesForAdmin() })
  if (section === 'shipping') return NextResponse.json({ methods: await listShippingMethodsForAdmin() })

  return NextResponse.json({ pages: await listPagesForAdmin() })
}

export async function PUT(req: NextRequest) {
  const guard = await requireAdminApi('content.manage')
  if (guard.error) return guard.error

  const body = await req.json()
  if (body.section === 'pages' && body.id) {
    await executeSql(
      'UPDATE pages SET title = ?, content = ?, seo_title = ?, seo_description = ?, is_published = ? WHERE id = ?',
      [body.title, body.content, body.seo_title || null, body.seo_description || null, body.is_published ? 1 : 0, body.id]
    )
  } else if (body.section === 'email-templates' && body.id) {
    await executeSql(
      'UPDATE email_templates SET subject = ?, html_body = ?, is_active = ? WHERE id = ?',
      [body.subject, body.html_body, body.is_active ? 1 : 0, body.id]
    )
  } else if (body.section === 'shipping' && body.id) {
    await updateShippingMethod(Number(body.id), {
      flat_rate: Number(body.flat_rate),
      free_shipping_threshold: body.free_shipping_threshold != null ? Number(body.free_shipping_threshold) : null,
      estimated_days: body.estimated_days || '3-5 business days',
      is_active: Boolean(body.is_active),
    })
  } else if (body.section === 'reviews' && body.id) {
    await executeSql('UPDATE reviews SET is_approved = ? WHERE id = ?', [body.is_approved ? 1 : 0, body.id])
  } else if (body.section === 'banners' && body.id) {
    await executeSql(
      'UPDATE banners SET eyebrow = ?, title = ?, subtitle = ?, cta_label = ?, cta_url = ?, is_active = ? WHERE id = ?',
      [body.eyebrow || null, body.title, body.subtitle || null, body.cta_label || null, body.cta_url || null, body.is_active ? 1 : 0, body.id]
    )
  }

  invalidateStoreCache()
  return NextResponse.json({ ok: true })
}
