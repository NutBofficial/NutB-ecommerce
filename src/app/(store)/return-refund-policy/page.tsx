import type { Metadata } from 'next'
import { CmsPageView } from '@/components/common/CmsPageView'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Return & Refund Policy', alternates: { canonical: '/return-refund-policy' } }

export default function ReturnRefundPage() {
  return (
    <CmsPageView
      slug="return-refund-policy"
      fallbackTitle="Return & Refund Policy"
      fallbackBody="If your jar arrives damaged or tampered with, contact us within 48 hours of delivery for a replacement or refund."
    />
  )
}
