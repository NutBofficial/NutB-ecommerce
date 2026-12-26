import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getCustomerSession } from '@/lib/auth/session'
import {
  getOrCreateWishlistId,
  getWishlistProducts,
  toggleWishlistItem,
} from '@/repositories/wishlist.repository'

const GUEST_WISHLIST_COOKIE = 'nutb_guest_wishlist'

async function resolveWishlistOwner() {
  const session = await getCustomerSession()
  if (session) return { userId: session.sub, guestToken: null, newGuestToken: null }

  const cookieStore = await cookies()
  let guestToken = cookieStore.get(GUEST_WISHLIST_COOKIE)?.value || null
  let newGuestToken: string | null = null
  if (!guestToken) {
    guestToken = crypto.randomBytes(16).toString('hex')
    newGuestToken = guestToken
  }
  return { userId: null, guestToken, newGuestToken }
}

export async function GET() {
  try {
    const owner = await resolveWishlistOwner()
    const wishlistId = await getOrCreateWishlistId(owner.userId, owner.guestToken)
    const items = await getWishlistProducts(wishlistId)
    const res = NextResponse.json({ items })
    if (owner.newGuestToken) {
      res.cookies.set(GUEST_WISHLIST_COOKIE, owner.newGuestToken, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
      })
    }
    return res
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load wishlist'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { productId?: number }
    if (!body.productId) {
      return NextResponse.json({ error: 'productId is required' }, { status: 400 })
    }
    const owner = await resolveWishlistOwner()
    const wishlistId = await getOrCreateWishlistId(owner.userId, owner.guestToken)
    const added = await toggleWishlistItem(wishlistId, Number(body.productId))
    const res = NextResponse.json({ added })
    if (owner.newGuestToken) {
      res.cookies.set(GUEST_WISHLIST_COOKIE, owner.newGuestToken, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
      })
    }
    return res
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Wishlist update failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
