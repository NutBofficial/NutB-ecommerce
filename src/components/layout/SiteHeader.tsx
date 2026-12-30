'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Heart,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react'
import {
  blueButton,
  display,
  iconButton,
  Photo,
  rupees,
} from '@/components/common/FigmaArtwork'
import { useStore } from '@/components/common/StoreProvider'
import type { ProductDTO } from '@/types/store'

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  { label: 'Our Story', href: '/story' },
  { label: 'Contact', href: '/contact' },
]

interface WishlistProduct {
  id: number
  slug: string
  name: string
  badge_tag: string | null
  card_bg_color: string
  short_size_label: string | null
  price: number
  compare_at_price: number | null
  image_url: string
}

export function SiteHeader({ announcement }: { announcement?: string }) {
  const pathname = usePathname()
  const {
    items,
    count,
    subtotal,
    shipping,
    modal,
    setModal,
    addItem,
    updateQuantity,
    removeItem,
    toggleWishlist,
    wishlistIds,
    user,
  } = useStore()

  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState<ProductDTO[]>([])
  const [searching, setSearching] = useState(false)
  const [wishlistItems, setWishlistItems] = useState<WishlistProduct[]>([])
  const [loadingWishlist, setLoadingWishlist] = useState(false)

  useEffect(() => {
    setModal(null)
  }, [pathname, setModal])

  useEffect(() => {
    if (!modal) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModal(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [modal, setModal])

  useEffect(() => {
    if (modal !== 'search') return
    let active = true
    setSearching(true)
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(search.trim())}`)
        if (res.ok && active) {
          const data = (await res.json()) as { products: ProductDTO[] }
          setSearchResults(data.products || [])
        }
      } catch {
        if (active) setSearchResults([])
      } finally {
        if (active) setSearching(false)
      }
    }, 150)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [search, modal])

  useEffect(() => {
    if (modal !== 'wishlist') return
    let active = true
    if (wishlistItems.length === 0) setLoadingWishlist(true)
    fetch('/api/wishlist')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d: { items?: WishlistProduct[] }) => {
        if (active) setWishlistItems(d.items || [])
      })
      .catch(() => {
        if (active) setWishlistItems([])
      })
      .finally(() => {
        if (active) setLoadingWishlist(false)
      })
    return () => {
      active = false
    }
  }, [modal, wishlistIds.length])

  const isDrawer = modal === 'bag' || modal === 'menu' || modal === 'wishlist'
  const isPopup = modal === 'search'

  return (
    <>
      <header className="relative z-30">
        <div className="relative flex min-h-7 items-center justify-center overflow-hidden bg-ink px-4 py-0.5 text-center text-xs font-bold text-white sm:min-h-9 sm:py-1 sm:text-sm">
          <div className="flex items-center justify-center whitespace-nowrap motion-safe:animate-[announcement-slide_5s_ease-in-out_infinite]">
            {announcement || 'Free delivery on orders over ₹699'}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden items-center justify-center whitespace-nowrap px-4 motion-safe:flex motion-safe:animate-[announcement-slide_5s_ease-in-out_-2.5s_infinite]"
          >
            {announcement || 'Free delivery on orders over ₹699'}
          </div>
        </div>

        <div className="absolute inset-x-0 top-full z-30 bg-transparent text-ink">
          <img
            src="/images/honey-drip-v3.svg"
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute top-0 left-0 -z-10 h-40 w-full object-cover object-bottom select-none sm:h-44 xl:h-auto"
          />
          <div className="mx-auto relative z-10 grid min-h-[69px] w-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-2.5 sm:px-10 lg:px-16">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setModal('menu')}
                aria-label="Open menu"
                className={iconButton}
              >
                <Menu size={21} />
              </button>
              <Link
                href="/"
                aria-label="NUTB home"
                className="flex min-h-10 w-fit items-center"
              >
                <Photo
                  src="/images/logo/NUTB-logo1.png"
                  alt="NUTB"
                  lazy={false}
                  sizes="160px"
                  className="w-[115px] object-contain sm:w-[120px]"
                />
              </Link>
            </div>

            <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex lg:gap-10">
              {navLinks.map((n) => {
                const active =
                  n.href === '/' ? pathname === '/' : pathname.startsWith(n.href)
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    aria-current={active ? 'page' : undefined}
                    className="group flex min-h-11 items-center text-sm font-extrabold"
                  >
                    <span className="relative inline-block overflow-hidden leading-tight">
                      <span className="block transition-transform duration-300 ease-out motion-safe:group-hover:-translate-y-full">
                        {n.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 hidden translate-y-full transition-transform duration-300 ease-out motion-safe:block motion-safe:group-hover:translate-y-0"
                      >
                        {n.label}
                      </span>
                    </span>
                  </Link>
                )
              })}
            </nav>

            <div className="col-start-3 flex items-center justify-self-end gap-1">
              <button
                type="button"
                onClick={() => setModal('wishlist')}
                aria-label={`Open wishlist, ${wishlistIds.length} saved items`}
                className="relative inline-grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-black/10"
              >
                <Heart size={20} className={wishlistIds.length > 0 ? 'fill-ink' : ''} />
                <span
                  key={wishlistIds.length}
                  className="absolute top-1 right-0.5 grid size-4 animate-[pop_.35s_ease-out] place-items-center rounded-full bg-ink text-[10px] font-bold text-white"
                >
                  {wishlistIds.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setModal('bag')}
                aria-label={`Open bag, ${count} items`}
                className="relative inline-grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-black/10"
              >
                <ShoppingBag size={20} />
                <span
                  key={count}
                  className="absolute top-1 right-0.5 grid size-4 animate-[pop_.35s_ease-out] place-items-center rounded-full bg-ink text-[10px] font-bold text-white"
                >
                  {count}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {isDrawer && (
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            onClick={() => setModal(null)}
            className={`fixed inset-0 z-50 flex bg-ink/55 ${modal === 'menu' ? 'justify-start' : 'justify-end'}`}
          >
            <motion.div
              key={`drawer-panel-${modal}`}
              role="dialog"
              aria-modal="true"
              aria-labelledby="drawer-title"
              initial={{ x: modal === 'menu' ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: modal === 'menu' ? '-100%' : '100%' }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-[calc(100vw-3rem)] max-w-[460px] flex-col bg-cream text-ink shadow-2xl will-change-transform"
            >
              <div className="flex items-center justify-between border-b border-ink/15 bg-honey px-5 py-4">
                <h2 id="drawer-title" className={`${display} text-2xl whitespace-nowrap sm:text-4xl`}>
                  {modal === 'bag'
                    ? `Your bag (${count})`
                    : modal === 'wishlist'
                      ? `Saved favorites (${wishlistIds.length})`
                      : 'Explore NUTB'}
                </h2>
                <button
                  type="button"
                  autoFocus
                  className={iconButton}
                  onClick={() => setModal(null)}
                  aria-label="Close panel"
                >
                  <X size={22} />
                </button>
              </div>

              {modal === 'menu' && (
                <nav aria-label="Mobile navigation" className="flex flex-col gap-1 p-6">
                  {[
                    ...navLinks,
                    {
                      label: user ? 'My Account' : 'Login / Register',
                      href: user ? '/my-account' : '/login',
                    },
                  ].map((n, idx) => (
                    <motion.div
                      key={n.href}
                      initial={{ opacity: 0, y: -14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 + idx * 0.06, duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Link
                        onClick={() => setModal(null)}
                        href={n.href}
                        className={`${display} flex items-center justify-between py-3 text-2xl text-ink transition hover:text-cobalt`}
                      >
                        {n.label}
                        <ArrowRight size={20} />
                      </Link>
                    </motion.div>
                  ))}
                  <motion.div
                    initial={{ opacity: 0, y: -14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + 5 * 0.06, duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <button
                      type="button"
                      onClick={() => setModal('wishlist')}
                      className={`${display} flex w-full items-center justify-between py-3 text-left text-2xl text-ink transition hover:text-cobalt`}
                    >
                      <span>Wishlist ({wishlistIds.length})</span>
                      <Heart size={20} />
                    </button>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: -14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + 6 * 0.06, duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <button
                      type="button"
                      onClick={() => setModal('bag')}
                      className={`${display} flex w-full items-center justify-between py-3 text-left text-2xl text-ink transition hover:text-cobalt`}
                    >
                      <span>Your Bag ({count})</span>
                      <ShoppingBag size={20} />
                    </button>
                  </motion.div>
                </nav>
              )}

              {modal === 'bag' &&
                (count > 0 ? (
                  <>
                    <div className="min-h-0 flex-1 overflow-y-auto p-5">
                      <div className="space-y-3">
                        <AnimatePresence initial={false}>
                          {items.map((item) => (
                            <motion.div
                              layout
                              initial={{ opacity: 0, x: 16 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 32 }}
                              transition={{ duration: 0.18, ease: 'easeOut' }}
                              key={`${item.productId}-${item.variantId ?? 'default'}`}
                              className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-white p-3"
                            >
                              <Link
                                onClick={() => setModal(null)}
                                href={`/product/${item.slug}`}
                                className="flex min-w-0 flex-1 items-center gap-3"
                              >
                                <div
                                  className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl p-1"
                                  style={{ backgroundColor: item.cardBgColor || '#ffe8a6' }}
                                >
                                  <Photo
                                    src={item.imageUrl}
                                    alt={item.name}
                                    className="size-full object-contain"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate font-extrabold hover:underline">
                                    {item.name}
                                  </p>
                                  {item.variantName && (
                                    <p className="text-xs text-[#514d67]">{item.variantName}</p>
                                  )}
                                  <p className="mt-0.5 text-sm font-extrabold text-cobalt">
                                    {rupees(item.price * item.quantity)}
                                  </p>
                                </div>
                              </Link>
                              <div className="flex shrink-0 items-center gap-1.5">
                                <div className="inline-flex items-center rounded-full border border-ink/15 bg-cream/60 p-0.5">
                                  <button
                                    type="button"
                                    aria-label={`Decrease quantity of ${item.name}`}
                                    onClick={() => updateQuantity(item.productId, item.variantId, -1)}
                                    className="grid size-7 place-items-center rounded-full transition hover:bg-black/10"
                                  >
                                    <Minus size={14} />
                                  </button>
                                  <span className="min-w-5 text-center text-xs font-extrabold">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label={`Increase quantity of ${item.name}`}
                                    onClick={() => updateQuantity(item.productId, item.variantId, 1)}
                                    className="grid size-7 place-items-center rounded-full transition hover:bg-black/10"
                                  >
                                    <Plus size={14} />
                                  </button>
                                </div>
                                <button
                                  type="button"
                                  aria-label={`Remove ${item.name}`}
                                  onClick={() => removeItem(item.productId, item.variantId)}
                                  className="grid size-8 place-items-center rounded-full text-[#514d67] transition hover:bg-black/5 hover:text-red-600"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
                    </div>
                    <div className="border-t border-ink/15 bg-white p-5">
                      <div className="flex justify-between text-sm">
                        <span>Subtotal</span>
                        <strong>{rupees(subtotal)}</strong>
                      </div>
                      <div className="mt-2 flex justify-between text-sm">
                        <span>Delivery</span>
                        <strong>{shipping ? rupees(shipping) : 'Free'}</strong>
                      </div>
                      <div className="mt-4 flex justify-between border-t border-ink/15 pt-4 text-lg">
                        <strong>Total</strong>
                        <strong>{rupees(subtotal + shipping)}</strong>
                      </div>
                      <div className="mt-4 grid gap-2">
                        <Link
                          onClick={() => setModal(null)}
                          href="/checkout"
                          className={`${blueButton} w-full`}
                        >
                          Proceed to checkout
                        </Link>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                    <p className="mb-4">Your bag is empty. Let’s find something crunchy.</p>
                    <Link
                      className={blueButton}
                      onClick={() => setModal(null)}
                      href="/shop"
                    >
                      Browse the shop
                    </Link>
                  </div>
                ))}

              {modal === 'wishlist' &&
                (loadingWishlist ? (
                  <div className="flex flex-1 items-center justify-center p-6 text-center">
                    <p className="text-sm text-[#514d67]">Loading your favorites...</p>
                  </div>
                ) : wishlistItems.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                    <p className="mb-4 text-sm text-[#514d67]">
                      You haven’t saved any jars yet. Tap the heart on any product to save it here.
                    </p>
                    <Link href="/shop" onClick={() => setModal(null)} className={blueButton}>
                      Explore the pantry
                    </Link>
                  </div>
                ) : (
                  <div className="min-h-0 flex-1 overflow-y-auto p-6">
                    <div className="space-y-3">
                      <AnimatePresence initial={false}>
                        {wishlistItems.map((p) => (
                          <motion.div
                            layout
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.92 }}
                            key={p.id}
                            className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-white p-3"
                          >
                            <Link
                              href={`/product/${p.slug}`}
                              onClick={() => setModal(null)}
                              className="flex min-w-0 flex-1 items-center gap-3"
                            >
                              <div
                                className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl p-1"
                                style={{ backgroundColor: p.card_bg_color || '#ffe8a6' }}
                              >
                                <Photo
                                  src={p.image_url}
                                  alt={p.name}
                                  className="size-full object-contain"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-extrabold hover:underline">{p.name}</p>
                                <p className="text-xs text-[#514d67]">{p.short_size_label}</p>
                                <p className="mt-0.5 text-sm font-extrabold text-cobalt">
                                  {rupees(Number(p.price))}
                                </p>
                              </div>
                            </Link>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  await toggleWishlist(p.id, p.name)
                                  setWishlistItems((prev) => prev.filter((x) => x.id !== p.id))
                                }}
                                aria-label={`Remove ${p.name} from wishlist`}
                                className={`${iconButton} text-[#514d67] hover:text-red-600`}
                              >
                                <Trash2 size={17} />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  addItem({
                                    productId: p.id,
                                    variantId: null,
                                    slug: p.slug,
                                    name: p.name,
                                    variantName: p.short_size_label,
                                    price: Number(p.price),
                                    compareAtPrice: p.compare_at_price
                                      ? Number(p.compare_at_price)
                                      : null,
                                    cardBgColor: p.card_bg_color,
                                    imageUrl: p.image_url,
                                  })
                                }
                                aria-label={`Add ${p.name} to bag`}
                                className={`${iconButton} bg-honey hover:bg-[#ffdc4b]`}
                              >
                                <Plus size={18} />
                              </button>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>
                ))}
            </motion.div>
          </motion.div>
        )}

        {isPopup && (
          <motion.div
            key="popup-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setModal(null)}
            className="fixed inset-0 z-50 flex items-start justify-center bg-ink/60 p-4 pt-16 backdrop-blur-xs sm:pt-24"
          >
            <motion.div
              key={`popup-${modal}`}
              role="dialog"
              aria-modal="true"
              aria-labelledby="popup-title"
              initial={{ opacity: 0, scale: 0.94, y: -16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ type: 'spring', damping: 26, stiffness: 340 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[82vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-ink/15 bg-cream text-ink shadow-2xl"
            >
              <div className="relative z-10 flex items-center justify-between gap-3 bg-transparent px-5 pt-4 pb-10 sm:px-6">
                <img
                  src="/images/Glossy-Golden2.png"
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="pointer-events-none absolute top-0 left-0 -z-10 h-80 w-full object-cover object-bottom select-none sm:h-90"
                />
                {modal === 'search' ? (
                  <div className="relative flex-1">
                    <input
                      type="search"
                      autoFocus
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search all NUTB products (e.g. honey, duo, gift)..."
                      aria-label="Search all NUTB products"
                      className="min-h-11 w-full rounded-full border-0 bg-white/35 pr-10 pl-4 text-sm font-semibold text-ink shadow-sm backdrop-blur-md placeholder:text-ink/70 focus:bg-white/50 focus:outline-none"
                    />
                    <Search
                      size={18}
                      className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink/80"
                    />
                  </div>
                ) : (
                  <h2 id="popup-title" className={`${display} flex items-center gap-2 text-2xl whitespace-nowrap sm:text-4xl`}>
                    <Heart size={20} className="shrink-0 fill-ink sm:size-6" /> Saved favorites ({wishlistItems.length})
                  </h2>
                )}
                <button
                  type="button"
                  autoFocus={modal !== 'search'}
                  className={iconButton}
                  onClick={() => setModal(null)}
                  aria-label="Close popup"
                >
                  <X size={22} />
                </button>
              </div>

              {modal === 'search' && (
                <div className="flex min-h-0 flex-1 flex-col px-6 pt-1 pb-6">
                  <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
                    {searching && <p className="py-4 text-center text-sm text-[#514d67]">Searching pantry...</p>}
                    {!searching &&
                      searchResults.map((p) => (
                        <Link
                          key={p.id}
                          onClick={() => setModal(null)}
                          href={`/product/${p.slug}`}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-white p-3 transition hover:border-cobalt hover:bg-honey/35"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl p-1"
                              style={{ backgroundColor: p.card_bg_color || '#ffe8a6' }}
                            >
                              <Photo
                                src={p.images[0]?.image_url || '/images/jar.webp'}
                                alt={p.name}
                                className="size-full object-contain"
                              />
                            </div>
                            <div>
                              <p className="font-extrabold">{p.name}</p>
                              <p className="text-xs text-[#514d67]">
                                {p.short_size_label || p.category_name}
                              </p>
                            </div>
                          </div>
                          <span className="font-extrabold text-cobalt">{rupees(p.price)}</span>
                        </Link>
                      ))}
                    {!searching && !searchResults.length && (
                      <p className="py-6 text-center text-sm text-[#514d67]">
                        {search.trim()
                          ? `No products found matching “${search}”.`
                          : 'No products available yet.'}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
