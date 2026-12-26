'use client'

import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Globe, MessageCircle, Send, Sparkles, X } from 'lucide-react'
import { Photo } from '@/components/common/FigmaArtwork'

interface ChatEntry {
  id: string
  role: 'user' | 'assistant'
  content: string
  links?: Array<{ label: string; href: string }>
}

const copy = {
  en: {
    subtitle: 'Always on · Instant help',
    welcome:
      'Hi! I’m NUTB AI. Ask me about our honey-infused nuts & seeds, prices, delivery fees, or tracking your order.',
    placeholder: 'Ask NUTB AI anything...',
    typing: 'NUTB AI is typing...',
    launcherTag: 'How can I help you? NUTB AI',
    quickPrompts: ['Best sellers & prices', 'Delivery & free shipping', 'Track my order', 'Order via WhatsApp'],
  },
  ml: {
    subtitle: '24/7 സഹായം · മലയാളം',
    welcome:
      'നമസ്കാരം! ഞാൻ NUTB AI ആണ്. ഞങ്ങളുടെ തേൻ ചേർത്ത നട്സ്, വില, ഡെലിവറി, ഓർഡർ ട്രാക്കിംഗ് എന്നിവയെക്കുറിച്ച് ചോദിക്കാം.',
    placeholder: 'NUTB AI-യോട് ചോദിക്കൂ...',
    typing: 'NUTB AI മറുപടി തയ്യാറാക്കുന്നു...',
    launcherTag: 'എങ്ങനെ സഹായിക്കാം? NUTB AI',
    quickPrompts: ['പ്രധാന ഉൽപ്പന്നങ്ങൾ', 'ഡെലിവറി വിവരങ്ങൾ', 'ഓർഡർ ട്രാക്ക് ചെയ്യുക', 'വാട്സ്ആപ്പ് ഓർഡർ'],
  },
} as const

export function SupportWidget({ whatsappNumber }: { whatsappNumber?: string }) {
  const [open, setOpen] = useState(false)
  const [lang, setLang] = useState<'en' | 'ml'>('en')
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: copy.en.welcome,
    },
  ])
  const scrollRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const t = copy[lang]

  const cleanWa = (
    whatsappNumber ||
    process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER ||
    '919000000000'
  ).replace(/[^\d]/g, '')
  const waHref = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    'Hi NUTB! I have a question about your honey-infused nuts & seeds.'
  )}`

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, open])

  useEffect(() => {
    if (!open) return
    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [open])

  function toggleLanguage() {
    const nextLang = lang === 'en' ? 'ml' : 'en'
    setLang(nextLang)
    setMessages((prev) => [
      ...prev,
      {
        id: `lang-${Date.now()}`,
        role: 'assistant',
        content: copy[nextLang].welcome,
      },
    ])
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim()
    if (!trimmed || sending) return

    const userEntry: ChatEntry = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    }
    setMessages((prev) => [...prev, userEntry])
    setInput('')
    setSending(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, language: lang }),
      })
      const data = (await res.json()) as {
        reply?: string
        suggestedLinks?: Array<{ label: string; href: string }>
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply || copy[lang].welcome,
          links: data.suggestedLinks,
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: 'Unable to reach NUTB AI right now. Tap the WhatsApp icon above to chat with us!',
        },
      ])
    } finally {
      setSending(false)
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    sendMessage(input)
  }

  const assistantCount = messages.filter((m) => m.role === 'assistant').length

  return (
    <div
      ref={containerRef}
      className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6"
    >
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-[480px] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-3xl bg-cream/85 text-ink shadow-2xl ring-1 ring-ink/10 backdrop-blur-xl"
          >
            <img
              src="/images/Glossy-Golden2.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="pointer-events-none absolute top-0 left-0 z-0 h-76 w-full object-cover object-bottom select-none"
            />
            <div className="relative z-20 flex items-center justify-between gap-2 bg-transparent px-4 pt-3.5 pb-9 text-ink">
              <div className="flex min-w-0 items-center gap-2">
                <div className="grid size-9 shrink-0 place-items-center">
                  <Photo src="/images/logo/NUTB-logo.png" alt="NUTB" className="w-8 object-contain" />
                </div>
                <div className="min-w-0">
                  <p className="flex items-center gap-1 text-sm font-extrabold leading-tight text-ink">
                    NUTB AI <Sparkles size={13} className="text-cobalt" />
                  </p>
                  <p className="truncate text-[11px] font-bold text-ink/75">{t.subtitle}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={toggleLanguage}
                  title="Switch language (English / Malayalam)"
                  className="inline-flex h-8 items-center gap-1 rounded-full bg-white/85 px-2.5 text-[11px] font-extrabold text-ink shadow-2xs transition hover:bg-white"
                >
                  <Globe size={12} className="text-cobalt" />
                  {lang === 'en' ? 'മലയാളം' : 'EN'}
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Chat on WhatsApp"
                  title="Chat on WhatsApp"
                  className="grid size-8 place-items-center rounded-full bg-emerald-500 text-white shadow-xs transition hover:bg-emerald-600"
                >
                  <MessageCircle size={15} />
                </a>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close NUTB AI"
                  className="grid size-8 place-items-center rounded-full text-ink/80 hover:bg-black/10 hover:text-ink"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div
              ref={scrollRef}
              className="no-scrollbar relative z-20 min-h-0 flex-1 space-y-3 overflow-y-auto px-4 pt-1 pb-3 text-sm"
            >
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 leading-relaxed shadow-2xs ${
                      m.role === 'user'
                        ? 'rounded-br-xs bg-cobalt text-white'
                        : 'rounded-bl-xs bg-white/85 text-ink backdrop-blur-sm'
                    }`}
                  >
                    {m.content}
                  </div>
                  {m.links && m.links.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {m.links.map((lnk) => (
                        <Link
                          key={lnk.href}
                          href={lnk.href}
                          onClick={() => setOpen(false)}
                          className="rounded-full bg-honey px-3 py-1 text-xs font-extrabold text-ink transition hover:bg-[#ffde55]"
                        >
                          {lnk.label} →
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {sending && (
                <div className="inline-block rounded-2xl bg-white/85 px-3.5 py-2 text-xs font-bold text-[#514d67] shadow-2xs">
                  {t.typing}
                </div>
              )}
            </div>

            <div className="no-scrollbar relative z-20 flex gap-1.5 overflow-x-auto bg-white/50 px-3 py-2 backdrop-blur-sm">
              {t.quickPrompts.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => sendMessage(qp)}
                  className="shrink-0 rounded-full bg-white/85 px-3 py-1 text-[11px] font-extrabold text-ink shadow-2xs transition hover:bg-honey"
                >
                  {qp}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleSubmit}
              className="relative z-20 flex items-center gap-2 border-t border-ink/10 bg-white/75 p-2.5 backdrop-blur-md"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.placeholder}
                className="min-h-10 flex-1 rounded-full bg-cream/85 px-4 text-sm focus:ring-2 focus:ring-cobalt focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="grid size-10 shrink-0 place-items-center rounded-full bg-cobalt text-white transition hover:bg-ink disabled:opacity-45"
              >
                <Send size={16} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-full bg-white px-3 py-1.5 text-[11px] font-extrabold text-ink shadow-lg ring-1 ring-ink/10 transition hover:bg-honey"
        >
          {t.launcherTag}
        </button>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close NUTB AI' : 'Open NUTB AI'}
        className="relative grid size-14 place-items-center rounded-full bg-white p-1.5 shadow-2xl transition hover:-translate-y-0.5 sm:size-15"
      >
        <Photo src="/images/logo/NUTB-logo.png" alt="NUTB AI" className="w-10 object-contain" />
        <span className="absolute -top-1 -right-1 grid min-w-5 place-items-center rounded-full bg-cobalt px-1.5 py-0.5 text-[10px] font-extrabold text-white shadow-sm">
          {assistantCount}
        </span>
      </button>
    </div>
  )
}
