import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'
import { invalidateStoreCache } from '@/lib/cache/store-cache'
import {
  createServingVideo,
  deleteServingVideo,
  listAllServingVideosForAdmin,
  updateServingVideo,
} from '@/repositories/cms.repository'

export async function GET() {
  const guard = await requireAdminApi('content.manage')
  if (guard.error) return guard.error
  const videos = await listAllServingVideosForAdmin()
  return NextResponse.json({ videos })
}

export async function POST(req: NextRequest) {
  const guard = await requireAdminApi('content.manage')
  if (guard.error) return guard.error
  const body = await req.json()
  if (!body.title || !body.video_url) {
    return NextResponse.json({ error: 'Title and Video URL are required' }, { status: 400 })
  }
  const id = await createServingVideo(body)
  invalidateStoreCache()
  return NextResponse.json({ id }, { status: 201 })
}

export async function PUT(req: NextRequest) {
  const guard = await requireAdminApi('content.manage')
  if (guard.error) return guard.error
  const body = await req.json()
  if (!body.id || !body.title || !body.video_url) {
    return NextResponse.json({ error: 'ID, title, and Video URL are required' }, { status: 400 })
  }
  await updateServingVideo(Number(body.id), body)
  invalidateStoreCache()
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const guard = await requireAdminApi('content.manage')
  if (guard.error) return guard.error
  const id = Number(new URL(req.url).searchParams.get('id'))
  if (!id) return NextResponse.json({ error: 'Video ID required' }, { status: 400 })
  await deleteServingVideo(id)
  invalidateStoreCache()
  return NextResponse.json({ ok: true })
}
