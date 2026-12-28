'use client'

import { useState, type FormEvent } from 'react'
import { MessageCircle, Send } from 'lucide-react'
import { blueButton } from '@/lib/ui/styles'

export function ContactFormClient({ whatsappNumber }: { whatsappNumber: string }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const emailLine = email.trim() ? `%0AEmail: ${encodeURIComponent(email.trim())}` : ''
    const text = `Hi NUTB!%0AName: ${encodeURIComponent(name)}${emailLine}%0AMessage: ${encodeURIComponent(message)}`
    window.open(`https://wa.me/${whatsappNumber}?text=${text}`, '_blank', 'noopener,noreferrer')
    setSent(true)
    setName('')
    setEmail('')
    setMessage('')
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex h-full flex-col justify-between gap-4 rounded-3xl bg-white p-6 text-ink shadow-xl sm:p-8"
    >
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-extrabold">Send us a message</h2>
          <p className="mt-1 text-xs text-[#514d67]">
            Need help with an order, bulk gifting, or feedback? Drop us a message and connect directly on WhatsApp.
          </p>
        </div>

        {sent && (
          <div className="rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-900">
            Your message has been prepared for WhatsApp!
          </div>
        )}

        <label className="block text-xs font-bold">
          Your Name *
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Asha Kumar"
            className="mt-1 block min-h-11 w-full rounded-xl border border-ink/25 px-3.5 text-base font-normal focus:border-cobalt focus:outline-none"
          />
        </label>

        <label className="block text-xs font-bold">
          Email (optional)
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="asha@example.com"
            className="mt-1 block min-h-11 w-full rounded-xl border border-ink/25 px-3.5 text-base font-normal focus:border-cobalt focus:outline-none"
          />
        </label>

        <label className="block text-xs font-bold">
          Message *
          <textarea
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="How can we help?"
            className="mt-1 block w-full rounded-xl border border-ink/25 p-3.5 text-base font-normal focus:border-cobalt focus:outline-none"
          />
        </label>
      </div>

      <button type="submit" className={`${blueButton} w-full`}>
        <MessageCircle size={18} /> Send via WhatsApp <Send size={15} />
      </button>
    </form>
  )
}
