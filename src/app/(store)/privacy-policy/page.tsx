import type { Metadata } from 'next'
import { CmsPageView } from '@/components/common/CmsPageView'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Privacy Policy', alternates: { canonical: '/privacy-policy' } }

export default function PrivacyPolicyPage() {
  return (
    <CmsPageView
      slug="privacy-policy"
      fallbackTitle="Privacy Policy"
      fallbackBody="We respect your privacy and protect your personal information used to fulfill your NUTB orders."
    />
  )
}
