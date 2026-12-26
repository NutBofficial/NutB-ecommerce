import { NextRequest, NextResponse } from 'next/server'
import { getCustomerSession } from '@/lib/auth/session'
import { queryOne } from '@/lib/db/query'
import {
  createProductReview,
  listApprovedReviewsForProduct,
} from '@/repositories/settings.repository'
import type { RowDataPacket } from 'mysql2/promise'

export async function GET(req: NextRequest) {
  const productId = Number(new URL(req.url).searchParams.get('productId'))
  if (!Number.isFinite(productId) || productId <= 0) {
    return NextResponse.json({ error: 'Valid productId is required' }, { status: 400 })
  }
  const reviews = await listApprovedReviewsForProduct(productId)
  return NextResponse.json({ reviews })
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      productId?: number
      authorName?: string
      rating?: number
      title?: string
      comment?: string
    }

    const productId = Number(body.productId)
    const authorName = String(body.authorName || '').trim()
    const rating = Math.round(Number(body.rating))
    const title = String(body.title || '').trim().slice(0, 180)
    const comment = String(body.comment || '').trim()

    if (!Number.isFinite(productId) || productId <= 0) {
      return NextResponse.json({ error: 'Invalid product' }, { status: 400 })
    }
    if (authorName.length < 2 || authorName.length > 100) {
      return NextResponse.json({ error: 'Please enter your name (2-100 characters)' }, { status: 400 })
    }
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Please select a star rating from 1 to 5' }, { status: 400 })
    }
    if (comment.length < 3 || comment.length > 1500) {
      return NextResponse.json({ error: 'Please write a short review (3-1500 characters)' }, { status: 400 })
    }

    const product = await queryOne<RowDataPacket & { id: number }>(
      'SELECT id FROM products WHERE id = ? AND is_published = 1 LIMIT 1',
      [productId]
    )
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    const session = await getCustomerSession()
    const id = await createProductReview({
      productId,
      userId: session?.sub ?? null,
      authorName,
      rating,
      title: title || null,
      comment,
    })

    return NextResponse.json(
      {
        review: {
          id,
          product_id: productId,
          author_name: authorName,
          rating,
          title: title || null,
          comment,
          is_verified_purchase: 0,
          created_at: new Date().toISOString(),
        },
      },
      { status: 201 }
    )
  } catch (err) {
    console.error('[POST /api/store/reviews]', err)
    return NextResponse.json({ error: 'Unable to submit review right now' }, { status: 500 })
  }
}
