import type { Metadata } from 'next'
import { CmsPageView } from '@/components/common/CmsPageView'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Shipping Policy', alternates: { canonical: '/shipping-policy' } }

export default function ShippingPolicyPage() {
  return (
    <CmsPageView
      slug="shipping-policy"
      fallbackTitle="Shipping Policy"
      fallbackBody="Orders are dispatched from Kerala within 1-2 business days. Free delivery on orders over ₹699."
    />
  )
}
