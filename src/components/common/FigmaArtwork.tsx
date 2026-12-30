'use client'

import Image from 'next/image'
import { useState } from 'react'

export const wrap = 'mx-auto w-full max-w-[1440px] px-3.5 sm:px-10 lg:px-16'
export const display = 'font-display font-extrabold uppercase'
export const goldButton =
  'inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-honey px-6 py-3 text-sm font-extrabold text-ink transition hover:-translate-y-0.5 hover:bg-[#ffde55]'
export const blueButton =
  'inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-cobalt px-6 py-3 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-ink'
export const iconButton =
  'inline-grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-black/10'
export const eyebrow = 'inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[.15em]'
export const sectionTitle = `${display} text-[clamp(2.75rem,6.4vw,6rem)] leading-[.94] tracking-[-.045em]`
export const outlineButton =
  'inline-flex min-h-12 items-center justify-center gap-3 rounded-full border border-ink/30 px-6 py-3 text-sm font-extrabold text-ink transition hover:border-cobalt hover:bg-cobalt hover:text-white'
export const reveal = 'motion-safe:section-reveal'
export const stagger = `${reveal} sm:[&:nth-child(2)]:[--reveal-start:10%] sm:[&:nth-child(2)]:[--reveal-end:80%] lg:[&:nth-child(3)]:[--reveal-start:20%] lg:[&:nth-child(3)]:[--reveal-end:90%]`

export function rupees(value: number) {
  return `₹${Number(value).toLocaleString('en-IN')}`
}

export function SparkSvg({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 1c0 7 4 11 11 11-7 0-11 4-11 11 0-7-4-11-11-11 7 0 11-4 11-11Z" />
    </svg>
  )
}

export function Photo({
  src,
  alt,
  className = '',
  lazy = true,
  sizes = '(max-width: 768px) 100vw, 50vw',
}: {
  src: string
  alt: string
  className?: string
  lazy?: boolean
  sizes?: string
}) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`grid min-h-12 place-content-center rounded-xl bg-ink p-3 text-center text-sm font-bold text-white ${className}`}
      >
        NUTB · Image unavailable
      </div>
    )
  }
  const isSvgOrData = src.endsWith('.svg') || src.startsWith('data:')
  return (
    <Image
      src={src}
      alt={alt}
      width={800}
      height={800}
      sizes={sizes}
      className={className}
      onError={() => setFailed(true)}
      draggable={false}
      priority={!lazy}
      unoptimized={isSvgOrData}
    />
  )
}

export function HoneyEdge({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <img
      src="/images/honey-drip-v3.svg"
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`pointer-events-none absolute top-[calc(100%-2px)] left-0 z-10 h-24 w-full object-cover object-bottom select-none sm:h-32 md:h-auto ${mirrored ? '-scale-x-100' : ''}`}
    />
  )
}

export function Honeycomb({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 440 350"
      className={`pointer-events-none absolute ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    >
      {Array.from({ length: 9 }, (_, col) =>
        Array.from({ length: 7 }, (_, row) => (
          <path
            key={`${col}-${row}`}
            d="M-30 0-15-26h30L30 0 15 26h-30Z"
            transform={`translate(${40 + col * 45} ${27 + row * 52 + (col % 2) * 26})`}
          />
        ))
      )}
    </svg>
  )
}

export function BeeMark({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 112"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M80 45C48 15 15 12 12 29c-2 16 34 34 64 29M84 45c31-30 64-33 68-16 3 16-35 34-64 29M73 63C34 51 19 62 25 75c7 13 34 11 48-7m16-5c40-12 55-1 49 12-7 13-34 11-48-7" />
      <path d="M102 73c0 17-12 25-20 34-8-9-20-17-20-34 0-14 9-27 20-27s20 13 20 27ZM70 49a13 13 0 1 1 24 0M75 26c-1-7-5-12-11-15m25 15c1-7 5-12 11-15M64 66h36M63 77h38M68 88h28" />
      <path d="M29 32c9 0 24 4 38 12m67-12c-9 0-24 4-38 12" opacity=".55" />
    </svg>
  )
}

export function ProductArt({
  slug,
  name,
  tag,
  color,
  imageUrl,
  lazy = true,
  sizes = '(max-width: 640px) 45vw, 320px',
}: {
  slug: string
  name: string
  tag: string | null
  color: string
  imageUrl: string
  lazy?: boolean
  sizes?: string
}) {
  const isDuo = slug.includes('duo')
  const isGift = slug.includes('gift') || imageUrl.includes('packaging')

  return (
    <div
      className="relative grid aspect-[1.15] place-items-center overflow-hidden sm:aspect-[1.32] sm:rounded-[1.15rem]"
      style={{ backgroundColor: color || '#ffe8a6' }}
    >
      <div
        aria-hidden="true"
        className="absolute top-[17%] grid h-[65%] w-[57%] place-items-center rounded-full border border-ink/15"
      >
        <div className="h-[83%] w-[83%] rounded-full border border-dashed border-ink/15" />
      </div>
      {isGift ? (
        <Photo
          src={imageUrl}
          alt={name}
          lazy={lazy}
          sizes={sizes}
          className="absolute h-[82%] w-[88%] rounded-xl object-cover shadow-lg transition duration-500 group-hover:scale-105 sm:h-[76%] sm:w-[82%]"
        />
      ) : (
        <div className="relative flex h-full w-full items-center justify-center transition duration-500 group-hover:scale-110">
          <Photo
            src={imageUrl}
            alt={name}
            lazy={lazy}
            sizes={sizes}
            className={`relative z-10 h-[82%] w-auto object-contain drop-shadow-[7px_12px_7px_#24152f45] sm:h-[72%] ${
              isDuo ? '-translate-x-[25%] -rotate-8' : 'rotate-8'
            }`}
          />
          {isDuo && (
            <Photo
              src={imageUrl}
              alt=""
              className="absolute left-[48%] h-[78%] w-auto rotate-12 object-contain drop-shadow-[7px_12px_7px_#24152f45] sm:h-[68%]"
            />
          )}
        </div>
      )}
    </div>
  )
}
