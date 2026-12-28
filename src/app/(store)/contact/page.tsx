import type { Metadata } from 'next'
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { display, eyebrow, reveal, wrap } from '@/lib/ui/styles'
import { SparkSvg } from '@/components/common/FigmaArtwork'
import { getCachedPublicSettings } from '@/lib/cache/store-cache'
import { getPageBySlug } from '@/repositories/settings.repository'
import { ContactFormClient } from '@/components/common/ContactFormClient'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with NUTB in Kochi, Kerala for orders, gifting, or support.',
  alternates: { canonical: '/contact' },
}

export default async function ContactPage() {
  const [settings, page] = await Promise.all([
    getCachedPublicSettings().catch(() => ({} as Record<string, string>)),
    getPageBySlug('contact').catch(() => null),
  ])

  const waNumber = (settings.whatsapp_business_number || '919000000000').replace(/[^\d]/g, '')
  const phone = settings.contact_phone || '+91 90000 00000'
  const email = settings.contact_email || 'hello@nutb.in'
  const address = settings.business_address || 'Kochi, Kerala, India'
  const locationMapUrl = settings.location_map_url?.trim() || ''
  const intro =
    page?.content ||
    'Have a question about your NUTB order, wholesale gifting, or ingredients? Reach out to our team in Kochi, Kerala.'

  return (
    <section className="bg-[#0824a2] text-white">
      <div className={`${wrap} ${reveal} grid min-h-[75vh] gap-8 pt-16 pb-20 md:grid-cols-[1fr_1.05fr] md:items-stretch md:gap-12 md:pt-22`}>
        <div className="flex flex-col justify-between">
          <div>
            <p className={`${eyebrow} mb-2 text-honey`}>
              <SparkSvg size={16} /> Get in touch
            </p>
            <h1 className={`${display} text-[clamp(2rem,4.5vw,4rem)] leading-[.94] tracking-[-.045em]`}>
              Contact us.
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#eef1ff]">{intro}</p>
          </div>

          <div className="mt-6 space-y-3">
            <a
              href={`https://wa.me/${waNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 rounded-2xl bg-white/10 p-3.5 transition hover:bg-white/15"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-500 text-white">
                <MessageCircle size={18} />
              </span>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-honey">
                  WhatsApp Orders & Chat
                </p>
                <p className="text-sm font-extrabold">+{waNumber}</p>
              </div>
            </a>

            <div className="flex items-center gap-3.5 rounded-2xl bg-white/10 p-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-honey text-ink">
                <Phone size={18} />
              </span>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-honey">
                  Contact Phone
                </p>
                <p className="text-sm font-extrabold">{phone}</p>
              </div>
            </div>

            <a
              href={`mailto:${email}`}
              className="flex items-center gap-3.5 rounded-2xl bg-white/10 p-3.5 transition hover:bg-white/15"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-honey text-ink">
                <Mail size={18} />
              </span>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-honey">
                  Email
                </p>
                <p className="text-sm font-extrabold">{email}</p>
              </div>
            </a>

            {locationMapUrl ? (
              <a
                href={locationMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3.5 rounded-2xl bg-white/10 p-3.5 transition hover:bg-white/15"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-honey text-ink">
                  <MapPin size={18} />
                </span>
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-honey">
                    Location · Open Map ↗
                  </p>
                  <p className="text-sm font-extrabold">{address}</p>
                </div>
              </a>
            ) : (
              <div className="flex items-center gap-3.5 rounded-2xl bg-white/10 p-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-honey text-ink">
                  <MapPin size={18} />
                </span>
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-honey">
                    Location
                  </p>
                  <p className="text-sm font-extrabold">{address}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <ContactFormClient whatsappNumber={waNumber} />
      </div>
    </section>
  )
}
