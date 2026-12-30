'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  BarChart3,
  Boxes,
  CreditCard,
  FileText,
  FolderTree,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Star,
  Tag,
  Truck,
  Users,
  Video,
  X,
} from 'lucide-react'
import { useAdminAuth } from '@/components/admin/AdminAuthContext'
import { Photo } from '@/components/common/FigmaArtwork'

const navGroups = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
      { label: 'Reports', href: '/admin/reports', icon: BarChart3 },
    ],
  },
  {
    title: 'Catalog & Stock',
    items: [
      { label: 'Products', href: '/admin/products', icon: ShoppingBag },
      { label: 'Categories', href: '/admin/categories', icon: FolderTree },
      { label: 'Inventory', href: '/admin/inventory', icon: Boxes },
    ],
  },
  {
    title: 'Sales & Customers',
    items: [
      { label: 'Orders & WhatsApp', href: '/admin/orders', icon: Package },
      { label: 'Payments', href: '/admin/payments', icon: CreditCard },
      { label: 'Customers', href: '/admin/customers', icon: Users },
      { label: 'Coupons', href: '/admin/coupons', icon: Tag },
      { label: 'Shipping', href: '/admin/shipping', icon: Truck },
    ],
  },
  {
    title: 'Website & Content',
    items: [
      { label: 'Site Sections', href: '/admin/banners', icon: LayoutTemplate },
      { label: 'Serving Videos', href: '/admin/videos', icon: Video },
      { label: 'Testimonials', href: '/admin/testimonials', icon: Star },
      { label: 'Pages', href: '/admin/pages', icon: FileText },
      { label: 'Reviews', href: '/admin/reviews', icon: Star },
    ],
  },
  {
    title: 'System',
    items: [{ label: 'Settings', href: '/admin/settings', icon: Settings }],
  },
]

export function AdminShell({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { admin, loading, clearAdmin } = useAdminAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = navRef.current
    if (!el) return
    const saved = sessionStorage.getItem('nutb_admin_nav_scroll')
    if (saved) {
      el.scrollTop = Number(saved)
    }
  }, [pathname, loading])

  async function logout() {
    await fetch('/api/admin/auth/logout', { method: 'POST' })
    clearAdmin()
    router.push('/admin/login')
  }

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-cream text-ink">
        <p className="text-sm font-extrabold uppercase tracking-wider">Loading admin...</p>
      </div>
    )
  }

  if (!admin) return null

  const sidebarContent = (
    <div className="flex h-full flex-col bg-ink text-white">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/15 px-5">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5">
          <span className="inline-flex items-center">
            <Photo
              src="/images/logo/NUTB-logo1.png"
              alt="NUTB"
              lazy={false}
              sizes="120px"
              className="h-10 w-auto object-contain"
            />
          </span>
          <span className="text-xs font-extrabold uppercase tracking-wider text-honey">Admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      <nav
        ref={navRef}
        onScroll={(e) => {
          sessionStorage.setItem('nutb_admin_nav_scroll', String(e.currentTarget.scrollTop))
        }}
        className="no-scrollbar flex-1 space-y-3.5 overflow-y-auto px-3 py-3"
      >
        {navGroups.map((group) => (
          <div key={group.title}>
            <p className="mb-1 px-3 text-[10px] font-extrabold uppercase tracking-wider text-white/50">
              {group.title}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                const active = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-1.5 text-sm font-bold transition ${
                      active
                        ? 'bg-honey text-ink'
                        : 'text-white/80 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon size={16} />
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/15 p-4 text-xs">
        <p className="truncate font-extrabold">{admin.name}</p>
        <p className="truncate text-white/60">{admin.email}</p>
        <button
          type="button"
          onClick={logout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 py-2 font-bold text-white hover:bg-white/20"
        >
          <LogOut size={15} /> Sign out
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-cream text-ink">
      {/* Fixed desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64">{sidebarContent}</div>
          <div className="flex-1 cursor-pointer bg-black/50" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-ink/12 bg-white px-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 hover:bg-cream lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-ink sm:text-3xl">
              {title}
            </h1>
          </div>
          <Link
            href="/"
            target="_blank"
            className="rounded-full border border-ink/20 px-4 py-1.5 text-xs font-extrabold hover:bg-honey"
          >
            View Storefront ↗
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-5">{children}</main>
      </div>
    </div>
  )
}
