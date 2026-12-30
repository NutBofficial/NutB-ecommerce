import { NextRequest, NextResponse } from 'next/server'
import type { RowDataPacket } from 'mysql2/promise'
import { requireAdminApi } from '@/lib/auth'
import { adminProductSchema } from '@/lib/validation/schemas'
import {
  deleteProduct,
  updateProductWithInventory,
} from '@/lib/db/catalog-repo'
import { dbQuery } from '@/lib/db/pool'
import { writeAuditLog } from '@/lib/db/user-repo'
import { invalidateStoreCache } from '@/lib/cache/store-cache'
import { deleteFromCloudinaryByUrl } from '@/lib/cloudinary'

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi('products.manage')
  if (guard.error) return guard.error
  const { id } = await context.params
  const productId = Number(id)

  try {
    const body = await req.json()
    const parsed = adminProductSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid product payload' },
        { status: 400 }
      )
    }

    const previousImages = await dbQuery<Array<RowDataPacket & { image_url: string }>>(
      'SELECT image_url FROM product_images WHERE product_id = ?',
      [productId]
    )

    await updateProductWithInventory(productId, parsed.data)

    for (const img of previousImages) {
      if (img.image_url && img.image_url !== parsed.data.image_url) {
        await deleteFromCloudinaryByUrl(img.image_url, 'image').catch(() => undefined)
      }
    }
    await writeAuditLog({
      actorType: 'admin',
      actorId: guard.session.sub,
      action: 'product.update',
      entityType: 'product',
      entityId: productId,
    }).catch(() => undefined)

    invalidateStoreCache()
    return NextResponse.json({ ok: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update product'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi('products.manage')
  if (guard.error) return guard.error
  const { id } = await context.params
  const productId = Number(id)

  const images = await dbQuery<Array<RowDataPacket & { image_url: string }>>(
    'SELECT image_url FROM product_images WHERE product_id = ?',
    [productId]
  )

  await deleteProduct(productId)
  await Promise.allSettled(
    images.map((img) => deleteFromCloudinaryByUrl(img.image_url, 'image'))
  )
  await writeAuditLog({
    actorType: 'admin',
    actorId: guard.session.sub,
    action: 'product.delete',
    entityType: 'product',
    entityId: productId,
  }).catch(() => undefined)

  invalidateStoreCache()
  return NextResponse.json({ ok: true })
}
