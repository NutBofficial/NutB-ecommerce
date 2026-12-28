'use client'

import { MotionConfig } from 'framer-motion'
import { usePathname } from 'next/navigation'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Check } from 'lucide-react'

export interface CartItem {
  productId: number
  variantId: number | null
  slug: string
  name: string
  variantName: string | null
  price: number
  compareAtPrice: number | null
  cardBgColor: string
  imageUrl: string
  quantity: number
}

interface CustomerUser {
  id: number
  uuid: string
  name: string
  email: string
  phone: string | null
}

interface StoreContextValue {
  items: CartItem[]
  count: number
  subtotal: number
  shipping: number
  modal: 'bag' | 'search' | 'menu' | 'wishlist' | null
  setModal: (m: 'bag' | 'search' | 'menu' | 'wishlist' | null) => void
  addItem: (item: Omit<CartItem, 'quantity'>, qty?: number) => void
  updateQuantity: (productId: number, variantId: number | null, delta: number) => void
  removeItem: (productId: number, variantId: number | null) => void
  clearCart: () => void
  showToast: (msg: string) => void
  user: CustomerUser | null
  refreshUser: () => Promise<void>
  wishlistIds: number[]
  toggleWishlist: (productId: number, productName?: string) => Promise<void>
}

const StoreContext = createContext<StoreContextValue | null>(null)
const CART_STORAGE_KEY = 'nutb_cart_v1'

export function StoreProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [items, setItems] = useState<CartItem[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [modal, setModal] = useState<'bag' | 'search' | 'menu' | 'wishlist' | null>(null)
  const [toast, setToast] = useState('')
  const [user, setUser] = useState<CustomerUser | null>(null)
  const [wishlistIds, setWishlistIds] = useState<number[]>([])
  const toastTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY)
      if (raw) setItems(JSON.parse(raw) as CartItem[])
    } catch {
      // ignore storage errors
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // ignore storage errors
    }
  }, [items, hydrated])

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me')
      if (res.ok) {
        const data = (await res.json()) as { user: CustomerUser | null }
        setUser(data.user)
      }
    } catch {
      // ignore
    }
  }, [])

  const refreshWishlist = useCallback(async () => {
    try {
      const res = await fetch('/api/wishlist')
      if (res.ok) {
        const data = (await res.json()) as { items?: Array<{ id: number }> }
        setWishlistIds((data.items || []).map((i) => i.id))
      }
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    refreshUser()
    refreshWishlist()
    return () => window.clearTimeout(toastTimer.current)
  }, [refreshUser, refreshWishlist])

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2800)
  }, [])

  const addItem = useCallback(
    (item: Omit<CartItem, 'quantity'>, qty = 1) => {
      setItems((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === item.productId && i.variantId === item.variantId
        )
        if (idx >= 0) {
          const next = [...prev]
          next[idx] = { ...next[idx], quantity: next[idx].quantity + qty }
          return next
        }
        return [...prev, { ...item, quantity: qty }]
      })
      showToast(`${item.name} added to your bag`)
      setModal('bag')
    },
    [showToast]
  )

  const updateQuantity = useCallback((productId: number, variantId: number | null, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.productId === productId && i.variantId === variantId
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter((i) => i.quantity > 0)
    )
  }, [])

  const removeItem = useCallback((productId: number, variantId: number | null) => {
    setItems((prev) =>
      prev.filter((i) => !(i.productId === productId && i.variantId === variantId))
    )
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const toggleWishlist = useCallback(
    async (productId: number, productName?: string) => {
      const wasInWishlist = wishlistIds.includes(productId)
      const nextAdded = !wasInWishlist

      // Optimistic instant UI update
      setWishlistIds((prev) =>
        nextAdded ? [...new Set([...prev, productId])] : prev.filter((id) => id !== productId)
      )
      showToast(
        nextAdded
          ? `${productName || 'Item'} saved to wishlist`
          : `${productName || 'Item'} removed from wishlist`
      )
      if (nextAdded) {
        setModal('wishlist')
      }

      try {
        const res = await fetch('/api/wishlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId }),
        })
        if (!res.ok) {
          throw new Error('Wishlist request failed')
        }
      } catch {
        // Revert optimistic update on failure
        setWishlistIds((prev) =>
          wasInWishlist ? [...new Set([...prev, productId])] : prev.filter((id) => id !== productId)
        )
        showToast('Could not update wishlist')
      }
    },
    [wishlistIds, showToast]
  )

  const count = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items])
  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.price * i.quantity, 0), [items])
  const shipping = subtotal >= 699 || subtotal === 0 ? 0 : 49

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>('[class*="section-reveal"]'))
    if (!targets.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    )

    for (const el of targets) {
      if (!el.classList.contains('is-visible')) {
        observer.observe(el)
      }
    }

    return () => observer.disconnect()
  }, [pathname])

  return (
    <MotionConfig reducedMotion="user">
      <StoreContext.Provider
        value={{
          items,
          count,
          subtotal,
          shipping,
          modal,
          setModal,
          addItem,
          updateQuantity,
          removeItem,
          clearCart,
          showToast,
          user,
          refreshUser,
          wishlistIds,
          toggleWishlist,
        }}
      >
        {children}
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed right-4 bottom-4 z-50 max-w-[calc(100%-2rem)]"
        >
          {toast && (
            <div className="flex animate-[rise_.25s_ease-out] items-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-bold text-white shadow-lg">
              <span className="text-honey">
                <Check size={18} />
              </span>
              {toast}
            </div>
          )}
        </div>
      </StoreContext.Provider>
    </MotionConfig>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
