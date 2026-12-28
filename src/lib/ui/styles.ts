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
