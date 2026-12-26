import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'

const ALLOWED_IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp'])
const ALLOWED_VIDEO_EXTS = new Set(['.mp4', '.webm'])
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const MAX_VIDEO_BYTES = 25 * 1024 * 1024

export async function POST(req: NextRequest) {
  const guard = await requireAdminApi('content.manage')
  if (guard.error) return guard.error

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
      return NextResponse.json({ error: 'Video must be under 25MB' }, { status: 400 })
    }

    const uploadDir = path.join(process.cwd(), 'public', 'uploads')
    await fs.mkdir(uploadDir, { recursive: true })

    const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`
    const fullPath = path.join(uploadDir, filename)
    const buffer = Buffer.from(await file.arrayBuffer())
    await fs.writeFile(fullPath, buffer)

    return NextResponse.json({ url: `/uploads/${filename}` }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upload failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
