import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'
import { adminProductSchema } from '@/lib/validation/schemas'
import {
  deleteProduct,
  updateProductWithInventory,
} from '@/repositories/product.repository'
import { writeAuditLog } from '@/repositories/admin.repository'
import { invalidateStoreCache } from '@/lib/cache/store-cache'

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

    await updateProductWithInventory(productId, parsed.data)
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

  await deleteProduct(productId)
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
