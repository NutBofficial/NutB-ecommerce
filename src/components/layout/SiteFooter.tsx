'use client'

import Link from 'next/link'
import { useState, type FormEvent } from 'react'
import { Facebook, Instagram, MapPin, MessageCircle, Plus } from 'lucide-react'
import { Photo, wrap } from '@/components/common/FigmaArtwork'

const primaryLinks = [
  { label: 'Shop', href: '/shop' },
  { label: 'Our Story', href: '/story' },
  { label: 'FAQs', href: '/faq' },
  { label: 'Track Order', href: '/track-order' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

const policyLinks = [
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms & Conditions', href: '/terms-and-conditions' },
  { label: 'Shipping Policy', href: '/shipping-policy' },
  { label: 'Returns & Refunds', href: '/return-refund-policy' },
]

export function SiteFooter({
  whatsappNumber,
  businessAddress,
  siteTagline,
}: {
  whatsappNumber?: string
  businessAddress?: string
  siteTagline?: string
}) {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const waNumber = (
    whatsappNumber ||
    process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER ||
    '919000000000'
  ).replace(/[^\d]/g, '')

  function handleSubscribe(e: FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail('')
    setTimeout(() => setSubscribed(false), 3500)
  }

  return (
    <footer className="border-t border-ink/10 bg-white text-ink">
      <div className={`${wrap} py-9 sm:py-12`}>
        <div className="grid gap-7 lg:grid-cols-[1.25fr_.75fr] lg:items-start">
          {/* Email subscribe & location: TOP & centered on mobile, RIGHT on desktop */}
          <div className="order-1 space-y-4 text-center lg:order-2 lg:text-left">
            <div className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-3 text-xs font-bold text-white shadow-sm lg:w-auto lg:justify-start">
              <MapPin size={16} className="shrink-0 text-honey" />
              <span>{businessAddress || 'Kochi, Kerala, India'} · Crafted since 2023</span>
            </div>

            <div>
              <p className="text-sm font-extrabold text-ink">
                Fresh batch alerts & sweet offers in your inbox
              </p>
              <form onSubmit={handleSubscribe} className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  aria-label="Email address for updates"
                  className="min-h-11 flex-1 rounded-xl border border-ink/15 bg-cream px-3.5 text-center text-sm font-medium text-ink focus:border-cobalt focus:outline-none sm:text-left"
                />
                <button
                  type="submit"
                  className="min-h-11 shrink-0 rounded-xl bg-cobalt px-6 text-sm font-extrabold text-white transition hover:bg-ink"
                >
                  {subscribed ? 'Subscribed!' : 'Subscribe'}
                </button>
              </form>
            </div>
          </div>

          {/* Brand, slogan, socials, and links: BOTTOM on mobile, LEFT on desktop */}
          <div className="order-2 text-center lg:order-1 lg:text-left">
            <Link
              href="/"
              aria-label="NUTB home"
              className="mx-auto inline-flex min-h-11 items-center lg:mx-0"
            >
              <Photo src="/images/logo/NUTB-logo.png" alt="NUTB" className="w-28 object-contain sm:w-[140px]" />
            </Link>
            <p className="mt-2 text-sm font-bold text-cobalt">
              {siteTagline || 'Go nuts. Stay golden.'} · Honey-infused nuts & seeds crafted in Kerala.
            </p>

            {/* Social icons */}
            <div className="mt-4 flex items-center justify-center gap-2.5 lg:justify-start">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="NUTB on Instagram"
                className="grid size-10 place-items-center rounded-full bg-cream text-ink transition hover:bg-honey"
              >
                <Instagram size={18} />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="NUTB on Facebook"
                className="grid size-10 place-items-center rounded-full bg-cream text-ink transition hover:bg-honey"
              >
                <Facebook size={18} />
              </a>
              <a
                href={`https://wa.me/${waNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with NUTB on WhatsApp"
                className="grid size-10 place-items-center rounded-full bg-cream text-ink transition hover:bg-honey"
              >
                <MessageCircle size={18} />
              </a>
            </div>

            {/* Mobile collapsible + links */}
            <div className="mt-6 border-t border-ink/12 pt-4 lg:hidden">
              <details className="group text-left">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm font-extrabold text-ink [&::-webkit-details-marker]:hidden">
                  <span>Quick Links</span>
                  <span className="text-cobalt transition-transform duration-200 group-open:rotate-45">
                    <Plus size={18} />
                  </span>
                </summary>
                <nav aria-label="Mobile footer navigation" className="grid grid-cols-2 gap-x-4 gap-y-2.5 pb-2 pt-2">
                  {primaryLinks.map((n) => (
                    <Link
                      key={n.href}
                      href={n.href}
                      className="py-1 text-sm font-bold text-ink/85 transition hover:text-cobalt"
                    >
                      {n.label}
                    </Link>
                  ))}
                </nav>
              </details>
            </div>

            {/* Desktop links */}
            <div className="mt-6 hidden border-t border-ink/12 pt-5 lg:block">
              <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2.5">
                {primaryLinks.map((n) => (
                  <Link
                    key={n.href}
                    href={n.href}
                    className="text-sm font-extrabold text-ink transition hover:text-cobalt"
                  >
                    {n.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom dark bar */}
      <div className="bg-ink text-white">
        <div
          className={`${wrap} flex flex-col items-center justify-between gap-2.5 py-4 text-xs text-white/80 sm:flex-row`}
        >
          <div className="no-scrollbar flex w-full flex-nowrap items-center justify-center gap-x-2 overflow-x-auto whitespace-nowrap text-[11px] sm:w-auto sm:justify-start sm:gap-x-3 sm:text-xs">
            {policyLinks.map((p, i) => (
              <span key={p.href} className="inline-flex shrink-0 items-center gap-2 sm:gap-3">
                <Link href={p.href} className="font-semibold hover:text-honey">
                  {p.label}
                </Link>
                {i < policyLinks.length - 1 && <span className="text-honey/70">|</span>}
              </span>
            ))}
          </div>

          <p>© {new Date().getFullYear()} NUTB · All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
