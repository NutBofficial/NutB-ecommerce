'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Droplet,
  Maximize2,
  Pause,
  Play,
  Plus,
  Quote,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react'
import {
  BeeMark,
  blueButton,
  display,
  eyebrow,
  goldButton,
  Honeycomb,
  HoneyEdge,
  outlineButton,
  Photo,
  reveal,
  rupees,
  sectionTitle,
  SparkSvg,
  stagger,
  wrap,
} from '@/components/common/FigmaArtwork'
import { useStore } from '@/components/common/StoreProvider'
import type { ServingVideoDTO, TestimonialDTO } from '@/repositories/cms.repository'
import type { ProductDTO } from '@/types'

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
  const [motionPaused, setMotionPaused] = useState(false)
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
          <div className="relative z-10 animate-[rise_.65s_ease-out_both]">
            <h1 className={`${display} text-[clamp(2.7rem,7.65vw,7.1rem)] leading-[.9] tracking-[-.05em]`}>
              <span className="block">{heading1}</span>
              <span className="mt-1.5 block text-honey italic">{heading2}</span>
            </h1>
            <p className="mt-6 max-w-[390px] text-base leading-relaxed text-[#f1f3ff] sm:text-lg">
              {description}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3 sm:gap-4">
              <Link href={ctaUrl} className={goldButton}>
                {ctaLabel} <ArrowRight size={19} />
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
                className={`absolute inset-0 h-full w-full animate-[float_6s_ease-in-out_infinite] object-contain md:hidden ${motionPaused ? '[animation-play-state:paused]' : ''
                  }`}
              />
            )}
            {desktopImg && (
              <Photo
                src={desktopImg}
                alt="NUTB honey-infused nuts and seeds jar"
                className={`absolute inset-0 hidden h-full w-full animate-[float_6s_ease-in-out_infinite] object-contain md:block ${motionPaused ? '[animation-play-state:paused]' : ''
                  }`}
              />
            )}
            <div className="absolute top-[10%] right-[1%] grid size-[5.2rem] rotate-12 place-content-center rounded-full border border-honey bg-honey text-center font-display text-xl leading-[.83] font-extrabold text-ink outline outline-1 outline-offset-4 outline-honey sm:size-[6.2rem] sm:text-2xl lg:top-[14%] lg:right-[6%]">
              <span className="mb-1 text-[12px] leading-none tracking-wider">MADE IN</span>
              KERALA
              <span className="mt-1 text-[12px] leading-none tracking-wider">SINCE ’23</span>
            </div>
          </div>
        </div>
      </section>

      <div className="relative border-y border-ink/15 bg-honey text-ink">
        <div
          className="overflow-hidden py-3.5 pr-12"
          aria-label="Real honey, nuts and seeds, crafted in Kerala"
        >
          <div
            aria-hidden="true"
            className={`flex w-max animate-[ticker_27s_linear_infinite] motion-reduce:animate-none ${motionPaused ? '[animation-play-state:paused]' : ''
              }`}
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
                    className={`${display} flex shrink-0 items-center gap-8 px-4 text-xl tracking-[.06em]`}
                  >

                    {label}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMotionPaused((p) => !p)}
          aria-label="Pause decorative motion"
          aria-pressed={motionPaused}
          className="absolute inset-y-0 right-0 grid min-w-12 place-items-center border-l border-ink/25 bg-honey shadow-[-6px_0_10px_#ffc928] hover:bg-[#ffde55] motion-reduce:hidden"
        >
          {motionPaused ? <Play size={18} /> : <Pause size={18} />}
        </button>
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
  imageUrl?: string
}

export function HoneyStory({
  standalone = false,
  founder,
}: {
  standalone?: boolean
  founder?: FounderInfo
}) {
  const Heading = standalone ? 'h1' : 'h2'
  const founderEyebrow = founder?.eyebrow || ''
  const founderHeading = founder?.heading || ''
  const founderName = founder?.name || ''
  const founderRole = founder?.role || ''
  const founderBio = founder?.bio || ''
  const founderImage = founder?.imageUrl || ''

  if (!founderHeading && !founderName && !founderBio) return null

  return (
    <section aria-labelledby="honey-story-title" className="relative isolate overflow-hidden bg-[#0824a2] text-white">
      <Honeycomb className="top-full -right-10 w-56 -translate-y-1/2 text-white/15 sm:-right-24 sm:w-[32rem]" />
      <div className={`${wrap} ${reveal} relative pt-20 pb-18 md:pt-26 md:pb-25`}>
        <p className={`${eyebrow} mb-5 text-honey`}>
          {founderEyebrow}
        </p>
        <div className="grid items-center md:grid-cols-12 md:items-start">
          <div className="group relative aspect-[1.25] overflow-hidden rounded-t-2xl ring-1 ring-white/20 md:col-start-1 md:col-end-8 md:row-start-1 md:aspect-[1.35] md:rounded-2xl">
            {founderImage && (
              <Photo
                src={founderImage}
                alt={founderName}
                lazy
                className="size-full object-cover transition duration-700 group-hover:scale-105"
              />
            )}
            <span className="absolute bottom-4 left-4 rounded-full bg-ink px-3.5 py-1.5 text-xs font-extrabold tracking-widest text-white">
              {founderName} · {founderRole}
            </span>
          </div>
          <div className="relative z-10 rounded-b-2xl bg-honey p-6 text-ink shadow-xl sm:p-10 md:col-start-7 md:col-end-13 md:row-start-1 md:mt-16 md:rounded-2xl">
            <BeeMark className="pointer-events-none absolute top-6 right-6 hidden w-18 rotate-17 text-ink/30 lg:block" />
            <Heading id="honey-story-title" className={`${sectionTitle} relative`}>
              {founderHeading}
            </Heading>
            <p className="relative mt-4 text-sm font-extrabold uppercase tracking-wider text-cobalt">
              {founderName}
            </p>
            <p className="relative mt-3 max-w-md leading-relaxed">{founderBio}</p>
            <Link href={standalone ? '/shop' : '/story'} className={`${blueButton} relative mt-6`}>
              {standalone ? 'Find your jar' : 'Our story'} <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export interface ShowcaseInfo {
  eyebrow?: string
  heading?: string
  items?: Array<{ tab: string; title: string; description: string; imageUrl: string }>
}

export function HomeShowcaseBlue({ showcase }: { showcase?: ShowcaseInfo }) {
  const [activeIdx, setActiveIdx] = useState(0)
  const items =
    showcase?.items?.filter((item) => item.tab || item.title || item.description || item.imageUrl) ??
    []

  if (!items.length) return null

  const current = items[activeIdx] ?? items[0]
  const numLabel = `0${activeIdx + 1}`

  return (
    <section
      aria-labelledby="home-showcase-title"
      className="relative isolate overflow-hidden bg-[#0824a2] text-white"
    >
      <Honeycomb className="top-full -right-10 w-56 -translate-y-1/2 text-white/15 sm:-right-24 sm:w-[32rem]" />
      <div className={`${wrap} ${reveal} relative py-12 md:py-14`}>
        <div className="mb-5 flex flex-col items-center gap-3 text-center md:mb-6">
          <div className="w-full">
            {showcase?.eyebrow && (
              <p className={`${eyebrow} mb-2 justify-center text-honey md:mb-3`}>
                {showcase.eyebrow}
              </p>
            )}
            <h2 id="home-showcase-title" className={sectionTitle}>
              {showcase?.heading || ''}
            </h2>
          </div>

          <div
            className="grid w-full grid-cols-3 gap-1.5 sm:flex sm:w-auto sm:flex-nowrap sm:justify-center sm:gap-3"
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
                  className={`inline-flex min-h-9 items-center justify-center gap-1 rounded-full px-1.5 py-1 text-[10px] leading-tight font-extrabold whitespace-nowrap transition sm:min-h-11 sm:gap-2 sm:px-5 sm:text-sm ${
                    isActive
                      ? 'bg-honey text-ink shadow-md'
                      : 'border border-white/30 bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <span
                    className={`grid size-4 shrink-0 place-items-center rounded-full text-[9px] font-black sm:size-6 sm:text-[11px] ${
                      isActive ? 'bg-ink text-honey' : 'bg-white/20 text-white'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <span>{item.tab || item.title}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid items-center md:grid-cols-12 md:items-start">
          <div className="group relative aspect-[1.6] w-full overflow-hidden rounded-t-2xl ring-1 ring-white/20 sm:aspect-[1.55] md:col-start-1 md:col-end-8 md:row-start-1 md:aspect-auto md:h-[360px] md:rounded-2xl">
            {current.imageUrl && (
              <Photo
                src={current.imageUrl}
                alt={current.title || current.tab}
                lazy
                className="size-full object-cover transition duration-500 group-hover:scale-105"
              />
            )}
            <span className="absolute bottom-4 left-4 rounded-full bg-ink px-3.5 py-1.5 text-xs font-extrabold tracking-widest text-white">
              {numLabel} · {current.tab || current.title}
            </span>
          </div>

          <div className="relative z-10 flex min-h-[240px] w-full flex-col justify-between overflow-hidden rounded-b-2xl bg-honey p-6 text-ink shadow-xl sm:min-h-[260px] sm:p-8 md:col-start-7 md:col-end-13 md:row-start-1 md:mt-20 md:min-h-[270px] md:rounded-2xl">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-3 right-5 font-display text-6xl leading-none font-black tracking-tight text-white/55 select-none sm:top-4 sm:right-7 sm:text-8xl"
            >
              {numLabel}
            </span>
            <div>
              <p className="relative text-xs font-extrabold uppercase tracking-wider text-cobalt">
                {current.tab}
              </p>
              <h3
                className={`${display} relative mt-2 max-w-sm pr-14 text-2xl leading-[1.02] sm:text-3xl lg:text-[2.4rem]`}
              >
                {current.title}
              </h3>
              <p className="relative mt-3 max-w-md text-sm leading-relaxed sm:text-base">
                {current.description}
              </p>
            </div>
            <div className="relative mt-6">
              <Link href="/story" className={blueButton}>
                Our story <ArrowRight size={18} />
              </Link>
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
  const [activeSlide, setActiveSlide] = useState(0)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)
  const steps = process?.steps?.filter((s) => s.title || s.description || s.src) ?? []

  if (!steps.length) return null

  function goToSlide(next: number) {
    if (next < 0 || next >= steps.length) return
    setActiveSlide(next)
  }

  function handleTouchStart(e: React.TouchEvent) {
    setTouchStartX(e.touches[0]?.clientX ?? null)
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX === null) return
    const endX = e.changedTouches[0]?.clientX ?? touchStartX
    const diff = touchStartX - endX
    if (diff > 40) goToSlide(activeSlide + 1)
    else if (diff < -40) goToSlide(activeSlide - 1)
    setTouchStartX(null)
  }

  return (
    <section aria-labelledby="process-title" className="relative isolate z-20 overflow-hidden bg-honey text-ink">
      <Honeycomb className="top-0 -right-10 w-56 -translate-y-1/2 text-ink/15 sm:-right-24 sm:w-[32rem]" />
      <div className={`${wrap} relative py-17 md:py-22`}>
        <div className={`${reveal} mb-8 flex flex-wrap items-end justify-between gap-5`}>
          <div>
            <p className={`${eyebrow} mb-3`}>
              {process?.eyebrow || 'Inside the jar'}
            </p>
            <h2 id="process-title" className={sectionTitle}>
              {process?.heading || 'How it’s made.'}
            </h2>
          </div>
          <p className="max-w-[290px] text-sm leading-relaxed font-bold">
            {process?.subtitle || 'Whole nuts, crunchy seeds, and the golden pour that brings them together.'}
          </p>
        </div>

        {/* Mobile single-card horizontal slide carousel (no fade) */}
        <div
          className="relative touch-pan-y sm:hidden"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="overflow-hidden py-1">
            <motion.div
              animate={{ x: `-${activeSlide * 100}%` }}
              transition={{ type: 'spring', stiffness: 280, damping: 32 }}
              className="flex will-change-transform"
            >
              {steps.map((step, idx) => (
                <div key={idx} className="w-full shrink-0 px-0.5">
                  <article className="overflow-hidden rounded-2xl bg-white text-ink shadow-md">
                    <div className="relative aspect-[1.52] overflow-hidden bg-ink">
                      <Photo
                        src={step.src}
                        alt={step.alt}
                        className="size-full object-cover"
                      />
                      <span className="absolute bottom-3 left-3 grid size-11 place-items-center rounded-full bg-honey font-display text-2xl font-extrabold text-ink">
                        0{idx + 1}
                      </span>
                    </div>
                    <div className="px-5 pt-4 pb-6">
                      <h3 className={`${display} text-2xl leading-tight`}>{step.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#514d67]">{step.description}</p>
                    </div>
                  </article>
                </div>
              ))}
            </motion.div>
          </div>

          {activeSlide > 0 && (
            <button
              type="button"
              onClick={() => goToSlide(activeSlide - 1)}
              aria-label="Previous step"
              className="absolute top-1/2 -left-5 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-ink/15 bg-cream text-ink shadow-lg transition hover:bg-white"
            >
              <ArrowLeft size={19} />
            </button>
          )}

          {activeSlide < steps.length - 1 && (
            <button
              type="button"
              onClick={() => goToSlide(activeSlide + 1)}
              aria-label="Next step"
              className="absolute top-1/2 -right-5 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-ink/15 bg-cream text-ink shadow-lg transition hover:bg-white"
            >
              <ArrowRight size={19} />
            </button>
          )}
        </div>

        {/* Desktop & tablet 3-column grid */}
        <div className="hidden gap-4 sm:grid sm:grid-cols-3">
          {steps.map((p, i) => (
            <article className={`${stagger} group overflow-hidden rounded-2xl bg-white text-ink`} key={i}>
              <div className="relative aspect-[1.52] overflow-hidden bg-ink">
                <Photo
                  src={p.src}
                  alt={p.alt}
                  lazy
                  className="size-full object-cover transition duration-700 group-hover:scale-105"
                />
                <span className="absolute bottom-3 left-3 grid size-11 place-items-center rounded-full bg-honey font-display text-2xl font-extrabold text-ink">
                  0{i + 1}
                </span>
              </div>
              <div className="px-5 pt-4 pb-5">
                <h3 className={`${display} text-2xl leading-tight`}>{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#514d67]">{p.description}</p>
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
      className="group relative overflow-hidden rounded-3xl border border-ink/15 bg-ink text-white shadow-xl select-none"
    >
      <div className="relative aspect-[9/16] w-full bg-ink">
        {embed ? (
          <iframe
            src={embed}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="size-full border-0"
          />
        ) : (
          <>
            <video
              ref={videoRef}
              src={video.video_url}
              poster={video.thumbnail_url || undefined}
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
  const [activeVideo, setActiveVideo] = useState(0)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)
  const shownVideos = videos.slice(0, 4)

  function goToVideo(next: number) {
    if (next < 0 || next >= shownVideos.length) return
    setActiveVideo(next)
  }

  return (
    <section aria-labelledby="serving-title" className="relative isolate overflow-hidden bg-white text-ink">
      <div className={`${wrap} ${reveal} relative py-16 md:py-22`}>
        <div className="mb-10 flex flex-col items-center text-center">
          <p className={`${eyebrow} mb-3 justify-center text-cobalt`}>
            <SparkSvg size={16} /> {servingInfo?.eyebrow || 'Serving ideas'}
          </p>
          <h2 id="serving-title" className={sectionTitle}>
            {servingInfo?.heading || (
              <>
                Beyond the <span className="text-cobalt">jar.</span>
              </>
            )}
          </h2>
          <p className="mt-4 max-w-md text-sm font-bold text-[#514d67] sm:text-base">
            {servingInfo?.subtitle ||
              'Watch how our community spoons, drizzles, and crunches NUTB every day.'}
          </p>
        </div>

        {shownVideos.length === 0 ? (
          <div className="rounded-2xl border border-ink/12 bg-cream p-8 text-center text-sm font-bold text-[#514d67]">
            No serving videos added yet. Upload up to 4 videos in Admin → Serving Videos.
          </div>
        ) : (
          <>
            {/* Mobile 3D Coverflow Swipe Carousel */}
            <div
              className="relative overflow-hidden py-4 touch-pan-y sm:hidden"
              style={{ perspective: '1100px' }}
              onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
              onTouchEnd={(e) => {
                if (touchStartX === null) return
                const endX = e.changedTouches[0]?.clientX ?? touchStartX
                const diff = touchStartX - endX
                if (diff > 35) goToVideo(activeVideo + 1)
                else if (diff < -35) goToVideo(activeVideo - 1)
                setTouchStartX(null)
              }}
            >
              <div className="relative mx-auto flex h-[430px] w-full items-center justify-center">
                {shownVideos.map((v, idx) => {
                  const offset = idx - activeVideo
                  const absOffset = Math.abs(offset)
                  const isCenter = offset === 0

                  return (
                    <motion.div
                      key={v.id}
                      onClick={() => {
                        if (!isCenter) goToVideo(idx)
                      }}
                      animate={{
                        x: `${offset * 56}%`,
                        scale: isCenter ? 1 : absOffset === 1 ? 0.84 : 0.7,
                        rotateY: offset === 0 ? 0 : offset > 0 ? -12 : 12,
                        zIndex: 30 - absOffset * 5,
                        opacity: absOffset > 2 ? 0 : 1,
                      }}
                      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                      className="absolute w-[66%] max-w-[260px] will-change-transform"
                      style={{ transformStyle: 'preserve-3d' }}
                    >
                      <VideoCard video={v} isActive={isCenter} />
                    </motion.div>
                  )
                })}
              </div>

              {activeVideo > 0 && (
                <button
                  type="button"
                  onClick={() => goToVideo(activeVideo - 1)}
                  aria-label="Previous video"
                  className="absolute top-1/2 left-1 z-40 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-ink/15 bg-cream/95 text-ink shadow-lg backdrop-blur-sm transition hover:bg-white"
                >
                  <ArrowLeft size={18} />
                </button>
              )}

              {activeVideo < shownVideos.length - 1 && (
                <button
                  type="button"
                  onClick={() => goToVideo(activeVideo + 1)}
                  aria-label="Next video"
                  className="absolute top-1/2 right-1 z-40 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-ink/15 bg-cream/95 text-ink shadow-lg backdrop-blur-sm transition hover:bg-white"
                >
                  <ArrowRight size={18} />
                </button>
              )}
            </div>

            {/* Desktop centered grid (centers 1, 2, 3, or fills 4) */}
            <div className="hidden sm:flex sm:flex-wrap sm:justify-center sm:gap-5">
              {shownVideos.map((v) => (
                <div
                  key={v.id}
                  className="w-[calc(50%-0.75rem)] max-w-[280px] lg:w-[calc(25%-1rem)]"
                >
                  <VideoCard video={v} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  )
}

function TestimonialCard({ item }: { item: TestimonialDTO }) {
  return (
    <article className="flex h-full flex-col justify-between rounded-2xl border border-ink/12 bg-white p-6 text-ink shadow-sm">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex gap-0.5 text-honey">
            {Array.from({ length: item.rating }).map((_, idx) => (
              <Star key={idx} size={16} className="fill-honey text-honey" />
            ))}
          </div>
          <Quote size={20} className="text-cobalt/25" />
        </div>
        <p className="text-sm leading-relaxed text-ink">“{item.quote}”</p>
      </div>
      <div className="mt-5 border-t border-ink/10 pt-3">
        <p className="text-sm font-extrabold">{item.author_name}</p>
        {item.author_location && (
          <p className="text-xs text-[#514d67]">{item.author_location}</p>
        )}
      </div>
    </article>
  )
}

export function TestimonialsSection({
  testimonials,
  title = 'Loved across Kerala.',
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
  const [activeIdx, setActiveIdx] = useState(0)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)

  if (!testimonials.length) return null

  function goTo(next: number) {
    if (next < 0 || next >= testimonials.length) return
    setActiveIdx(next)
  }

  return (
    <section
      aria-labelledby="testimonials-title"
      className={dark ? 'bg-[#0824a2] text-white' : 'bg-white text-ink'}
    >
      <div
        className={`${wrap} ${reveal} ${hasTopDrip ? 'pt-28 pb-16 sm:pt-36 md:pt-48 md:pb-22' : 'py-16 md:py-22'
          }`}
      >
        <div className="mb-8">
          <p className={`${eyebrow} mb-3 ${dark ? 'text-honey' : 'text-cobalt'}`}>
            {eyebrowText}
          </p>
          <h2 id="testimonials-title" className={sectionTitle}>
            {title}
          </h2>
        </div>

        {/* Mobile horizontal swipe carousel */}
        <div
          className="relative touch-pan-y sm:hidden"
          onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            if (touchStartX === null) return
            const endX = e.changedTouches[0]?.clientX ?? touchStartX
            const diff = touchStartX - endX
            if (diff > 40) goTo(activeIdx + 1)
            else if (diff < -40) goTo(activeIdx - 1)
            setTouchStartX(null)
          }}
        >
          <div className="overflow-hidden py-1">
            <motion.div
              animate={{ x: `-${activeIdx * 100}%` }}
              transition={{ type: 'spring', stiffness: 280, damping: 32 }}
              className="flex will-change-transform"
            >
              {testimonials.map((t) => (
                <div key={t.id} className="w-full shrink-0 px-0.5">
                  <TestimonialCard item={t} />
                </div>
              ))}
            </motion.div>
          </div>

          {activeIdx > 0 && (
            <button
              type="button"
              onClick={() => goTo(activeIdx - 1)}
              aria-label="Previous testimonial"
              className="absolute top-1/2 -left-5 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-ink/15 bg-cream text-ink shadow-lg transition hover:bg-white"
            >
              <ArrowLeft size={19} />
            </button>
          )}

          {activeIdx < testimonials.length - 1 && (
            <button
              type="button"
              onClick={() => goTo(activeIdx + 1)}
              aria-label="Next testimonial"
              className="absolute top-1/2 -right-5 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-ink/15 bg-cream text-ink shadow-lg transition hover:bg-white"
            >
              <ArrowRight size={19} />
            </button>
          )}
        </div>

        {/* Desktop 3-column grid */}
        <div className="hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => (
            <TestimonialCard key={t.id} item={t} />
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
            <Box size={18} /> {giftInfo?.eyebrow || ''}
          </p>
          <h2 id="gift-title" className={sectionTitle}>
            {giftInfo?.heading || ''}
          </h2>
          <p className="mt-4 max-w-sm leading-relaxed">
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

        <div className="flex flex-wrap gap-2.5 md:col-start-2 md:row-start-2 md:self-start">
          {giftSlug && (
            <Link href={`/product/${giftSlug}`} className={blueButton}>
              Explore the gift box <ArrowRight size={18} />
            </Link>
          )}
          {giftProduct && giftPrice !== undefined && (
            <button
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-ink px-5 text-sm font-extrabold transition hover:bg-ink hover:text-white"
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

export function FaqList({ compact = false }: { compact?: boolean }) {
  return (
    <div className="space-y-3">
      {(compact ? nutbFaqs.slice(0, 3) : nutbFaqs).map(([question, answer]) => (
        <details
          key={question}
          className={`group rounded-xl border px-5 ${compact ? 'border-ink/15 bg-white text-ink' : 'border-white/25 bg-white/8 text-white'
            }`}
        >
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-extrabold [&::-webkit-details-marker]:hidden">
            {question}
            <span className={`shrink-0 transition group-open:rotate-45 ${compact ? 'text-cobalt' : 'text-honey'}`}>
              <Plus size={19} />
            </span>
          </summary>
          <p className={`pb-5 leading-relaxed ${compact ? 'text-[#514d67]' : 'text-[#eef1ff]'}`}>
            {answer}
          </p>
        </details>
      ))}
    </div>
  )
}

export function QuickFaq({
  eyebrowText,
  headingText,
}: {
  eyebrowText?: string
  headingText?: string
}) {
  return (
    <section aria-labelledby="quick-faq-title" className="bg-cream text-ink">
      <div
        className={`${wrap} ${reveal} grid gap-7 pt-12 pb-8 sm:pt-40 md:grid-cols-[.85fr_1.15fr] md:items-start md:gap-12 md:pt-12`}
      >
        <div>
          <p className={`${eyebrow} mb-3 text-cobalt`}>
            <SparkSvg size={16} /> {eyebrowText || 'The sweet details'}
          </p>
          <h2 id="quick-faq-title" className={sectionTitle}>
            {headingText || 'Good to know.'}
          </h2>
          <Link href="/faq" className={`${outlineButton} mt-6`}>
            View all FAQs <ArrowRight size={18} />
          </Link>
        </div>
        <FaqList compact />
      </div>
    </section>
  )
}
