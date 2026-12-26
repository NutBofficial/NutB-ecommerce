'use client'

import Link from 'next/link'
import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react'
import {
  blueButton,
  display,
  eyebrow,
  goldButton,
  iconButton,
  Photo,
  rupees,
  SparkSvg,
  wrap,
} from '@/components/common/FigmaArtwork'
import { useStore } from '@/components/common/StoreProvider'

export default function CartPage() {
  const { items, count, subtotal, shipping, updateQuantity, removeItem } = useStore()

  return (
    <section className={`${wrap} min-h-[70vh] pt-23 pb-20`}>
      <p className={`${eyebrow} text-honey`}>
      Your NUTB pantry bag
      </p>
      <h1 className={`${display} mt-2 mb-8 text-6xl sm:text-8xl`}>Your bag ({count}).</h1>

      {count === 0 ? (
        <div className="max-w-lg rounded-2xl bg-white p-8 text-ink">
          <p className="mb-5 text-base">Your bag is empty. Let’s find something crunchy.</p>
          <Link href="/shop" className={blueButton}>
            Browse the shop <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 text-ink md:grid-cols-[1.2fr_.8fr]">
          <div className="space-y-3 rounded-2xl bg-white p-5 sm:p-7">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId ?? 'default'}`}
                className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/12 pb-4 last:border-b-0 last:pb-0"
              >
                <div className="flex items-center gap-4">
                  <Photo
                    src={item.imageUrl}
                    alt={item.name}
                    className="size-20 rounded-xl object-contain p-1"
                  />
                  <div>
                    <Link href={`/product/${item.slug}`} className="text-lg font-extrabold hover:underline">
                      {item.name}
                    </Link>
                    {item.variantName && <p className="text-sm text-[#514d67]">{item.variantName}</p>}
                    <p className="mt-1 font-bold">{rupees(item.price)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center rounded-full border border-ink/20">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.variantId, -1)}
                      className={iconButton}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="min-w-7 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.variantId, 1)}
                      className={iconButton}
                      aria-label="Increase quantity"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <strong className="min-w-20 text-right">{rupees(item.price * item.quantity)}</strong>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId, item.variantId)}
                    className="p-2 text-[#514d67] hover:text-red-600"
                    aria-label="Remove item"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit rounded-2xl bg-[#ffebaa] p-6">
            <h2 className="mb-4 text-xl font-extrabold">Order summary</h2>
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
            <Link href="/checkout" className={`${blueButton} mt-5 w-full`}>
              Proceed to checkout <ArrowRight size={18} />
            </Link>
            <Link href="/shop" className={`${goldButton} mt-2.5 w-full border border-ink/15`}>
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </section>
  )
}
