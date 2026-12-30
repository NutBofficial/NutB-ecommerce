import { NextRequest, NextResponse } from 'next/server'
import type { RowDataPacket } from 'mysql2/promise'
import { requireAdminApi } from '@/lib/auth'
import { invalidateStoreCache } from '@/lib/cache/store-cache'
import { deleteFromCloudinaryByUrl } from '@/lib/cloudinary'
import { dbQueryOne } from '@/lib/db/pool'
import {
  createServingVideo,
  deleteServingVideo,
  listAllServingVideosForAdmin,
  updateServingVideo,
} from '@/lib/db/cms-repo'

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

  const existing = await dbQueryOne<
    RowDataPacket & { video_url: string | null; thumbnail_url: string | null }
  >('SELECT video_url, thumbnail_url FROM serving_videos WHERE id = ? LIMIT 1', [id])

  await deleteServingVideo(id)
  await Promise.allSettled([
    deleteFromCloudinaryByUrl(existing?.video_url, 'video'),
    deleteFromCloudinaryByUrl(existing?.thumbnail_url, 'image'),
  ])

  invalidateStoreCache()
  return NextResponse.json({ ok: true })
}
