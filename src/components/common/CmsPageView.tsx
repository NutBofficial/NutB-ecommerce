import { display, eyebrow, wrap } from '@/lib/ui/styles'
import { SparkSvg } from '@/components/common/FigmaArtwork'
import { getPageBySlug } from '@/repositories/settings.repository'

export async function CmsPageView({
  slug,
  fallbackTitle,
  fallbackBody,
}: {
  slug: string
  fallbackTitle: string
  fallbackBody: string
}) {
  const page = await getPageBySlug(slug).catch(() => null)
  const title = page?.title || fallbackTitle
  const content = page?.content || fallbackBody

  return (
    <section className={`${wrap} min-h-[65vh] pt-23 pb-20`}>
      <p className={`${eyebrow} text-honey`}>
         NUTB Information
      </p>
      <h1 className={`${display} mt-2 mb-7 text-6xl sm:text-8xl`}>{title}.</h1>
      <div className="max-w-3xl rounded-2xl bg-white p-6 text-base leading-relaxed text-ink sm:p-8">
        {content.split('\n').map((para, idx) => (
          <p key={idx} className="mb-3 last:mb-0">
            {para}
          </p>
        ))}
      </div>
    </section>
  )
}
