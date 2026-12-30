'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Droplet,
  Languages,
  Maximize2,
  Play,
  Plus,
  Quote,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import {
  BeeMark,
  blueButton,
  display,
  eyebrow,
  goldButton,
  Honeycomb,
  HoneyEdge,
  Photo,
  reveal,
  rupees,
  sectionTitle,
  SparkSvg,
  stagger,
  wrap,
} from '@/components/common/FigmaArtwork'
import { useStore } from '@/components/common/StoreProvider'
import type { ServingVideoDTO, TestimonialDTO } from '@/lib/db/cms-repo'
import type { ProductDTO } from '@/types/store'

export const nutbFaqs = [
  [
    'What’s in the jar?',
    'Our signature mix brings together whole nuts and seeds in honey. Always check the packaging for the full ingredient and allergen information.',
  ],
  [
    'How should I enjoy it?',
    'Try a spoonful on its own, fold it into yogurt, or drizzle it over warm toast or oatmeal.',
  ],
  [
    'How should I store my jar?',
    'Keep the jar tightly closed and follow the storage and best-before directions on the label. Use a clean, dry spoon.',
  ],
  [
    'How can I place an order?',
    'You can pay online securely via Razorpay (UPI, cards, netbanking) or place an order directly via WhatsApp. Guest checkout is available!',
  ],
]

export interface HeroInfo {
  heading1?: string
  heading2?: string
  description?: string
  ctaLabel?: string
  ctaUrl?: string
  desktopImage?: string
  mobileImage?: string
  bgImage?: string
}

export function HeroAndTicker({
  heroBgImageUrl,
  hero,
}: {
  heroBgImageUrl?: string | null
  hero?: HeroInfo
}) {
  const bgUrl = hero?.bgImage || heroBgImageUrl
  const desktopImg = hero?.desktopImage || ''
  const mobileImg = hero?.mobileImage || desktopImg
  const heading1 = hero?.heading1 || ''
  const heading2 = hero?.heading2 || ''
  const description = hero?.description || ''
  const ctaLabel = hero?.ctaLabel || ''
  const ctaUrl = hero?.ctaUrl || '/shop'

  return (
    <>
      <section className="relative isolate overflow-hidden bg-[#0824a2] text-white">
        {bgUrl && (
          <img
            src={bgUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute inset-0 -z-20 size-full object-cover opacity-35"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_74%_47%,#1648ef_0%,transparent_64%)]"
        />
        <Honeycomb className="-top-12 right-0 w-[36rem] text-white/18 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_75%)] lg:w-[56rem]" />

        <div
          className={`${wrap} relative grid items-center gap-2 pt-14 pb-7 md:min-h-[565px] md:grid-cols-[.94fr_1.06fr] md:gap-0 md:pt-15 md:pb-9`}
        >
          <div className="relative z-10">
            <h1 className={`${display} text-[clamp(2.35rem,6.4vw,5.8rem)] leading-[.9] tracking-[-.05em]`}>
              <span className="block motion-safe:animate-[slide-in-left_.55s_cubic-bezier(.22,1,.36,1)_0.05s_both]">
                {heading1}
              </span>
              <span className="mt-1.5 block text-honey italic motion-safe:animate-[slide-in-left_.55s_cubic-bezier(.22,1,.36,1)_0.18s_both]">
                {heading2}
              </span>
            </h1>
            <p className="mt-5 max-w-[360px] text-sm leading-relaxed text-[#f1f3ff] sm:text-base motion-safe:animate-[slide-in-left_.55s_cubic-bezier(.22,1,.36,1)_0.31s_both]">
              {description}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3 sm:gap-4 motion-safe:animate-[slide-in-left_.55s_cubic-bezier(.22,1,.36,1)_0.44s_both]">
              <Link href={ctaUrl} className={goldButton}>
                {ctaLabel}
              </Link>
              <Link
                href="/story"
                className="inline-flex min-h-12 items-center rounded-full border border-white/55 px-5 text-sm font-extrabold transition hover:bg-white hover:text-cobalt"
              >
                Our story
              </Link>
            </div>
          </div>

          <div className="relative mx-auto aspect-[1.12] w-full max-w-[650px] md:ml-0 md:w-[108%]">
            <div
              aria-hidden="true"
              className="absolute inset-[13%_12%] -rotate-15 rounded-[50%] border border-dashed border-white/30"
            />
            <div aria-hidden="true" className="absolute top-[19%] left-[7%] text-honey">
              <SparkSvg size={37} />
            </div>
            <div aria-hidden="true" className="absolute right-[11%] bottom-[13%] text-honey">
              <SparkSvg size={25} />
            </div>
            {mobileImg && (
              <Photo
                src={mobileImg}
                alt="NUTB honey-infused nuts and seeds jar"
                lazy={false}
                sizes="(max-width: 768px) 384px, 560px"
                className="absolute inset-0 h-full w-full animate-[float_6s_ease-in-out_infinite] object-contain md:hidden"
              />
            )}
            {desktopImg && (
              <Photo
                src={desktopImg}
                alt="NUTB honey-infused nuts and seeds jar"
                lazy={true}
                sizes="(max-width: 768px) 384px, 560px"
                className="absolute inset-0 hidden h-full w-full animate-[float_6s_ease-in-out_infinite] object-contain md:block"
              />
            )}
            <div className="absolute top-[10%] right-[1%] grid size-[5.2rem] place-content-center rounded-full border border-honey bg-honey text-center font-display text-xl leading-[.83] font-extrabold text-ink outline outline-1 outline-offset-4 outline-honey sm:size-[6.2rem] sm:text-2xl lg:top-[14%] lg:right-[6%]">
              <span className="mb-1 text-[12px] leading-none tracking-wider">MADE IN</span>
              KERALA
              <span className="mt-1 text-[12px] leading-none tracking-wider">SINCE ’23</span>
            </div>
          </div>
        </div>
      </section>

      <div className="relative border-y border-ink/15 bg-honey text-white">
        <div
          className="overflow-hidden py-4 sm:py-5"
          aria-label="Real honey, nuts and seeds, crafted in Kerala"
        >
          <div
            aria-hidden="true"
            className="flex w-max animate-[ticker_27s_linear_infinite] motion-reduce:animate-none"
          >
            {[0, 1].map((set) => (
              <div className="flex shrink-0 items-center" key={set}>
                {[
                  'Real honey',
                  'Big crunch energy',
                  'Whole nuts & seeds',
                  'Crafted in Kerala',
                  'Real honey',
                  'Big crunch energy',
                  'Whole nuts & seeds',
                  'Crafted in Kerala',
                ].map((label, i) => (
                  <span
                    key={i}
                    className={`${display} flex shrink-0 items-center gap-8 px-4 text-2xl tracking-[.06em]`}
                  >
                    <span aria-hidden="true" className="size-2 rounded-full bg-current" />
                    {label}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

export interface FounderInfo {
  eyebrow?: string
  heading?: string
  name?: string
  role?: string
  bio?: string
  bioMl?: string
  imageUrl?: string
}

export function HoneyStory({
  standalone = false,
  founder,
  variant = 'blue',
}: {
  standalone?: boolean
  founder?: FounderInfo
  variant?: 'blue' | 'cream'
}) {
  const [storyOpen, setStoryOpen] = useState(false)
  const [storyLang, setStoryLang] = useState<'en' | 'ml'>('en')
  const Heading = standalone ? 'h1' : 'h2'
  const founderEyebrow = founder?.eyebrow || ''
  const founderHeading = founder?.heading || ''
  const founderName = founder?.name || ''
  const founderRole = founder?.role || ''
  const founderBio = founder?.bio || ''
  const founderBioMl = founder?.bioMl || ''
  const founderImage = founder?.imageUrl || ''

  if (!founderHeading && !founderName && !founderBio) return null

  const isCream = variant === 'cream'
  const activeBio = storyLang === 'ml' && founderBioMl ? founderBioMl : founderBio
  const hasLongBio = activeBio.length > 180 || Boolean(founderBioMl)

  return (
    <>
      <section
        aria-labelledby="honey-story-title"
        className={`relative isolate overflow-hidden ${
          isCream ? 'bg-cream text-ink' : 'bg-[#061c8a] text-white'
        }`}
      >
        {!isCream && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_22%_35%,#1c52ff_0%,transparent_55%),radial-gradient(circle_at_85%_80%,#04125a_0%,transparent_60%)]"
          />
        )}
        <Honeycomb
          className={`top-8 -right-12 w-56 sm:-right-20 sm:w-[34rem] ${
            isCream ? 'text-ink/8' : 'text-white/10'
          }`}
        />

        <div className={`${wrap} ${reveal} relative py-12 md:py-24`}>
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left: Layered portrait frame */}
            <div className="relative mx-auto w-full max-w-[400px] lg:col-span-5 lg:max-w-none">
              <div
                aria-hidden="true"
                className="absolute -inset-2.5 -rotate-3 rounded-[2rem] bg-gradient-to-br from-honey via-[#ffcf2d] to-[#d98702] opacity-95 shadow-xl"
              />
              <div className="group relative aspect-[4/4.5] overflow-hidden rounded-[1.75rem] bg-ink shadow-2xl ring-1 ring-white/25">
                {founderImage && (
                  <Photo
                    src={founderImage}
                    alt={founderName}
                    lazy
                    className="size-full object-cover transition duration-700 group-hover:scale-105"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent"
                />
              </div>
            </div>

            {/* Right: Editorial story & quote card */}
            <div className="relative lg:col-span-7">
              <BeeMark
                className={`pointer-events-none absolute -top-6 right-0 hidden w-24 rotate-12 lg:block ${
                  isCream ? 'text-ink/10' : 'text-white/10'
                }`}
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                {founderEyebrow && (
                  <p className={`${eyebrow} ${isCream ? 'text-cobalt' : 'text-honey'}`}>
                    {founderEyebrow}
                  </p>
                )}
                {founderBioMl && (
                  <div
                    className={`inline-flex rounded-full p-0.5 text-xs font-extrabold ${
                      isCream ? 'bg-ink/8 text-ink' : 'bg-white/15 text-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setStoryLang('en')}
                      className={`rounded-full px-3 py-1 transition ${
                        storyLang === 'en'
                          ? isCream
                            ? 'bg-cobalt text-white'
                            : 'bg-honey text-ink'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      onClick={() => setStoryLang('ml')}
                      className={`rounded-full px-3 py-1 transition ${
                        storyLang === 'ml'
                          ? isCream
                            ? 'bg-cobalt text-white'
                            : 'bg-honey text-ink'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                    >
                      മലയാളം
                    </button>
                  </div>
                )}
              </div>

              <Heading
                id="honey-story-title"
                className={`${display} mt-4 text-[clamp(2.2rem,4.5vw,3.8rem)] leading-[.95] tracking-[-.04em] ${
                  isCream ? 'text-ink' : 'text-white'
                }`}
              >
                {founderHeading}
              </Heading>

              <div
                className={`relative mt-6 rounded-2xl p-5 shadow-xl ring-1 backdrop-blur-xl sm:p-6 ${
                  isCream
                    ? 'bg-[#0a238f]/85 text-white ring-white/20'
                    : 'bg-white/8 text-white ring-white/15'
                }`}
              >
                <Quote size={24} className="mb-2 text-honey/75" />
                <p className="line-clamp-4 text-sm leading-relaxed text-[#eef1ff] sm:text-base">
                  {activeBio}
                </p>
                {hasLongBio && (
                  <button
                    type="button"
                    onClick={() => setStoryOpen(true)}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-extrabold text-honey underline-offset-4 hover:underline"
                  >
                    Read more →
                  </button>
                )}

                <div className="mt-5 flex items-center gap-3 border-t border-white/15 pt-4">
                  <span aria-hidden="true" className="h-7 w-1 rounded-full bg-honey" />
                  <div>
                    <p className="text-sm font-extrabold uppercase tracking-wider text-honey">
                      {founderName}
                    </p>
                    {founderRole && (
                      <p className="text-xs font-medium text-white/75">{founderRole}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-7 flex justify-center lg:justify-start">
                <Link
                  href={standalone ? '/shop' : '/story'}
                  className={isCream ? blueButton : goldButton}
                >
                  {standalone ? 'Find your jar' : 'Our story'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {storyOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            onClick={() => setStoryOpen(false)}
            className="fixed inset-0 z-50 grid place-items-center bg-[#04125a]/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 14 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#0a238f]/85 p-6 text-white shadow-2xl ring-1 ring-white/20 backdrop-blur-xl sm:p-8"
            >
              <div className="flex items-center justify-between gap-3">
                <Quote size={28} className="text-honey" />
                <div className="flex items-center gap-2.5">
                  {founderBioMl && (
                    <div className="inline-flex items-center gap-1 rounded-full bg-white/15 p-0.5 text-xs font-extrabold text-white">
                      <button
                        type="button"
                        onClick={() => setStoryLang('en')}
                        className={`rounded-full px-3 py-1 transition ${
                          storyLang === 'en' ? 'bg-honey text-ink' : 'opacity-80 hover:opacity-100'
                        }`}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        onClick={() => setStoryLang('ml')}
                        className={`rounded-full px-3 py-1 transition ${
                          storyLang === 'ml' ? 'bg-honey text-ink' : 'opacity-80 hover:opacity-100'
                        }`}
                      >
                        മലയാളം
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setStoryOpen(false)}
                    aria-label="Close founder story"
                    className="grid size-9 place-items-center rounded-full bg-white/15 text-white transition hover:bg-honey hover:text-ink"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-[#eef1ff] sm:text-base">
                {activeBio}
              </p>

              <div className="mt-6 flex items-center gap-3 border-t border-white/15 pt-4">
                <span aria-hidden="true" className="h-7 w-1 rounded-full bg-honey" />
                <div>
                  <p className="text-sm font-extrabold uppercase tracking-wider text-honey">
                    {founderName}
                  </p>
                  {founderRole && (
                    <p className="text-xs font-medium text-white/75">{founderRole}</p>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export interface ShowcaseInfo {
  eyebrow?: string
  heading?: string
  items?: Array<{ tab: string; title: string; description: string; imageUrl: string }>
}

export function HomeShowcaseBlue({ showcase }: { showcase?: ShowcaseInfo }) {
  const sectionRef = useRef<HTMLElement>(null)
  const [activeIdx, setActiveIdx] = useState(0)
  const [inView, setInView] = useState(false)
  const [paused, setPaused] = useState(false)
  const items =
    showcase?.items?.filter((item) => item.tab || item.title || item.description || item.imageUrl) ??
    []

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.3 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (items.length <= 1 || !inView || paused) return
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % items.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [items.length, inView, paused])

  if (!items.length) return null

  const current = items[activeIdx] ?? items[0]
  const numLabel = `0${activeIdx + 1}`

  return (
    <section
      ref={sectionRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      aria-labelledby="home-showcase-title"
      className="relative isolate overflow-hidden bg-[#0824a2] text-white"
    >
      <Honeycomb className="top-full -right-10 w-56 -translate-y-1/2 text-white/15 sm:-right-24 sm:w-[32rem]" />
      <div className={`${wrap} ${reveal} relative py-10 md:py-20`}>
        <div className="mb-8 flex flex-col items-center gap-4 text-center md:mb-10">
          <div className="w-full">
            {showcase?.eyebrow && (
              <p className={`${eyebrow} mb-2 justify-center text-honey`}>
                {showcase.eyebrow}
              </p>
            )}
            <h2
              id="home-showcase-title"
              className={`${display} text-[clamp(2rem,4.5vw,4rem)] leading-[.94] tracking-[-.045em]`}
            >
              {showcase?.heading || ''}
            </h2>
          </div>

          <div
            className="grid w-full grid-cols-3 gap-1.5 sm:flex sm:w-auto sm:flex-nowrap sm:justify-center sm:gap-2.5"
            role="tablist"
            aria-label="Brand highlights"
          >
            {items.map((item, idx) => {
              const isActive = idx === activeIdx
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveIdx(idx)}
                  className={`inline-flex min-h-9 items-center justify-center rounded-full px-3 py-1 text-[11px] leading-tight font-extrabold whitespace-nowrap transition sm:min-h-10 sm:px-5 sm:text-xs ${
                    isActive
                      ? 'bg-honey text-ink shadow-md'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <span>{item.tab || item.title}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="grid overflow-hidden rounded-3xl bg-cream text-ink shadow-2xl md:grid-cols-12"
        >
          <div className="group relative h-[240px] w-full overflow-hidden sm:h-[300px] md:col-span-6 md:h-[380px]">
            <motion.div
              animate={{ x: `-${activeIdx * 100}%` }}
              transition={{ type: 'spring', stiffness: 240, damping: 30 }}
              className="flex h-full w-full will-change-transform"
            >
              {items.map((item, idx) => (
                <div key={idx} className="relative h-full w-full shrink-0 overflow-hidden">
                  {item.imageUrl && (
                    <Photo
                      src={item.imageUrl}
                      alt={item.title || item.tab}
                      className="size-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}
                </div>
              ))}
            </motion.div>
          </div>

          <div className="relative flex flex-col justify-between overflow-hidden p-6 sm:p-10 md:col-span-6">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={`content-${activeIdx}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-honey px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-ink">
                  {numLabel} · {current.tab || current.title}
                </span>
                <h3
                  className={`${display} mt-4 text-2xl leading-[1.02] text-ink sm:text-3xl lg:text-4xl`}
                >
                  {current.title}
                </h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-[#514d67] sm:text-base">
                  {current.description}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
              <Link href="/story" className={blueButton}>
                Our story
              </Link>

              <div className="flex items-center gap-1.5" aria-hidden="true">
                {items.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === activeIdx ? 'w-7 bg-cobalt' : 'w-2 bg-ink/20 hover:bg-ink/40'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export interface ProcessInfo {
  eyebrow?: string
  heading?: string
  subtitle?: string
  steps?: Array<{ src: string; alt: string; title: string; description: string }>
}

export function HowItsMade({ process }: { process?: ProcessInfo }) {
  const steps = process?.steps?.filter((s) => s.title || s.description || s.src) ?? []

  if (!steps.length) return null

  return (
    <section aria-labelledby="process-title" className="relative isolate z-20 overflow-hidden bg-honey text-ink">
      <Honeycomb className="top-12 -right-10 w-56 text-ink/15 sm:top-16 sm:-right-24 sm:w-[32rem]" />
      <div className={`${wrap} relative py-10 md:py-22`}>
        <div className={`${reveal} mb-8 flex flex-wrap items-end justify-between gap-5`}>
          <div>
            <p className={`${eyebrow} mb-3`}>
              {process?.eyebrow || 'Inside the jar'}
            </p>
            <h2
              id="process-title"
              className={`${display} text-[clamp(2rem,4.5vw,4rem)] leading-[.94] tracking-[-.045em]`}
            >
              {process?.heading || 'How it’s made.'}
            </h2>
          </div>
        </div>

        {/* 1-column vertical grid on mobile, 3-column grid on tablet & desktop */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {steps.map((p, i) => (
            <article
              className={`${stagger} group relative aspect-[1.02] overflow-hidden rounded-2xl bg-ink text-white shadow-md`}
              key={i}
            >
              <Photo
                src={p.src}
                alt={p.alt}
                lazy
                className="size-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent transition duration-500 group-hover:from-black/90 group-hover:via-black/55"
              />
              <span className="absolute top-4 left-4 grid size-10 place-items-center rounded-full bg-honey font-display text-xl font-extrabold text-ink shadow-sm">
                0{i + 1}
              </span>
              <div className="absolute inset-x-0 bottom-0 p-5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-12">
                <h3 className={`${display} text-2xl leading-tight text-white`}>{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/85">{p.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function getEmbedUrl(url: string): string | null {
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,})/)
  if (ytMatch?.[1]) return `https://www.youtube.com/embed/${ytMatch[1]}`
  return null
}

function getVideoPosterUrl(videoUrl: string, thumbnailUrl?: string | null): string | undefined {
  if (thumbnailUrl) return thumbnailUrl
  if (videoUrl.includes('res.cloudinary.com') && videoUrl.includes('/video/upload/')) {
    return videoUrl
      .replace('/video/upload/', '/video/upload/so_0,w_640,q_auto,f_auto/')
      .replace(/\.(mp4|webm|mov)(\?.*)?$/i, '.jpg')
  }
  return undefined
}

function VideoCard({
  video,
  isActive = true,
}: {
  video: ServingVideoDTO
  isActive?: boolean
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const cardRef = useRef<HTMLElement>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const embed = getEmbedUrl(video.video_url)
  const posterUrl = getVideoPosterUrl(video.video_url, video.thumbnail_url)

  useEffect(() => {
    if (!isActive && videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause()
      setPlaying(false)
    }
  }, [isActive])

  useEffect(() => {
    const el = cardRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting && videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause()
          setPlaying(false)
        }
      },
      { threshold: 0.15 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  function togglePlay() {
    const el = videoRef.current
    if (!el) return
    if (el.paused) {
      el.muted = muted
      el.play().then(() => setPlaying(true)).catch(() => undefined)
    } else {
      el.pause()
      setPlaying(false)
    }
  }

  function handleMouseEnter() {
    const el = videoRef.current
    if (!el) return
    el.muted = muted
    el.play()
      .then(() => setPlaying(true))
      .catch(() => {
        // Browser blocked unmuted hover before page interaction; fallback to muted play
        el.muted = true
        setMuted(true)
        el.play().then(() => setPlaying(true)).catch(() => undefined)
      })
  }

  function handleMouseLeave() {
    const el = videoRef.current
    if (!el) return
    el.pause()
    setPlaying(false)
  }

  function toggleMute(e: React.MouseEvent) {
    e.stopPropagation()
    const el = videoRef.current
    const nextMuted = !muted
    setMuted(nextMuted)
    if (el) el.muted = nextMuted
  }

  function enterFullscreen(e: React.MouseEvent) {
    e.stopPropagation()
    const el = videoRef.current
    if (!el) return
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => undefined)
    }
  }

  return (
    <article
      ref={cardRef}
      onMouseEnter={isActive ? handleMouseEnter : undefined}
      onMouseLeave={isActive ? handleMouseLeave : undefined}
      onClick={isActive && !embed ? togglePlay : undefined}
      className="group relative overflow-hidden rounded-3xl bg-cream/60 text-white shadow-xl select-none"
    >
      <div className="relative aspect-[9/16] w-full bg-cream/60">
        {embed ? (
          <iframe
            src={embed}
            title={video.title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="size-full border-0"
          />
        ) : (
          <>
            <video
              ref={videoRef}
              src={video.video_url}
              poster={posterUrl}
              muted={muted}
              loop
              playsInline
              preload="metadata"
              className="size-full cursor-pointer object-cover"
            />

            {/* Top-right Mute & Fullscreen controls */}
            <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute video' : 'Mute video'}
                className="grid size-8 place-items-center rounded-full bg-ink/60 text-white backdrop-blur-md transition hover:bg-ink/85"
              >
                {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
              <button
                type="button"
                onClick={enterFullscreen}
                aria-label="Fullscreen video"
                className="grid size-8 place-items-center rounded-full bg-ink/60 text-white backdrop-blur-md transition hover:bg-ink/85"
              >
                <Maximize2 size={14} />
              </button>
            </div>

            {/* Subtle center play indicator when paused */}
            {!playing && (
              <div className="pointer-events-none absolute inset-0 grid place-items-center bg-black/15 transition">
                <span className="grid size-12 place-items-center rounded-full bg-white/90 text-ink shadow-lg backdrop-blur-sm">
                  <Play size={20} className="ml-0.5 fill-ink" />
                </span>
              </div>
            )}
          </>
        )}

        {/* Bottom gradient title */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 pt-10 pb-4">
          <h3 className="truncate text-sm font-extrabold text-white">{video.title}</h3>
        </div>
      </div>
    </article>
  )
}

export interface ServingInfo {
  eyebrow?: string
  heading?: string
  subtitle?: string
}

export function ServingIdeas({
  videos = [],
  servingInfo,
}: {
  videos?: ServingVideoDTO[]
  servingInfo?: ServingInfo
}) {
  const shownVideos = videos.slice(0, 4)

  return (
    <section aria-labelledby="serving-title" className="relative isolate overflow-hidden bg-white text-ink">
      <div className={`${wrap} ${reveal} relative py-8 md:py-14`}>
        <div className="mb-6 flex flex-col items-center text-center md:mb-8">
          <p className={`${eyebrow} mb-2 justify-center text-cobalt`}>
            <SparkSvg size={16} /> {servingInfo?.eyebrow || 'Serving ideas'}
          </p>
          <h2
            id="serving-title"
            className={`${display} text-[clamp(2rem,4.5vw,4rem)] leading-[.94] tracking-[-.045em]`}
          >
            {servingInfo?.heading || (
              <>
                Beyond the <span className="text-cobalt">jar.</span>
              </>
            )}
          </h2>
          <p className="mt-2.5 max-w-sm text-xs font-bold text-[#514d67] sm:text-sm">
            {servingInfo?.subtitle ||
              'Watch how our community spoons, drizzles, and crunches NUTB every day.'}
          </p>
        </div>

        {shownVideos.length === 0 ? (
          <div className="rounded-2xl border border-ink/12 bg-cream p-8 text-center text-sm font-bold text-[#514d67]">
            No serving videos added yet. Upload up to 4 videos in Admin → Serving Videos.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:justify-center sm:gap-5">
            {shownVideos.map((v) => (
              <div
                key={v.id}
                className="w-full sm:w-[calc(50%-0.75rem)] sm:max-w-[230px] lg:w-[calc(25%-1rem)]"
              >
                <VideoCard video={v} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function TestimonialCard({ item }: { item: TestimonialDTO }) {
  return (
    <article className="flex h-full flex-col justify-between rounded-2xl border border-ink/12 bg-white p-4 text-ink shadow-sm sm:p-5">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <div className="flex gap-0.5 text-honey">
            {Array.from({ length: item.rating }).map((_, idx) => (
              <Star key={idx} size={13} className="fill-honey text-honey" />
            ))}
          </div>
          <Quote size={16} className="text-cobalt/25" />
        </div>
        <p className="text-xs leading-relaxed text-ink sm:text-sm">“{item.quote}”</p>
      </div>
      <div className="mt-3.5 border-t border-ink/10 pt-2.5">
        <p className="text-xs font-extrabold sm:text-sm">{item.author_name}</p>
        {item.author_location && (
          <p className="text-[11px] text-[#514d67]">{item.author_location}</p>
        )}
      </div>
    </article>
  )
}

export function TestimonialsSection({
  testimonials,
  title = 'What our customers say.',
  eyebrowText = 'Customer love',
  dark = false,
  hasTopDrip = false,
}: {
  testimonials: TestimonialDTO[]
  title?: string
  eyebrowText?: string
  dark?: boolean
  hasTopDrip?: boolean
}) {
  if (!testimonials.length) return null

  return (
    <section
      aria-labelledby="testimonials-title"
      className={`overflow-hidden ${dark ? 'bg-[#0824a2] text-white' : 'bg-white text-ink'}`}
    >
      <div
        className={`${wrap} ${reveal} ${
          hasTopDrip ? 'pt-24 pb-6 sm:pt-36 md:pt-48 md:pb-10' : 'pt-10 pb-6 md:pt-18 md:pb-10'
        }`}
      >
        <div className="flex flex-col items-center text-center">
          <p className={`${eyebrow} mb-2 justify-center ${dark ? 'text-honey' : 'text-cobalt'}`}>
            {eyebrowText}
          </p>
          <h2
            id="testimonials-title"
            className={`${display} text-[clamp(2rem,4.5vw,4rem)] leading-[.94] tracking-[-.045em]`}
          >
            {title}
          </h2>
        </div>
      </div>

      <div className={`w-full overflow-hidden ${hasTopDrip ? 'pb-16 md:pb-22' : 'pb-14 md:pb-18'}`}>
        <div className="flex w-max animate-[ticker_30s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:animate-none">
          {[0, 1].map((set) => (
            <div key={set} className="flex shrink-0 items-stretch gap-4 pr-4">
              {testimonials.map((t) => (
                <div key={`${set}-${t.id}`} className="w-[240px] shrink-0 sm:w-[290px] lg:w-[320px]">
                  <TestimonialCard item={t} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export interface GiftInfo {
  eyebrow?: string
  heading?: string
  description?: string
  imageUrl?: string
}

export function GiftSection({
  giftProduct,
  giftInfo,
}: {
  giftProduct?: ProductDTO
  giftInfo?: GiftInfo
}) {
  const { addItem } = useStore()
  const giftPrice = giftProduct?.price
  const giftSlug = giftProduct?.slug

  if (!giftInfo?.heading && !giftInfo?.description && !giftProduct) return null

  return (
    <section aria-labelledby="gift-title" className="relative isolate z-20 bg-honey text-ink">
      <div
        className={`${wrap} ${reveal} relative grid items-center gap-6 py-10 md:grid-cols-[1fr_1fr] md:gap-x-12 md:gap-y-6 md:py-19`}
      >
        <div className="md:col-start-2 md:row-start-1 md:self-end">
          <p className={`${eyebrow} mb-3`}>
            {giftInfo?.eyebrow || ''}
          </p>
          <h2
            id="gift-title"
            className={`${display} text-[clamp(2rem,4.5vw,4rem)] leading-[.94] tracking-[-.045em]`}
          >
            {giftInfo?.heading || ''}
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed sm:mt-4 sm:text-base">
            {giftInfo?.description || ''}
          </p>
        </div>

        {giftInfo?.imageUrl && (
          <div className="group relative overflow-hidden rounded-2xl border-4 border-ink bg-ink md:col-start-1 md:row-span-2 md:row-start-1">
            <Photo
              src={giftInfo.imageUrl}
              alt={giftInfo.heading || 'NUTB Gift Box'}
              lazy
              className="aspect-[1.5] w-full rounded-xl object-cover transition duration-700 group-hover:scale-105"
            />
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-2.5 md:col-start-2 md:row-start-2 md:justify-start md:self-start">
          {giftSlug && (
            <Link href={`/product/${giftSlug}`} className={blueButton}>
              Explore the gift box
            </Link>
          )}
          {giftProduct && giftPrice !== undefined && (
            <button
              className="hidden min-h-12 items-center gap-2 rounded-full border border-ink px-5 text-sm font-extrabold transition hover:bg-ink hover:text-white sm:inline-flex"
              type="button"
              onClick={() =>
                addItem({
                  productId: giftProduct.id,
                  variantId: giftProduct.variants[0]?.id ?? null,
                  slug: giftProduct.slug,
                  name: giftProduct.name,
                  variantName: giftProduct.short_size_label,
                  price: giftProduct.price,
                  compareAtPrice: giftProduct.compare_at_price,
                  cardBgColor: giftProduct.card_bg_color,
                  imageUrl: giftProduct.images[0]?.image_url || giftInfo?.imageUrl || '',
                })
              }
            >
              <Plus size={17} /> Add · {rupees(giftPrice)}
            </button>
          )}
        </div>
      </div>
      <HoneyEdge />
    </section>
  )
}

export function FaqList({ compact = false, dark = false }: { compact?: boolean; dark?: boolean }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0)
  const items = compact ? nutbFaqs.slice(0, 3) : nutbFaqs

  return (
    <div className="space-y-3">
      {items.map(([question, answer], idx) => {
        const isOpen = openIdx === idx
        const isDark = dark || !compact
        return (
          <div
            key={question}
            className={`rounded-xl px-5 transition-colors ${
              isDark ? 'bg-white/10 text-white' : 'bg-white text-ink'
            }`}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 text-left font-extrabold"
            >
              <span>{question}</span>
              <span
                className={`grid size-6 shrink-0 place-items-center transition-transform duration-300 ${
                  isOpen ? 'rotate-45' : ''
                } ${isDark ? 'text-honey' : 'text-cobalt'}`}
              >
                <Plus size={19} />
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className={`pb-5 text-sm leading-relaxed ${isDark ? 'text-[#eef1ff]' : 'text-[#514d67]'}`}>
                    {answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}

export function QuickFaq({
  eyebrowText,
  headingText,
  imageUrl,
}: {
  eyebrowText?: string
  headingText?: string
  imageUrl?: string
}) {
  return (
    <section aria-labelledby="quick-faq-title" className="bg-cream text-ink">
      <div className={`${wrap} ${reveal} pt-12 pb-12 sm:pt-40 md:pt-16 md:pb-20`}>
        <div className="mb-8 text-center md:text-left">
          <p className={`${eyebrow} mb-2 justify-center text-cobalt md:justify-start`}>
            {eyebrowText || ''}
          </p>
          <h2
            id="quick-faq-title"
            className={`${display} text-[clamp(2rem,4.5vw,4rem)] leading-[.94] tracking-[-.045em]`}
          >
            {headingText || ''}
          </h2>
        </div>

        <div className="grid gap-7 md:grid-cols-[.9fr_1.1fr] md:items-center md:gap-12">
          {imageUrl && (
            <div className="order-2 overflow-hidden rounded-2xl shadow-md md:order-1">
              <Photo
                src={imageUrl}
                alt={headingText || 'NUTB honey-infused nuts and seeds'}
                lazy
                className="aspect-[1.55] w-full object-cover"
              />
            </div>
          )}
          <div className="order-1 md:order-2">
            <FaqList compact />
          </div>
        </div>
      </div>
    </section>
  )
}
