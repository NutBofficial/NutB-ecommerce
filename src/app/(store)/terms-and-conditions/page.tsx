import type { Metadata } from 'next'
import { CmsPageView } from '@/components/common/CmsPageView'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Terms & Conditions', alternates: { canonical: '/terms-and-conditions' } }

export default function TermsPage() {
  return (
    <CmsPageView
      slug="terms-and-conditions"
      fallbackTitle="Terms & Conditions"
      fallbackBody="By ordering from NUTB, you agree to our standard terms of service, pricing, and delivery guidelines."
    />
  )
}
