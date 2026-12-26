import type { Metadata } from 'next'
import './globals.css'
import { StoreProvider } from '@/components/common/StoreProvider'

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: 'NUTB | Go Nuts. Stay Golden.',
    template: '%s | NUTB',
  },
  description:
    'Premium honey-infused nuts and seeds crafted in Kerala since 2023. Big crunch, real ingredients, and golden honey in every spoonful.',
  openGraph: {
    type: 'website',
    siteName: 'NUTB',
    title: 'NUTB | Go Nuts. Stay Golden.',
    description: 'Premium honey-infused nuts and seeds crafted in Kerala since 2023.',
    images: [{ url: '/images/honey-hero.webp', width: 1200, height: 630, alt: 'NUTB Honey-Infused Nuts & Seeds' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NUTB | Go Nuts. Stay Golden.',
    description: 'Premium honey-infused nuts and seeds crafted in Kerala.',
    images: ['/images/honey-hero.webp'],
  },
  icons: {
    icon: '/favicon.png',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-cobalt font-sans text-white antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  )
}
