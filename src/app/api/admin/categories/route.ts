import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'
import {
  createCategory,
  deleteCategory,
  listAllCategories,
  updateCategory,
} from '@/repositories/category.repository'

export async function GET() {
  const guard = await requireAdminApi('categories.manage')
  if (guard.error) return guard.error
  const categories = await listAllCategories()
  return NextResponse.json({ categories })
}

export async function POST(req: NextRequest) {
  const guard = await requireAdminApi('categories.manage')
  if (guard.error) return guard.error
  const body = await req.json()
  if (!body.name || !body.slug) {
    return NextResponse.json({ error: 'Name and slug are required' }, { status: 400 })
  }
  const id = await createCategory(body)
  return NextResponse.json({ id }, { status: 201 })
}

export async function PUT(req: NextRequest) {
  const guard = await requireAdminApi('categories.manage')
  if (guard.error) return guard.error
  const body = await req.json()
  if (!body.id || !body.name || !body.slug) {
    return NextResponse.json({ error: 'ID, name and slug are required' }, { status: 400 })
  }
  await updateCategory(Number(body.id), body)
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const guard = await requireAdminApi('categories.manage')
  if (guard.error) return guard.error
  const id = Number(new URL(req.url).searchParams.get('id'))
  if (!id) return NextResponse.json({ error: 'Category ID required' }, { status: 400 })
  await deleteCategory(id)
  return NextResponse.json({ ok: true })
}
