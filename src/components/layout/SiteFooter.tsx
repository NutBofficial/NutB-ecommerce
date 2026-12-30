'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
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

function FooterAccordion({
  title,
  links,
}: {
  title: string
  links: Array<{ label: string; href: string }>
}) {
  const [open, setOpen] = useState(false)

  return (
    <div className="border-t border-white/15 sm:border-t-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-12 w-full items-center justify-between py-2 text-left text-xs font-extrabold uppercase tracking-wider text-honey sm:hidden"
      >
        <span>{title}</span>
        <Plus
          size={17}
          className={`shrink-0 transition-transform duration-300 ${open ? 'rotate-45' : ''}`}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-2.5 overflow-hidden pb-4 sm:hidden"
          >
            {links.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block py-0.5 text-sm font-medium text-white/80 transition hover:text-honey"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      <div className="hidden sm:block">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-honey">{title}</h3>
        <ul className="mt-4 space-y-2.5">
          {links.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="text-sm font-medium text-white/80 transition hover:text-honey"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function SiteFooter({
  whatsappNumber,
  businessAddress,
  siteTagline,
}: {
  whatsappNumber?: string
  businessAddress?: string
  siteTagline?: string
}) {
  const pathname = usePathname()
  const isHome = pathname === '/'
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
    <footer className={`bg-black text-white ${isHome ? '' : 'hidden sm:block'}`}>
      <div className={`${wrap} py-10 sm:py-14`}>
        <div className="grid gap-6 sm:grid-cols-2 sm:gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          {/* Brand column */}
          <div className="space-y-4">
            <Link href="/" aria-label="NUTB home" className="inline-flex items-center">
              <Photo
                src="/images/logo/NUTB-logo1.png"
                alt="NUTB"
                className="w-28 object-contain sm:w-[132px]"
              />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-white/75">
              {siteTagline || 'Go nuts. Stay golden.'} · Honey-infused nuts & seeds crafted in Kerala.
            </p>
            <p className="flex items-center gap-2 text-xs font-semibold text-white/70">
              <MapPin size={15} className="shrink-0 text-honey" />
              <span>{businessAddress || 'Kochi, Kerala, India'} · Crafted since 2023</span>
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="NUTB on Instagram"
                className="grid size-9 place-items-center rounded-full bg-white/10 text-white transition hover:bg-honey hover:text-ink"
              >
                <Instagram size={17} />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="NUTB on Facebook"
                className="grid size-9 place-items-center rounded-full bg-white/10 text-white transition hover:bg-honey hover:text-ink"
              >
                <Facebook size={17} />
              </a>
              <a
                href={`https://wa.me/${waNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with NUTB on WhatsApp"
                className="grid size-9 place-items-center rounded-full bg-white/10 text-white transition hover:bg-honey hover:text-ink"
              >
                <MessageCircle size={17} />
              </a>
            </div>
          </div>

          <FooterAccordion title="Quick Links" links={primaryLinks} />
          <FooterAccordion title="Policies" links={policyLinks} />

          {/* Newsletter */}
          <div className="border-t border-white/15 pt-5 sm:border-t-0 sm:pt-0">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-honey">
              Newsletter
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-white/80 sm:mt-4">
              Fresh batch alerts & sweet offers in your inbox.
            </p>
            <form onSubmit={handleSubscribe} className="mt-3 flex flex-col gap-2.5 sm:flex-row lg:flex-col">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                aria-label="Email address for updates"
                className="min-h-11 flex-1 rounded-xl bg-white/10 px-3.5 text-base font-medium text-white placeholder:text-white/50 focus:outline-none sm:text-sm"
              />
              <button
                type="submit"
                className="min-h-11 shrink-0 rounded-xl bg-honey px-5 text-sm font-extrabold text-ink transition hover:bg-white"
              >
                {subscribed ? 'Subscribed!' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom copyright bar */}
      <div className="border-t border-white/15 bg-black text-white">
        <div
          className={`${wrap} flex flex-col items-center justify-between gap-2 py-4 text-xs text-white/65 sm:flex-row`}
        >
          <p>© {new Date().getFullYear()} NUTB. All rights reserved.</p>
          <p>Crafted in Kerala since 2023</p>
        </div>
      </div>
    </footer>
  )
}
