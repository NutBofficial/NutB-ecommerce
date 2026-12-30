import crypto from 'node:crypto'

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  )
}

function getCloudinaryCredentials() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim()
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim()
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim()
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      'Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are not configured.'
    )
  }
  return { cloudName, apiKey, apiSecret }
}

function signCloudinaryParams(params: Record<string, string | number>, apiSecret: string): string {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&')
  return crypto.createHash('sha1').update(`${toSign}${apiSecret}`).digest('hex')
}

export function createCloudinaryUploadSignature(folder = 'nutb') {
  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials()
  const timestamp = Math.floor(Date.now() / 1000)
  const signature = signCloudinaryParams({ folder, timestamp }, apiSecret)
  return { cloudName, apiKey, timestamp, folder, signature }
}

export async function uploadToCloudinary(input: {
  buffer: Buffer
  filename: string
  mimeType: string
  resourceType: 'image' | 'video'
  folder?: string
}): Promise<{ url: string; publicId: string; resourceType: 'image' | 'video' }> {
  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials()
  const folder = input.folder || 'nutb'
  const timestamp = Math.floor(Date.now() / 1000)
  const shouldCompressImage =
    input.resourceType === 'image' && input.buffer.length > 1024 * 1024
  const transformation = shouldCompressImage ? 'w_1920,c_limit,q_auto:good,f_auto' : undefined

  const signParams: Record<string, string | number> = { folder, timestamp }
  if (transformation) {
    signParams.transformation = transformation
  }
  const signature = signCloudinaryParams(signParams, apiSecret)

  const formData = new FormData()
  const blob = new Blob([new Uint8Array(input.buffer)], {
    type: input.mimeType || (input.resourceType === 'video' ? 'video/mp4' : 'image/webp'),
  })
  formData.append('file', blob, input.filename)
  formData.append('api_key', apiKey)
  formData.append('timestamp', String(timestamp))
  formData.append('folder', folder)
  if (transformation) {
    formData.append('transformation', transformation)
  }
  formData.append('signature', signature)

  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/${input.resourceType}/upload`
  const res = await fetch(endpoint, { method: 'POST', body: formData })
  const data = (await res.json().catch(() => ({}))) as {
    secure_url?: string
    public_id?: string
    error?: { message?: string }
  }

  if (!res.ok || !data.secure_url || !data.public_id) {
    throw new Error(data.error?.message || `Cloudinary upload failed (HTTP ${res.status})`)
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
    resourceType: input.resourceType,
  }
}

export function extractCloudinaryAssetFromUrl(url: string): {
  publicId: string
  resourceType: 'image' | 'video'
} | null {
  try {
    const parsed = new URL(url)
    if (!parsed.hostname.includes('res.cloudinary.com')) return null
    const parts = parsed.pathname.split('/').filter(Boolean)
    const uploadIdx = parts.indexOf('upload')
    if (uploadIdx < 1 || uploadIdx + 1 >= parts.length) return null

    const resourceType = parts[uploadIdx - 1] === 'video' ? 'video' : 'image'
    let assetParts = parts.slice(uploadIdx + 1)
    // Skip version segment like v1710000000
    if (assetParts[0] && /^v\d+$/.test(assetParts[0])) {
      assetParts = assetParts.slice(1)
    }
    if (assetParts.length === 0) return null

    const joined = assetParts.join('/')
    const lastDot = joined.lastIndexOf('.')
    const publicId = lastDot > 0 ? joined.slice(0, lastDot) : joined
    return { publicId, resourceType }
  } catch {
    return null
  }
}

export async function deleteFromCloudinaryByUrl(
  url: string | null | undefined,
  resourceTypeOverride?: 'image' | 'video'
): Promise<boolean> {
  if (!url || !isCloudinaryConfigured()) return false
  const asset = extractCloudinaryAssetFromUrl(url)
  if (!asset) return false

  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials()
  const timestamp = Math.floor(Date.now() / 1000)
  const signature = signCloudinaryParams(
    { public_id: asset.publicId, timestamp },
    apiSecret
  )
  const resourceType = resourceTypeOverride ?? asset.resourceType

  const body = new URLSearchParams({
    public_id: asset.publicId,
    api_key: apiKey,
    timestamp: String(timestamp),
    signature,
  })

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/destroy`,
    { method: 'POST', body }
  )
  return res.ok
}

