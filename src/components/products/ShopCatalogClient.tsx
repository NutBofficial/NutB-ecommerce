'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { DatabaseStateBanner } from '@/components/common/DatabaseStateBanner'
import {
  eyebrow,
  sectionTitle,
  SparkSvg,
  wrap,
} from '@/components/common/FigmaArtwork'
import { NutbSelect } from '@/components/common/NutbSelect'
import { ProductCard } from '@/components/products/ProductCard'
import type { CategoryDTO, ProductDTO } from '@/types'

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
    <section className="bg-cream text-ink">
      <div className="mx-auto min-h-[70vh] w-full max-w-[1440px] px-2.5 pt-18 pb-20 sm:px-10 sm:pt-23 lg:px-16">
        <div className="mb-5 sm:mb-6">
          <p className={`${eyebrow} mb-2 text-cobalt`}>
             The NUTB pantry
          </p>
          <h1 className={sectionTitle}>{pageTitle}</h1>
        </div>

        {/* Categories in one single row */}
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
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
    </section>
  )
}
