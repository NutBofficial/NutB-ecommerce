import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'
import { invalidateStoreCache } from '@/lib/cache/store-cache'
import {
  createTestimonial,
  deleteTestimonial,
  listAllTestimonialsForAdmin,
  updateTestimonial,
} from '@/repositories/cms.repository'

export async function GET() {
  const guard = await requireAdminApi('content.manage')
  if (guard.error) return guard.error
  const testimonials = await listAllTestimonialsForAdmin()
  return NextResponse.json({ testimonials })
}

export async function POST(req: NextRequest) {
  const guard = await requireAdminApi('content.manage')
  if (guard.error) return guard.error
  const body = await req.json()
  if (!body.author_name || !body.quote) {
    return NextResponse.json({ error: 'Author name and quote are required' }, { status: 400 })
  }
  const id = await createTestimonial(body)
  invalidateStoreCache()
  return NextResponse.json({ id }, { status: 201 })
}

export async function PUT(req: NextRequest) {
  const guard = await requireAdminApi('content.manage')
  if (guard.error) return guard.error
  const body = await req.json()
  if (!body.id || !body.author_name || !body.quote) {
    return NextResponse.json({ error: 'ID, author name, and quote are required' }, { status: 400 })
  }
  await updateTestimonial(Number(body.id), body)
  invalidateStoreCache()
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const guard = await requireAdminApi('content.manage')
  if (guard.error) return guard.error
  const id = Number(new URL(req.url).searchParams.get('id'))
  if (!id) return NextResponse.json({ error: 'Testimonial ID required' }, { status: 400 })
  await deleteTestimonial(id)
  invalidateStoreCache()
  return NextResponse.json({ ok: true })
}
