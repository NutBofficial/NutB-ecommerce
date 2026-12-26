import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'
import { adminProductSchema } from '@/lib/validation/schemas'
import {
  createProductWithInventory,
  listAllProductsForAdmin,
} from '@/repositories/product.repository'
import { writeAuditLog } from '@/repositories/admin.repository'
import { invalidateStoreCache } from '@/lib/cache/store-cache'

export async function GET() {
  const guard = await requireAdminApi('products.manage')
  if (guard.error) return guard.error
  const products = await listAllProductsForAdmin()
  return NextResponse.json({ products })
}

export async function POST(req: NextRequest) {
  const guard = await requireAdminApi('products.manage')
  if (guard.error) return guard.error

  try {
    const body = await req.json()
    const parsed = adminProductSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid product payload' },
        { status: 400 }
      )
    }

    const id = await createProductWithInventory(parsed.data)
    await writeAuditLog({
      actorType: 'admin',
      actorId: guard.session.sub,
      action: 'product.create',
      entityType: 'product',
      entityId: id,
      details: { name: parsed.data.name, slug: parsed.data.slug },
    }).catch(() => undefined)

    invalidateStoreCache()
    return NextResponse.json({ id }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create product'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
