'use client'

import { useState, type FormEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { blueButton, display, eyebrow, SparkSvg, wrap } from '@/components/common/FigmaArtwork'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })
    const data = await res.json()
    setMessage(data.message || 'Check your email for reset instructions.')
    setLoading(false)
  }

  return (
    <section className={`${wrap} min-h-[65vh] pt-23 pb-20`}>
      <p className={`${eyebrow} text-honey`}>
         Password recovery
      </p>
      <h1 className={`${display} mt-2 mb-7 text-6xl sm:text-8xl`}>Forgot password.</h1>

      <form
        onSubmit={onSubmit}
        className="max-w-md space-y-4 rounded-2xl bg-white p-6 text-ink sm:p-8"
      >
        {message && (
          <div className="rounded-lg bg-emerald-50 p-3 text-sm font-bold text-emerald-900">
            {message}
          </div>
        )}
        <label className="block text-sm font-bold">
          Registered Email
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 block min-h-12 w-full rounded-lg border border-ink/30 px-3 font-normal"
          />
        </label>
        <button disabled={loading} className={`${blueButton} w-full`} type="submit">
          {loading ? 'Sending...' : 'Send reset link'} <ArrowRight size={18} />
        </button>
      </form>
    </section>
  )
}
