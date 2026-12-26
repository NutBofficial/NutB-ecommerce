import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'
import { listInventoryItems, updateInventoryStock } from '@/repositories/inventory.repository'

export async function GET() {
  const guard = await requireAdminApi('inventory.manage')
  if (guard.error) return guard.error
  const items = await listInventoryItems()
  return NextResponse.json({ items })
}

export async function PATCH(req: NextRequest) {
  const guard = await requireAdminApi('inventory.manage')
  if (guard.error) return guard.error
  const body = (await req.json()) as {
    inventoryId?: number
    stockQuantity?: number
    lowStockThreshold?: number
  }
  if (!body.inventoryId || typeof body.stockQuantity !== 'number') {
    return NextResponse.json({ error: 'inventoryId and stockQuantity are required' }, { status: 400 })
  }
  await updateInventoryStock(
    body.inventoryId,
    body.stockQuantity,
    body.lowStockThreshold ?? 10
  )
  return NextResponse.json({ ok: true })
}
