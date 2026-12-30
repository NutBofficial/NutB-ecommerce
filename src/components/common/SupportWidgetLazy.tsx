'use client'

import dynamic from 'next/dynamic'

export const SupportWidgetLazy = dynamic(
  () => import('./SupportWidget').then((m) => m.SupportWidget),
  { ssr: false }
)

