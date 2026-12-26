import { NextRequest, NextResponse } from 'next/server'
import { listPublishedProducts } from '@/repositories/product.repository'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const categorySlug = searchParams.get('category') || undefined
    const search = searchParams.get('q') || undefined
    const sortParam = searchParams.get('sort') as 'featured' | 'low' | 'high' | 'newest' | null
    const minPrice = searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined
    const maxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined

    const products = await listPublishedProducts({
      categorySlug,
      search,
      sort: sortParam || 'featured',
      minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
      maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
    })

    return NextResponse.json({ products })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load products'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
