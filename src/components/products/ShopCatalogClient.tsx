'use client'

import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { DatabaseStateBanner } from '@/components/common/DatabaseStateBanner'
import {
  display,
  eyebrow,
  reveal,
  SparkSvg,
  wrap,
} from '@/components/common/FigmaArtwork'
import { NutbSelect } from '@/components/common/NutbSelect'
import { ProductCard } from '@/components/products/ProductCard'
import type { CategoryDTO, ProductDTO } from '@/types/store'

const priceOptions = [
  { value: '', label: 'Any price' },
  { value: '350', label: 'Under ₹350' },
  { value: '500', label: 'Under ₹500' },
  { value: '700', label: 'Under ₹700' },
]

const sortOptions = [
  { value: 'featured', label: 'Sort: Featured' },
  { value: 'low', label: 'Price: Low to High' },
  { value: 'high', label: 'Price: High to Low' },
]

export function ShopCatalogClient({
  initialProducts,
  categories,
  activeCategorySlug,
  pageTitle = 'Shop the crunch.',
  dbError,
}: {
  initialProducts: ProductDTO[]
  categories: CategoryDTO[]
  activeCategorySlug?: string
  pageTitle?: string
  dbError?: string | null
}) {
  const [sort, setSort] = useState<'featured' | 'low' | 'high'>('featured')
  const [search, setSearch] = useState('')
  const [maxPrice, setMaxPrice] = useState<string>('')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const activeFilterCount =
    (search.trim() ? 1 : 0) + (maxPrice ? 1 : 0) + (sort !== 'featured' ? 1 : 0) + (activeCategorySlug ? 1 : 0)

  const filtered = useMemo(() => {
    return initialProducts
      .filter((p) => {
        if (search.trim()) {
          const hay = `${p.name} ${p.sku} ${p.category_name || ''}`.toLowerCase()
          if (!hay.includes(search.trim().toLowerCase())) return false
        }
        if (maxPrice && Number(maxPrice) > 0 && p.price > Number(maxPrice)) {
          return false
        }
        return true
      })
      .sort((a, b) => {
        if (sort === 'low') return a.price - b.price
        if (sort === 'high') return b.price - a.price
        return 0
      })
  }, [initialProducts, search, maxPrice, sort])

  return (
    <section className="-mt-[69px] bg-cream pt-[69px] text-ink">
      <div className={`mx-auto min-h-[70vh] w-full max-w-[1440px] px-2.5 pt-18 pb-20 sm:px-10 sm:pt-23 lg:px-16 ${reveal}`}>
        <div className="mb-5 sm:mb-6">
          <p className={`${eyebrow} mb-2 text-cobalt`}>
             The NUTB pantry
          </p>
          <h1 className={`${display} text-[clamp(2rem,4.5vw,4rem)] leading-[.94] tracking-[-.045em]`}>
            {pageTitle}
          </h1>
        </div>

        {/* Desktop & tablet inline filters (hidden on mobile) */}
        <div className="mb-4 hidden flex-col gap-3 sm:flex lg:flex-row lg:items-center lg:justify-between">
          <div
            aria-label="Product categories"
            className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:gap-2 sm:pb-0"
          >
            <Link
              href="/shop"
              aria-current={!activeCategorySlug ? 'page' : undefined}
              className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-3.5 text-xs font-extrabold whitespace-nowrap transition sm:min-h-11 sm:px-4 sm:text-sm ${
                !activeCategorySlug
                  ? 'border-cobalt bg-cobalt text-white'
                  : 'border-ink/25 bg-white hover:border-cobalt hover:text-cobalt'
              }`}
            >
              All
            </Link>
            {categories.map((c) => {
              const active = activeCategorySlug === c.slug
              return (
                <Link
                  key={c.id}
                  href={`/shop/${c.slug}`}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-3.5 text-xs font-extrabold whitespace-nowrap transition sm:min-h-11 sm:px-4 sm:text-sm ${
                    active
                      ? 'border-cobalt bg-cobalt text-white'
                      : 'border-ink/25 bg-white hover:border-cobalt hover:text-cobalt'
                  }`}
                >
                  {c.name}
                </Link>
              )
            })}
          </div>

          {/* Search + Price + Sort */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2.5">
            <div className="relative flex-1 sm:w-52 sm:flex-none">
              <Search
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#514d67]"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                aria-label="Filter products"
                className="min-h-11 w-full rounded-full border border-ink/25 bg-white pr-4 pl-9 text-sm font-semibold focus:border-cobalt focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5">
              <NutbSelect
                rounded="full"
                ariaLabel="Max price filter"
                value={maxPrice}
                onChange={setMaxPrice}
                options={priceOptions}
                className="w-full sm:w-36"
              />
              <NutbSelect
                rounded="full"
                ariaLabel="Sort products"
                value={sort}
                onChange={(val) => setSort(val as 'featured' | 'low' | 'high')}
                options={sortOptions}
                className="w-full sm:w-44"
              />
            </div>
          </div>
        </div>

        {dbError ? (
          <DatabaseStateBanner isError title="Database Connection Error" message={dbError} />
        ) : filtered.length === 0 ? (
          <DatabaseStateBanner
            title="No matching products found"
            message="Try adjusting your category, search keyword, or price filter."
          />
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-2 text-ink sm:mt-5 sm:gap-4 lg:grid-cols-3">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>

      {/* Mobile bottom-center round Filter button */}
      <button
        type="button"
        onClick={() => setMobileFiltersOpen(true)}
        aria-label="Open product filters"
        className="fixed bottom-5 left-1/2 z-30 inline-flex min-h-11 -translate-x-1/2 items-center gap-2 rounded-full bg-cobalt px-5 text-xs font-extrabold text-white shadow-2xl transition active:scale-95 sm:hidden"
      >
        <SlidersHorizontal size={15} />
        <span>Filter</span>
        {activeFilterCount > 0 && (
          <span className="grid size-5 place-items-center rounded-full bg-honey text-[10px] font-black text-ink">
            {activeFilterCount}
          </span>
        )}
      </button>

      {/* Mobile full-screen filter overlay */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Filter and sort products"
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col bg-cream text-ink sm:hidden"
          >
            <div className="flex items-center justify-between border-b border-ink/12 bg-honey px-4 py-3.5">
              <h2 className={`${display} text-2xl text-ink`}>Filter & Sort</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="grid size-10 place-items-center rounded-full text-ink transition hover:bg-black/10"
              >
                <X size={21} />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-4">
              {/* Search */}
              <div>
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-cobalt">
                  Search
                </p>
                <div className="relative">
                  <Search
                    size={16}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#514d67]"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products..."
                    aria-label="Filter products"
                    className="min-h-11 w-full rounded-full border border-ink/25 bg-white pr-4 pl-10 text-base font-semibold focus:border-cobalt focus:outline-none"
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-cobalt">
                  Category
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/shop"
                    onClick={() => setMobileFiltersOpen(false)}
                    className={`inline-flex min-h-10 items-center rounded-full border px-4 text-xs font-extrabold transition ${
                      !activeCategorySlug
                        ? 'border-cobalt bg-cobalt text-white'
                        : 'border-ink/25 bg-white text-ink'
                    }`}
                  >
                    All
                  </Link>
                  {categories.map((c) => {
                    const active = activeCategorySlug === c.slug
                    return (
                      <Link
                        key={c.id}
                        href={`/shop/${c.slug}`}
                        onClick={() => setMobileFiltersOpen(false)}
                        className={`inline-flex min-h-10 items-center rounded-full border px-4 text-xs font-extrabold transition ${
                          active
                            ? 'border-cobalt bg-cobalt text-white'
                            : 'border-ink/25 bg-white text-ink'
                        }`}
                      >
                        {c.name}
                      </Link>
                    )
                  })}
                </div>
              </div>

              {/* Price */}
              <div>
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-cobalt">
                  Price
                </p>
                <div className="flex flex-wrap gap-2">
                  {priceOptions.map((opt) => {
                    const active = maxPrice === opt.value
                    return (
                      <button
                        key={opt.value || 'any'}
                        type="button"
                        onClick={() => setMaxPrice(opt.value)}
                        className={`inline-flex min-h-10 items-center rounded-full border px-4 text-xs font-extrabold transition ${
                          active
                            ? 'border-cobalt bg-cobalt text-white'
                            : 'border-ink/25 bg-white text-ink'
                        }`}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Sort */}
              <div>
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-cobalt">
                  Sort by
                </p>
                <div className="flex flex-wrap gap-2">
                  {sortOptions.map((opt) => {
                    const active = sort === opt.value
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSort(opt.value as 'featured' | 'low' | 'high')}
                        className={`inline-flex min-h-10 items-center rounded-full border px-4 text-xs font-extrabold transition ${
                          active
                            ? 'border-cobalt bg-cobalt text-white'
                            : 'border-ink/25 bg-white text-ink'
                        }`}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 border-t border-ink/12 bg-white p-4">
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setMaxPrice('')
                  setSort('featured')
                }}
                className="min-h-11 rounded-full border border-ink/25 px-5 text-xs font-extrabold text-ink transition hover:bg-cream"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="min-h-11 flex-1 rounded-full bg-cobalt px-5 text-xs font-extrabold text-white transition hover:bg-ink"
              >
                Show {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
