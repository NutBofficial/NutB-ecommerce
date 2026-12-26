import { revalidateTag, unstable_cache } from 'next/cache'
import {
  listActiveServingVideos,
  listAllActiveTestimonials,
  listFeaturedTestimonialsForHome,
} from '@/repositories/cms.repository'
import { listActiveCategories } from '@/repositories/category.repository'
import { listPublishedProducts } from '@/repositories/product.repository'
import { getPublicWebsiteSettings } from '@/repositories/settings.repository'

export const STORE_CACHE_TAG = 'nutb-store'

export function invalidateStoreCache() {
  revalidateTag(STORE_CACHE_TAG)
}

export const getCachedPublicSettings = unstable_cache(
  async () => getPublicWebsiteSettings(),
  ['nutb-public-settings'],
  { revalidate: 60, tags: [STORE_CACHE_TAG] }
)

export const getCachedHomeProducts = unstable_cache(
  async () => {
    const featured = await listPublishedProducts({ featuredOnly: true, limit: 6 })
    if (featured.length > 0) return featured
    return listPublishedProducts({ limit: 6 })
  },
  ['nutb-home-products'],
  { revalidate: 60, tags: [STORE_CACHE_TAG] }
)

export const getCachedAllProducts = unstable_cache(
  async () => listPublishedProducts(),
  ['nutb-all-products'],
  { revalidate: 60, tags: [STORE_CACHE_TAG] }
)

export const getCachedCategories = unstable_cache(
  async () => listActiveCategories(),
  ['nutb-categories'],
  { revalidate: 60, tags: [STORE_CACHE_TAG] }
)

export const getCachedServingVideos = unstable_cache(
  async () => listActiveServingVideos(4),
  ['nutb-serving-videos'],
  { revalidate: 60, tags: [STORE_CACHE_TAG] }
)

export const getCachedHomeTestimonials = unstable_cache(
  async () => listFeaturedTestimonialsForHome(3),
  ['nutb-home-testimonials'],
  { revalidate: 60, tags: [STORE_CACHE_TAG] }
)

export const getCachedAllTestimonials = unstable_cache(
  async () => listAllActiveTestimonials(),
  ['nutb-all-testimonials'],
  { revalidate: 60, tags: [STORE_CACHE_TAG] }
)
