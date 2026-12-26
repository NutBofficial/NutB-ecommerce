'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, Plus, Trash2 } from 'lucide-react'
import {
  blueButton,
  display,
  eyebrow,
  iconButton,
  Photo,
  rupees,
  SparkSvg,
  wrap,
} from '@/components/common/FigmaArtwork'
import { useStore } from '@/components/common/StoreProvider'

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

export default function WishlistPage() {
  const { addItem, toggleWishlist } = useStore()
  const [items, setItems] = useState<WishlistProduct[]>([])
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    try {
      const res = await fetch('/api/wishlist')
      if (res.ok) {
        const data = (await res.json()) as { items: WishlistProduct[] }
        setItems(data.items || [])
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <section className={`${wrap} min-h-[70vh] pt-23 pb-20`}>
      <p className={`${eyebrow} text-honey`}>
        Saved favorites
      </p>
      <h1 className={`${display} mt-2 mb-8 text-6xl sm:text-8xl`}>Wishlist.</h1>

      {loading ? (
        <p className="text-white/80">Loading your wishlist...</p>
      ) : items.length === 0 ? (
        <div className="max-w-lg rounded-2xl bg-white p-8 text-ink">
          <p className="mb-4">You haven’t saved any jars yet.</p>
          <Link href="/shop" className={blueButton}>
            Explore the pantry <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 text-ink sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <div key={p.id} className="rounded-2xl bg-white p-4 shadow-md">
              <Link href={`/product/${p.slug}`} className="block">
                <div
                  className="grid aspect-[1.3] place-items-center rounded-xl"
                  style={{ backgroundColor: p.card_bg_color || '#ffe8a6' }}
                >
                  <Photo src={p.image_url} alt={p.name} className="h-[72%] w-auto object-contain" />
                </div>
              </Link>
              <div className="mt-4 flex items-end justify-between gap-2">
                <div>
                  <Link href={`/product/${p.slug}`} className="text-lg font-extrabold hover:underline">
                    {p.name}
                  </Link>
                  <p className="text-sm text-[#514d67]">{p.short_size_label}</p>
                  <p className="mt-1 font-extrabold">{rupees(Number(p.price))}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={async () => {
                      await toggleWishlist(p.id, p.name)
                      setItems((prev) => prev.filter((item) => item.id !== p.id))
                    }}
                    aria-label="Remove from wishlist"
                    className={`${iconButton} text-[#514d67] hover:text-red-600`}
                  >
                    <Trash2 size={18} />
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
                        compareAtPrice: p.compare_at_price ? Number(p.compare_at_price) : null,
                        cardBgColor: p.card_bg_color,
                        imageUrl: p.image_url,
                      })
                    }
                    aria-label={`Add ${p.name} to bag`}
                    className={`${iconButton} bg-honey`}
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
