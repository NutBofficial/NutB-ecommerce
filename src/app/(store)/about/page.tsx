import type { Metadata } from 'next'
import { CmsPageView } from '@/components/common/CmsPageView'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'About Us', alternates: { canonical: '/about' } }

export default function AboutPage() {
  return (
    <CmsPageView
      slug="about"
      fallbackTitle="About NUTB"
      fallbackBody="NUTB started in Kerala in 2023 with a simple idea: whole nuts and seeds taste even better with golden honey."
    />
  )
}
