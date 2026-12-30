import path from 'node:path'
import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth'
import {
  createCloudinaryUploadSignature,
  deleteFromCloudinaryByUrl,
  isCloudinaryConfigured,
  uploadToCloudinary,
} from '@/lib/cloudinary'

const ALLOWED_IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp'])
const ALLOWED_VIDEO_EXTS = new Set(['.mp4', '.webm'])
const MAX_IMAGE_BYTES = 10 * 1024 * 1024
const MAX_VIDEO_BYTES = 25 * 1024 * 1024

export async function GET(req: NextRequest) {
  const guard = await requireAdminApi('content.manage')
  if (guard.error) return guard.error

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { error: 'Cloudinary is not configured in environment variables.' },
      { status: 503 }
    )
  }

  const folder = new URL(req.url).searchParams.get('folder') || 'nutb'
  return NextResponse.json(createCloudinaryUploadSignature(folder))
}

export async function POST(req: NextRequest) {
  const guard = await requireAdminApi('content.manage')
  if (guard.error) return guard.error

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { error: 'Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.' },
      { status: 503 }
    )
  }

  try {
    const formData = await req.formData()
    const file = formData.get('file')
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const ext = path.extname(file.name).toLowerCase()
    const isImage = ALLOWED_IMAGE_EXTS.has(ext)
    const isVideo = ALLOWED_VIDEO_EXTS.has(ext)

    if (!isImage && !isVideo) {
      return NextResponse.json(
        { error: 'Only PNG, JPG, JPEG, WEBP, MP4, and WEBM files are allowed' },
        { status: 400 }
      )
    }

    if (isImage && file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: 'Image must be under 5MB' }, { status: 400 })
    }
    if (isVideo && file.size > MAX_VIDEO_BYTES) {
      return NextResponse.json({ error: 'Video must be under 5MB' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const uploaded = await uploadToCloudinary({
      buffer,
      filename: file.name,
      mimeType: file.type,
      resourceType: isVideo ? 'video' : 'image',
      folder: isVideo ? 'nutb/videos' : 'nutb/images',
    })

    return NextResponse.json(uploaded, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upload failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const guard = await requireAdminApi('content.manage')
  if (guard.error) return guard.error

  try {
    const { searchParams } = new URL(req.url)
    let url = searchParams.get('url')
    let resourceType = searchParams.get('resourceType') as 'image' | 'video' | null

    if (!url) {
      const body = (await req.json().catch(() => ({}))) as {
        url?: string
        resourceType?: 'image' | 'video'
      }
      url = body.url ?? null
      resourceType = body.resourceType ?? resourceType
    }

    if (!url) {
      return NextResponse.json({ error: 'Asset URL is required' }, { status: 400 })
    }

    const deleted = await deleteFromCloudinaryByUrl(url, resourceType ?? undefined)
    return NextResponse.json({ ok: true, deleted })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Delete failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
