import type { Metadata } from 'next'
import Link from 'next/link'
import {
  display,
  eyebrow,
  goldButton,
  reveal,
  wrap,
} from '@/lib/ui/styles'
import {
  Photo,
  SparkSvg,
} from '@/components/common/FigmaArtwork'
import {
  HoneyStory,
  HowItsMade,
  QuickFaq,
  ServingIdeas,
  TestimonialsSection,
  type FounderInfo,
  type ProcessInfo,
  type ServingInfo,
} from '@/components/home/HomeSections'
import {
  getCachedAllTestimonials,
  getCachedPublicSettings,
  getCachedServingVideos,
} from '@/lib/cache/store-cache'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Our Story',
  description: 'NUTB started in Kerala in 2023 with a simple idea: whole nuts and seeds taste even better with golden honey.',
  alternates: { canonical: '/story' },
}

export default async function StoryPage() {
  const [settings, videos, testimonials] = await Promise.all([
    getCachedPublicSettings().catch(() => ({} as Record<string, string>)),
    getCachedServingVideos().catch(() => []),
    getCachedAllTestimonials().catch(() => []),
  ])

  const founder: FounderInfo = {
    eyebrow: settings.founder_eyebrow,
    heading: settings.founder_heading,
    name: settings.founder_name,
    role: settings.founder_role,
    bio: settings.founder_bio,
    bioMl: settings.founder_bio_ml,
    imageUrl: settings.founder_image_url,
  }

  const process: ProcessInfo = {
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

  const servingInfo: ServingInfo = {
    eyebrow: settings.serving_eyebrow,
    heading: settings.serving_heading,
    subtitle: settings.serving_subtitle,
  }

  return (
    <>
      <HoneyStory standalone founder={founder} />
      <HowItsMade process={process} />
      <ServingIdeas videos={videos} servingInfo={servingInfo} />
      {(settings.mix_heading || settings.mix_image_url) && (
        <section className="bg-[#0824a2]">
          <div className={`${wrap} ${reveal} grid items-center gap-7 py-15 md:grid-cols-2 md:gap-12`}>
            <div className="order-2 md:order-1">
              {settings.mix_eyebrow && (
                <p className={`${eyebrow} mb-3 text-honey`}>
                  {settings.mix_eyebrow}
                </p>
              )}
              <h2 className={`${display} text-[clamp(2rem,4.5vw,4rem)] leading-[.94] tracking-[-.045em]`}>
                {settings.mix_heading}
              </h2>
              {settings.mix_cta_label && (
                <div className="mt-6 flex justify-center md:justify-start">
                  <Link href="/product/honey-infused-nuts-and-seeds" className={goldButton}>
                    {settings.mix_cta_label}
                  </Link>
                </div>
              )}
            </div>
            {settings.mix_image_url && (
              <Photo
                src={settings.mix_image_url}
                alt={settings.mix_heading || 'NUTB original jar'}
                lazy
                className="order-1 h-72 w-full rounded-2xl object-cover object-[50%_58%] md:order-2 md:h-95"
              />
            )}
          </div>
        </section>
      )}
      <TestimonialsSection
        testimonials={testimonials}
        title="All customer stories."
        eyebrowText="Reviews & testimonials"
      />
      <QuickFaq eyebrowText={settings.faq_eyebrow} headingText={settings.faq_heading} />
    </>
  )
}
