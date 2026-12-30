import Link from 'next/link'
import { DatabaseStateBanner } from '@/components/common/DatabaseStateBanner'
import {
  display,
  eyebrow,
  goldButton,
  outlineButton,
  reveal,
  wrap,
} from '@/lib/ui/styles'
import {
  GiftSection,
  HeroAndTicker,
  HomeShowcaseBlue,
  HoneyStory,
  HowItsMade,
  QuickFaq,
  ServingIdeas,
  TestimonialsSection,
  type FounderInfo,
  type GiftInfo,
  type HeroInfo,
  type ProcessInfo,
  type ServingInfo,
  type ShowcaseInfo,
} from '@/components/home/HomeSections'
import { ProductShowcaseGrid } from '@/components/products/ProductShowcaseGrid'
import {
  getCachedHomeProducts,
  getCachedHomeTestimonials,
  getCachedPublicSettings,
  getCachedServingVideos,
} from '@/lib/cache/store-cache'
import type { ServingVideoDTO, TestimonialDTO } from '@/lib/db/cms-repo'
import type { ProductDTO } from '@/types/store'

export const revalidate = 60

export default async function HomePage() {
  let products: ProductDTO[] = []
  let videos: ServingVideoDTO[] = []
  let testimonials: TestimonialDTO[] = []
  let hero: HeroInfo | undefined
  let founder: FounderInfo | undefined
  let showcase: ShowcaseInfo | undefined
  let process: ProcessInfo | undefined
  let giftInfo: GiftInfo | undefined
  let servingInfo: ServingInfo | undefined
  let faqInfo: { eyebrow?: string; heading?: string; imageUrl?: string } = {}
  let dbError: string | null = null

  try {
    const [loadedProducts, settings, loadedVideos, loadedTestimonials] = await Promise.all([
      getCachedHomeProducts(),
      getCachedPublicSettings(),
      getCachedServingVideos().catch(() => []),
      getCachedHomeTestimonials().catch(() => []),
    ])
    products = loadedProducts
    videos = loadedVideos
    testimonials = loadedTestimonials

    hero = {
      heading1: settings.hero_heading_1,
      heading2: settings.hero_heading_2,
      description: settings.hero_description,
      ctaLabel: settings.hero_cta_label,
      ctaUrl: settings.hero_cta_url,
      desktopImage: settings.hero_image_desktop,
      mobileImage: settings.hero_image_mobile,
      bgImage: settings.hero_bg_image_url,
    }
    founder = {
      eyebrow: settings.founder_eyebrow,
      heading: settings.founder_heading,
      name: settings.founder_name,
      role: settings.founder_role,
      bio: settings.founder_bio,
      bioMl: settings.founder_bio_ml,
      imageUrl: settings.founder_image_url,
    }
    showcase = {
      eyebrow: settings.home_showcase_eyebrow,
      heading: settings.home_showcase_heading,
      items: [
        {
          tab: settings.home_showcase_1_tab || '',
          title: settings.home_showcase_1_title || '',
          description: settings.home_showcase_1_desc || '',
          imageUrl: settings.home_showcase_1_image || '',
        },
        {
          tab: settings.home_showcase_2_tab || '',
          title: settings.home_showcase_2_title || '',
          description: settings.home_showcase_2_desc || '',
          imageUrl: settings.home_showcase_2_image || '',
        },
        {
          tab: settings.home_showcase_3_tab || '',
          title: settings.home_showcase_3_title || '',
          description: settings.home_showcase_3_desc || '',
          imageUrl: settings.home_showcase_3_image || '',
        },
      ],
    }
    process = {
      eyebrow: settings.process_eyebrow,
      heading: settings.process_heading,
      subtitle: settings.process_subtitle,
      steps: [
        {
          src: settings.process_step_1_image || '',
          alt: settings.process_step_1_title || 'Step 1',
          title: settings.process_step_1_title || '',
          description: settings.process_step_1_desc || '',
        },
        {
          src: settings.process_step_2_image || '',
          alt: settings.process_step_2_title || 'Step 2',
          title: settings.process_step_2_title || '',
          description: settings.process_step_2_desc || '',
        },
        {
          src: settings.process_step_3_image || '',
          alt: settings.process_step_3_title || 'Step 3',
          title: settings.process_step_3_title || '',
          description: settings.process_step_3_desc || '',
        },
      ],
    }
    giftInfo = {
      eyebrow: settings.gift_eyebrow,
      heading: settings.gift_heading,
      description: settings.gift_description,
      imageUrl: settings.gift_image_url,
    }
    servingInfo = {
      eyebrow: settings.serving_eyebrow,
      heading: settings.serving_heading,
      subtitle: settings.serving_subtitle,
    }
    faqInfo = {
      eyebrow: settings.faq_eyebrow,
      heading: settings.faq_heading,
      imageUrl: settings.faq_image_url,
    }
  } catch (err) {
    dbError =
      err instanceof Error
        ? err.message
        : 'Unable to connect to TiDB database. Please check .env.local.'
  }

  const giftProduct = products.find((p) => p.slug.includes('gift'))

  return (
    <>
      <HeroAndTicker hero={hero} />

      <section className="bg-cream text-ink">
        <div className={`${wrap} ${reveal} py-16 md:py-22`}>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className={`${eyebrow} mb-3 text-cobalt`}>
                The NUTB pantry
              </p>
              <h2 className={`${display} text-[clamp(2rem,4.5vw,4rem)] leading-[.94] tracking-[-.045em]`}>
                Meet the crunch.
              </h2>
            </div>
            <div className="hidden sm:block">
              <Link href="/shop" className={outlineButton}>
                Shop all
              </Link>
            </div>
          </div>

          {dbError ? (
            <DatabaseStateBanner
              isError
              title="TiDB Database Connection Required"
              message={dbError}
            />
          ) : products.length === 0 ? (
            <DatabaseStateBanner
              title="No products in TiDB yet"
              message="Run `npm run db:migrate` and `npm run db:seed`, or add products from the Admin Dashboard."
            />
          ) : (
            <>
              <ProductShowcaseGrid products={products} />
              <div className="mt-6 flex justify-center sm:hidden">
                <Link href="/shop" className={`${goldButton} w-full max-w-xs`}>
                  Shop all
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      <HoneyStory founder={founder} variant="cream" />
      <HomeShowcaseBlue showcase={showcase} />
      <HowItsMade process={process} />
      <ServingIdeas videos={videos} servingInfo={servingInfo} />
      <GiftSection giftProduct={giftProduct} giftInfo={giftInfo} />
      <TestimonialsSection testimonials={testimonials} hasTopDrip />
      <QuickFaq
        eyebrowText={faqInfo.eyebrow}
        headingText={faqInfo.heading}
        imageUrl={faqInfo.imageUrl}
      />
    </>
  )
}
