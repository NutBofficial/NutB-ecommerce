'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import { LogOut, MapPin, Package, Plus, Trash2, User } from 'lucide-react'
import {
  blueButton,
  display,
  eyebrow,
  rupees,
  SparkSvg,
  wrap,
} from '@/components/common/FigmaArtwork'
import { useStore } from '@/components/common/StoreProvider'

interface Address {
  id: number
  label: string
  full_name: string
  phone: string
  address_line1: string
  city: string
  state: string
  pincode: string
}

interface OrderItem {
  id: number
  order_reference: string
  order_status: string
  payment_status: string
  payment_method: string
  grand_total: number
  created_at: string
}

export default function MyAccountPage() {
  const router = useRouter()
  const { user, refreshUser, showToast } = useStore()
  const [tab, setTab] = useState<'orders' | 'profile' | 'addresses'>('orders')
  const [orders, setOrders] = useState<OrderItem[]>([])
  const [ordersPage, setOrdersPage] = useState(1)
  const [ordersHasMore, setOrdersHasMore] = useState(false)
  const [addresses, setAddresses] = useState<Address[]>([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    full_name: '',
    phone: '',
    address_line1: '',
    city: '',
    state: 'Kerala',
    pincode: '',
  })

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (!d.user) router.push('/login')
        else {
          setName(d.user.name || '')
          setPhone(d.user.phone || '')
        }
      })
    fetch('/api/account/orders?page=1&limit=20')
      .then((r) => (r.ok ? r.json() : { orders: [], hasMore: false }))
      .then((d) => {
        setOrders(d.orders || [])
        setOrdersHasMore(Boolean(d.hasMore))
      })
    fetch('/api/account/addresses')
      .then((r) => (r.ok ? r.json() : { addresses: [] }))
      .then((d) => setAddresses(d.addresses || []))
  }, [router])

  async function saveProfile(e: FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/account/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone }),
    })
    if (res.ok) {
      await refreshUser()
      showToast('Profile updated')
    }
  }

  async function addAddress(e: FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/account/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newAddr),
    })
    if (res.ok) {
      const listRes = await fetch('/api/account/addresses')
      const d = await listRes.json()
      setAddresses(d.addresses || [])
      setNewAddr({
        label: 'Home',
        full_name: '',
        phone: '',
        address_line1: '',
        city: '',
        state: 'Kerala',
        pincode: '',
      })
      showToast('Address saved')
    }
  }

  async function removeAddress(id: number) {
    await fetch(`/api/account/addresses?id=${id}`, { method: 'DELETE' })
    setAddresses((prev) => prev.filter((a) => a.id !== id))
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    await refreshUser()
    router.push('/')
  }

  return (
    <section className={`${wrap} min-h-[70vh] pt-23 pb-20`}>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={`${eyebrow} text-honey`}>
            Welcome back{user ? `, ${user.name}` : ''}
          </p>
          <h1 className={`${display} mt-2 text-6xl sm:text-8xl`}>My account.</h1>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/45 px-5 text-sm font-extrabold text-white hover:bg-white hover:text-ink"
        >
          <LogOut size={17} /> Sign out
        </button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { id: 'orders' as const, label: 'My Orders', icon: Package },
          { id: 'profile' as const, label: 'My Profile', icon: User },
          { id: 'addresses' as const, label: 'My Addresses', icon: MapPin },
        ].map((t) => {
          const Icon = t.icon
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-extrabold transition ${
                tab === t.id
                  ? 'bg-honey text-ink'
                  : 'border border-white/40 text-white hover:border-honey'
              }`}
            >
              <Icon size={17} /> {t.label}
            </button>
          )
        })}
      </div>

      {tab === 'orders' && (
        <div className="space-y-3 rounded-2xl bg-white p-6 text-ink">
          <h2 className="text-xl font-extrabold">Order history</h2>
          {orders.length === 0 ? (
            <p className="text-sm text-[#514d67]">You haven’t placed any orders yet.</p>
          ) : (
            <div className="divide-y divide-ink/10">
              {orders.map((o) => (
                <div key={o.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div>
                    <Link
                      href={`/my-account/orders/${o.order_reference}`}
                      className="text-base font-extrabold text-cobalt hover:underline"
                    >
                      {o.order_reference}
                    </Link>
                    <p className="text-xs text-[#514d67]">
                      {new Date(o.created_at).toLocaleDateString()} · {o.payment_method.toUpperCase()} · Payment:{' '}
                      {o.payment_status}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="rounded-full bg-cream px-3 py-1 text-xs font-extrabold uppercase">
                      {o.order_status}
                    </span>
                    <strong>{rupees(Number(o.grand_total))}</strong>
                  </div>
                </div>
              ))}
              {(ordersPage > 1 || ordersHasMore) && (
                <div className="flex items-center justify-between pt-4 text-xs font-bold">
                  <button
                    type="button"
                    disabled={ordersPage <= 1}
                    onClick={async () => {
                      const next = Math.max(1, ordersPage - 1)
                      const r = await fetch(`/api/account/orders?page=${next}&limit=20`)
                      const d = await r.json()
                      setOrders(d.orders || [])
                      setOrdersHasMore(Boolean(d.hasMore))
                      setOrdersPage(next)
                    }}
                    className="rounded-full border border-ink/20 px-4 py-2 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span>Page {ordersPage}</span>
                  <button
                    type="button"
                    disabled={!ordersHasMore}
                    onClick={async () => {
                      const next = ordersPage + 1
                      const r = await fetch(`/api/account/orders?page=${next}&limit=20`)
                      const d = await r.json()
                      setOrders(d.orders || [])
                      setOrdersHasMore(Boolean(d.hasMore))
                      setOrdersPage(next)
                    }}
                    className="rounded-full border border-ink/20 px-4 py-2 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={saveProfile} className="max-w-lg space-y-4 rounded-2xl bg-white p-6 text-ink">
          <h2 className="text-xl font-extrabold">Profile details</h2>
          <label className="block text-sm font-bold">
            Full name
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block min-h-12 w-full rounded-lg border border-ink/30 px-3 font-normal"
            />
          </label>
          <label className="block text-sm font-bold">
            Phone
            <input
              required
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 block min-h-12 w-full rounded-lg border border-ink/30 px-3 font-normal"
            />
          </label>
          <button type="submit" className={blueButton}>
            Save changes
          </button>
        </form>
      )}

      {tab === 'addresses' && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3 rounded-2xl bg-white p-6 text-ink">
            <h2 className="text-xl font-extrabold">Saved addresses</h2>
            {addresses.length === 0 ? (
              <p className="text-sm text-[#514d67]">No saved addresses yet.</p>
            ) : (
              addresses.map((a) => (
                <div key={a.id} className="flex items-start justify-between rounded-xl border border-ink/15 p-4">
                  <div className="text-sm">
                    <p className="font-extrabold">
                      {a.label} · {a.full_name}
                    </p>
                    <p>{a.address_line1}</p>
                    <p>
                      {a.city}, {a.state} - {a.pincode}
                    </p>
                    <p className="text-xs text-[#514d67]">{a.phone}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAddress(a.id)}
                    className="p-2 text-[#514d67] hover:text-red-600"
                    aria-label="Delete address"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))
            )}
          </div>

          <form onSubmit={addAddress} className="space-y-3 rounded-2xl bg-white p-6 text-ink">
            <h2 className="text-xl font-extrabold">Add new address</h2>
            <input
              required
              placeholder="Label (Home / Work)"
              value={newAddr.label}
              onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
              className="block min-h-11 w-full rounded-lg border border-ink/30 px-3 text-sm"
            />
            <input
              required
              placeholder="Full name"
              value={newAddr.full_name}
              onChange={(e) => setNewAddr({ ...newAddr, full_name: e.target.value })}
              className="block min-h-11 w-full rounded-lg border border-ink/30 px-3 text-sm"
            />
            <input
              required
              placeholder="Phone"
              value={newAddr.phone}
              onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
              className="block min-h-11 w-full rounded-lg border border-ink/30 px-3 text-sm"
            />
            <input
              required
              placeholder="Address line 1"
              value={newAddr.address_line1}
              onChange={(e) => setNewAddr({ ...newAddr, address_line1: e.target.value })}
              className="block min-h-11 w-full rounded-lg border border-ink/30 px-3 text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                required
                placeholder="City"
                value={newAddr.city}
                onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                className="min-h-11 rounded-lg border border-ink/30 px-3 text-sm"
              />
              <input
                required
                placeholder="State"
                value={newAddr.state}
                onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                className="min-h-11 rounded-lg border border-ink/30 px-3 text-sm"
              />
              <input
                required
                placeholder="Pincode"
                value={newAddr.pincode}
                onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                className="min-h-11 rounded-lg border border-ink/30 px-3 text-sm"
              />
            </div>
            <button type="submit" className={blueButton}>
              <Plus size={17} /> Save address
            </button>
          </form>
        </div>
      )}
    </section>
  )
}
