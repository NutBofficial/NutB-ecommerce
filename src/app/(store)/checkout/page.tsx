'use client'

import Link from 'next/link'
import Script from 'next/script'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, CreditCard, MessageCircle, ShieldCheck } from 'lucide-react'
import {
  blueButton,
  display,
  eyebrow,
  goldButton,
  rupees,
  SparkSvg,
  wrap,
} from '@/components/common/FigmaArtwork'
import { useStore } from '@/components/common/StoreProvider'
import { NutbSelect } from '@/components/common/NutbSelect'
import { INDIA_STATES, INDIA_STATES_CITIES } from '@/lib/data/india-locations'

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void
      on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void
    }
  }
}

function CheckoutInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { items, count, subtotal, shipping, clearCart, user } = useStore()

  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [addressLine1, setAddressLine1] = useState('')
  const [addressLine2, setAddressLine2] = useState('')
  const [state, setState] = useState<string>('Kerala')
  const [city, setCity] = useState<string>('Kochi')
  const [customCity, setCustomCity] = useState('')
  const [pincode, setPincode] = useState('')
  const [notes, setNotes] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'whatsapp'>(
    searchParams.get('method') === 'whatsapp' ? 'whatsapp' : 'razorpay'
  )
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null)
  const [couponError, setCouponError] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (searchParams.get('method') === 'whatsapp') {
      setPaymentMethod('whatsapp')
    }
  }, [searchParams])

  useEffect(() => {
    if (user) {
      setCustomerName((v) => v || user.name)
      setCustomerEmail((v) => v || user.email)
      setCustomerPhone((v) => v || user.phone || '')
    }
  }, [user])

  const citiesForState = INDIA_STATES_CITIES[state] || []
  const resolvedCity = city === '__other__' ? customCity.trim() : city

  const discount = appliedCoupon?.discount ?? 0
  const effectiveSubtotal = Math.max(0, subtotal - discount)
  const effectiveShipping = effectiveSubtotal >= 699 || effectiveSubtotal === 0 ? 0 : shipping
  const grandTotal = effectiveSubtotal + effectiveShipping

  async function applyCoupon() {
    setCouponError('')
    if (!couponInput.trim()) return
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      })
      const data = (await res.json()) as {
        valid?: boolean
        code?: string
        discountAmount?: number
        error?: string
      }
      if (!res.ok || !data.valid) {
        setCouponError(data.error || 'Invalid coupon')
        setAppliedCoupon(null)
        return
      }
      setAppliedCoupon({ code: data.code!, discount: Number(data.discountAmount || 0) })
    } catch {
      setCouponError('Unable to validate coupon')
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!resolvedCity) {
      setError('Please select or enter your city.')
      return
    }
    setSubmitting(true)

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          addressLine1,
          addressLine2,
          city: resolvedCity,
          state,
          pincode,
          country: 'India',
          couponCode: appliedCoupon?.code || null,
          paymentMethod,
          notes,
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Checkout failed. Please check your details.')
        setSubmitting(false)
        return
      }

      if (data.paymentMethod === 'whatsapp') {
        clearCart()
        if (data.whatsappUrl) {
          window.open(data.whatsappUrl, '_blank', 'noopener,noreferrer')
        }
        router.push(`/order-success/${data.orderReference}?token=${data.trackingToken}&method=whatsapp`)
        return
      }

      if (!window.Razorpay) {
        setError('Razorpay Checkout script failed to load. Please refresh and try again.')
        setSubmitting(false)
        return
      }

      const rzp = new window.Razorpay({
        key: data.razorpayKeyId,
        amount: data.amountPaise,
        currency: data.currency || 'INR',
        name: 'NUTB',
        description: `Order ${data.orderReference}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: { color: '#0b30cd' },
        handler: async (response: {
          razorpay_order_id: string
          razorpay_payment_id: string
          razorpay_signature: string
        }) => {
          const verifyRes = await fetch('/api/payments/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response),
          })
          const verifyData = await verifyRes.json()
          if (verifyRes.ok && verifyData.verified) {
            clearCart()
            router.push(`/order-success/${data.orderReference}?token=${data.trackingToken}`)
          } else {
            router.push(`/order-failure?ref=${data.orderReference}&reason=verification_failed`)
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false)
          },
        },
      })

      rzp.on('payment.failed', (resp) => {
        router.push(
          `/order-failure?ref=${data.orderReference}&reason=${encodeURIComponent(
            resp.error?.description || 'payment_failed'
          )}`
        )
      })

      rzp.open()
    } catch {
      setError('An unexpected error occurred during checkout.')
      setSubmitting(false)
    }
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <section className={`${wrap} min-h-[70vh] overflow-x-hidden pt-20 pb-20 sm:pt-23`}>
        <p className={`${eyebrow} text-honey`}>
        {user ? `Signed in as ${user.name}` : 'Guest & member checkout'}
        </p>
        <h1 className={`${display} mt-2 mb-7 text-5xl sm:text-8xl`}>Checkout.</h1>

        {count === 0 ? (
          <Link className={goldButton} href="/shop">
            Your bag is empty. Shop now <ArrowRight size={18} />
          </Link>
        ) : (
          <div className="grid min-w-0 gap-6 text-ink md:grid-cols-[1.15fr_.85fr]">
            <form
              onSubmit={handleSubmit}
              className="min-w-0 space-y-4 rounded-2xl border border-ink/15 bg-white p-4 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold">Delivery details</h2>
                {!user && (
                  <Link href="/login" className="text-xs font-extrabold text-cobalt underline">
                    Have an account? Sign in
                  </Link>
                )}
              </div>

              {error && (
                <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm font-bold text-red-900">
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block min-w-0 text-sm font-bold">
                  Full name *
                  <input
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Asha Kumar"
                    className="mt-1 block min-h-12 w-full rounded-lg border border-ink/30 px-3 font-normal"
                  />
                </label>
                <label className="block min-w-0 text-sm font-bold">
                  Email *
                  <input
                    required
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="asha@example.com"
                    className="mt-1 block min-h-12 w-full rounded-lg border border-ink/30 px-3 font-normal"
                  />
                </label>
              </div>

              <label className="block min-w-0 text-sm font-bold">
                Phone number (WhatsApp / Delivery updates) *
                <input
                  required
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="mt-1 block min-h-12 w-full rounded-lg border border-ink/30 px-3 font-normal"
                />
              </label>

              <label className="block min-w-0 text-sm font-bold">
                Address line 1 *
                <input
                  required
                  type="text"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="12 Market Road, Ernakulam"
                  className="mt-1 block min-h-12 w-full rounded-lg border border-ink/30 px-3 font-normal"
                />
              </label>

              <label className="block min-w-0 text-sm font-bold">
                Address line 2 (Optional)
                <input
                  type="text"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  placeholder="Apartment, landmark, etc."
                  className="mt-1 block min-h-12 w-full rounded-lg border border-ink/30 px-3 font-normal"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="block min-w-0 text-sm font-bold">
                  <span className="mb-1 block">State *</span>
                  <NutbSelect
                    ariaLabel="State"
                    value={state}
                    onChange={(nextState) => {
                      setState(nextState)
                      const list = INDIA_STATES_CITIES[nextState] || []
                      setCity(list[0] || '__other__')
                    }}
                    options={INDIA_STATES.map((s) => ({ value: s, label: s }))}
                  />
                </div>

                <div className="block min-w-0 text-sm font-bold">
                  <span className="mb-1 block">City *</span>
                  <NutbSelect
                    ariaLabel="City"
                    value={city}
                    onChange={setCity}
                    options={[
                      ...citiesForState.map((ct) => ({ value: ct, label: ct })),
                      { value: '__other__', label: 'Other city / town...' },
                    ]}
                  />
                </div>

                <label className="block min-w-0 text-sm font-bold">
                  Pincode *
                  <input
                    required
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="682001"
                    className="mt-1 block min-h-11 w-full rounded-xl border border-ink/25 px-3 font-normal focus:border-cobalt focus:outline-none"
                  />
                </label>
              </div>

              {city === '__other__' && (
                <label className="block min-w-0 text-sm font-bold">
                  Enter your city / town *
                  <input
                    required
                    type="text"
                    value={customCity}
                    onChange={(e) => setCustomCity(e.target.value)}
                    placeholder="Enter city name"
                    className="mt-1 block min-h-11 w-full rounded-xl border border-ink/25 px-3 font-normal focus:border-cobalt focus:outline-none"
                  />
                </label>
              )}

              <label className="block min-w-0 text-sm font-bold">
                Order notes (Optional)
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Gift note or delivery instructions"
                  className="mt-1 block w-full rounded-lg border border-ink/30 p-3 font-normal"
                />
              </label>

              <div className="pt-2">
                <p className="mb-2 text-sm font-extrabold">Payment method</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('razorpay')}
                    className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition ${
                      paymentMethod === 'razorpay'
                        ? 'border-cobalt bg-[#eef1ff]'
                        : 'border-ink/15 hover:border-ink/35'
                    }`}
                  >
                    <CreditCard className="shrink-0 text-cobalt" size={22} />
                    <div>
                      <p className="text-sm font-extrabold">Pay Online (Razorpay)</p>
                      <p className="text-xs text-[#514d67]">UPI, Cards, Netbanking, Wallets</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('whatsapp')}
                    className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition ${
                      paymentMethod === 'whatsapp'
                        ? 'border-cobalt bg-[#eef1ff]'
                        : 'border-ink/15 hover:border-ink/35'
                    }`}
                  >
                    <MessageCircle className="shrink-0 text-emerald-700" size={22} />
                    <div>
                      <p className="text-sm font-extrabold">Order via WhatsApp</p>
                      <p className="text-xs text-[#514d67]">Confirm order directly on WhatsApp</p>
                    </div>
                  </button>
                </div>
              </div>

              <button disabled={submitting} className={`${blueButton} w-full`} type="submit">
                {submitting
                  ? 'Processing order...'
                  : paymentMethod === 'razorpay'
                    ? `Pay ${rupees(grandTotal)} with Razorpay`
                    : `Place WhatsApp Order · ${rupees(grandTotal)}`}
                <ArrowRight size={18} />
              </button>

              <p className="flex items-center justify-center gap-2 text-xs font-semibold text-[#514d67]">
                <ShieldCheck size={16} className="text-cobalt" />
                Verified server-side pricing & stock validation
              </p>
            </form>

            <aside className="h-fit min-w-0 rounded-2xl bg-[#ffebaa] p-5 sm:p-6">
              <h2 className="mb-4 text-xl font-extrabold">Your order</h2>
              <div className="space-y-2">
                {items.map((i) => (
                  <p
                    key={`${i.productId}-${i.variantId ?? 'default'}`}
                    className="flex justify-between gap-3 text-sm"
                  >
                    <span className="min-w-0 truncate">
                      {i.name} × {i.quantity}
                    </span>
                    <strong className="shrink-0">{rupees(i.price * i.quantity)}</strong>
                  </p>
                ))}
              </div>

              <div className="mt-5 border-t border-ink/15 pt-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon (e.g. GOLDEN10)"
                    className="min-h-10 min-w-0 flex-1 rounded-lg border border-ink/25 bg-white px-3 text-sm uppercase"
                  />
                  <button
                    type="button"
                    onClick={applyCoupon}
                    className="shrink-0 rounded-lg bg-ink px-4 text-xs font-extrabold text-white"
                  >
                    Apply
                  </button>
                </div>
                {couponError && <p className="mt-1 text-xs font-bold text-red-700">{couponError}</p>}
                {appliedCoupon && (
                  <p className="mt-1 text-xs font-bold text-emerald-800">
                    Applied {appliedCoupon.code}: -{rupees(appliedCoupon.discount)}
                  </p>
                )}
              </div>

              <div className="mt-5 space-y-2 border-t border-ink/15 pt-4 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <strong>{rupees(subtotal)}</strong>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-800">
                    <span>Discount</span>
                    <strong>-{rupees(discount)}</strong>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery</span>
                  <strong>{effectiveShipping ? rupees(effectiveShipping) : 'Free'}</strong>
                </div>
                <div className="mt-3 flex justify-between border-t border-ink/15 pt-3 text-lg">
                  <strong>Total</strong>
                  <strong>{rupees(grandTotal)}</strong>
                </div>
              </div>
            </aside>
          </div>
        )}
      </section>
    </>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading checkout...</div>}>
      <CheckoutInner />
    </Suspense>
  )
}
