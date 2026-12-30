import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { SupportWidgetLazy } from '@/components/common/SupportWidgetLazy'
import { getCachedPublicSettings } from '@/lib/cache/store-cache'

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const settings = await getCachedPublicSettings().catch(() => ({} as Record<string, string>))

  return (
    <div className="min-h-screen overflow-clip bg-cobalt text-white">
      <a
        href="#main-content"
        className="sr-only z-50 bg-white p-3 text-ink focus:not-sr-only focus:absolute"
      >
        Skip to content
      </a>
      <SiteHeader announcement={settings.announcement_text} />
      <main id="main-content" tabIndex={-1} className="pt-[69px]">
        {children}
      </main>
      <SiteFooter
        whatsappNumber={settings.whatsapp_business_number}
        businessAddress={settings.business_address}
        siteTagline={settings.site_tagline}
      />
      <SupportWidgetLazy whatsappNumber={settings.whatsapp_business_number} />
    </div>
  )
}
