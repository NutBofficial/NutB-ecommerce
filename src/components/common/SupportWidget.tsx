'use client'

import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { Photo, rupees } from '@/components/common/FigmaArtwork'

type QuestionKey = 'track' | 'bestsellers' | 'delivery' | 'payment'

interface ProductSummary {
  id: number
  slug: string
  name: string
  price: number
  short_size_label: string | null
  card_bg_color: string
  is_best_seller?: boolean
  images?: Array<{ image_url: string }>
}

interface ChatEntry {
  id: string
  role: 'user' | 'assistant'
  content: string
  kind?: 'track_form' | 'products'
  products?: ProductSummary[]
  links?: Array<{ label: string; href: string }>
}

const copy = {
  en: {
    welcome:
      'Hi! How can I help you today? Choose an option below.',
    typing: 'Getting your answer...',
    launcherTag: 'How can I help you? NUTB AI',
    choosePrompt: 'Choose a question below:',
    changeLang: 'Change language (English / മലയാളം)',
    questions: [
      { key: 'track' as QuestionKey, label: 'Track my order' },
      { key: 'bestsellers' as QuestionKey, label: 'Best selling products' },
      { key: 'delivery' as QuestionKey, label: 'Delivery fee & shipping' },
      { key: 'payment' as QuestionKey, label: 'Payment methods' },
    ],
    trackPrompt: 'Enter your Order ID and Email (or tracking token) below to check your order status:',
    orderIdPlaceholder: 'Order ID (e.g. NUTB-2026-0001)',
    verifierPlaceholder: 'Email or tracking token',
    trackBtn: 'Track Order',
    trackingLoading: 'Checking order...',
    trackError: 'Could not find a matching order. Please check your Order ID and email.',
    bestsellersIntro: 'Here are our best-selling products. Tap any product to view details:',
    noProducts: 'No products available right now.',
    paymentAnswer:
      'Available payment methods:\n• UPI (Google Pay, PhonePe, Paytm)\n• Credit & Debit Cards\n• Netbanking & Wallets (via Razorpay)\n• WhatsApp Direct Order',
  },
  ml: {
    welcome:
      'നമസ്കാരം! എങ്ങനെ സഹായിക്കാം? താഴെ നിന്നും ഒരു ഓപ്ഷൻ തിരഞ്ഞെടുക്കുക.',
    typing: 'മറുപടി തയ്യാറാക്കുന്നു...',
    launcherTag: 'എങ്ങനെ സഹായിക്കാം? NUTB AI',
    choosePrompt: 'താഴെ നിന്നും ഒരു ചോദ്യം തിരഞ്ഞെടുക്കുക:',
    changeLang: 'ഭാഷ മാറ്റുക (English / മലയാളം)',
    questions: [
      { key: 'track' as QuestionKey, label: 'ഓർഡർ ട്രാക്ക് ചെയ്യുക' },
      { key: 'bestsellers' as QuestionKey, label: 'പ്രധാന ഉൽപ്പന്നങ്ങൾ' },
      { key: 'delivery' as QuestionKey, label: 'ഡെലിവറി ഫീസും ഷിപ്പിംഗും' },
      { key: 'payment' as QuestionKey, label: 'പേയ്മെന്റ് രീതികൾ' },
    ],
    trackPrompt: 'ഓർഡർ നില പരിശോധിക്കാൻ Order ID-യും Email-ഉം (അല്ലെങ്കിൽ tracking token) നൽകുക:',
    orderIdPlaceholder: 'Order ID (ഉദാ. NUTB-2026-0001)',
    verifierPlaceholder: 'Email അല്ലെങ്കിൽ tracking token',
    trackBtn: 'ട്രാക്ക് ചെയ്യുക',
    trackingLoading: 'പരിശോധിക്കുന്നു...',
    trackError: 'ഓർഡർ കണ്ടെത്താനായില്ല. Order ID-യും Email-ഉം പരിശോധിക്കുക.',
    bestsellersIntro: 'ഞങ്ങളുടെ പ്രധാന ഉൽപ്പന്നങ്ങൾ താഴെ കാണാം. കൂടുതൽ വിവരങ്ങൾക്ക് ക്ലിക്ക് ചെയ്യുക:',
    noProducts: 'ഉൽപ്പന്നങ്ങൾ ലഭ്യമല്ല.',
    paymentAnswer:
      'ലഭ്യമായ പേയ്മെന്റ് രീതികൾ:\n• UPI (Google Pay, PhonePe, Paytm)\n• ക്രെഡിറ്റ് & ഡെബിറ്റ് കാർഡുകൾ\n• നെറ്റ്ബാങ്കിംഗ് & വാലറ്റുകൾ (Razorpay)\n• വാട്സ്ആപ്പ് ഡയറക്ട് ഓർഡർ',
  },
  hi: {
    welcome:
      'नमस्ते! मैं आपकी क्या मदद कर सकता हूँ? नीचे एक विकल्प चुनें।',
    typing: 'आपका उत्तर ला रहे हैं...',
    launcherTag: 'मैं कैसे मदद कर सकता हूँ? NUTB AI',
    choosePrompt: 'नीचे एक प्रश्न चुनें:',
    changeLang: 'भाषा बदलें (English / മലയാളം / हिन्दी)',
    questions: [
      { key: 'track' as QuestionKey, label: 'मेरा ऑर्डर ट्रैक करें' },
      { key: 'bestsellers' as QuestionKey, label: 'बेस्ट सेलिंग उत्पाद' },
      { key: 'delivery' as QuestionKey, label: 'डिलीवरी शुल्क और शिपिंग' },
      { key: 'payment' as QuestionKey, label: 'भुगतान के तरीके' },
    ],
    trackPrompt: 'अपना ऑर्डर स्टेटस देखने के लिए Order ID और Email (या tracking token) दर्ज करें:',
    orderIdPlaceholder: 'Order ID (जैसे NUTB-2026-0001)',
    verifierPlaceholder: 'Email या tracking token',
    trackBtn: 'ऑर्डर ट्रैक करें',
    trackingLoading: 'जांच हो रही है...',
    trackError: 'मिलता-जुलता ऑर्डर नहीं मिला। कृपया Order ID और ईमेल जांचें।',
    bestsellersIntro: 'ये हमारे सबसे लोकप्रिय उत्पाद हैं। विवरण देखने के लिए किसी पर भी क्लिक करें:',
    noProducts: 'अभी कोई उत्पाद उपलब्ध नहीं है।',
    paymentAnswer:
      'उपलब्ध भुगतान तरीके:\n• UPI (Google Pay, PhonePe, Paytm)\n• क्रेडिट और डेबिट कार्ड\n• नेटबैंकिंग और वॉलेट (Razorpay)\n• WhatsApp डायरेक्ट ऑर्डर',
  },
} as const

function BeeChatIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <ellipse cx="22" cy="22" rx="11" ry="7" transform="rotate(-25 22 22)" fill="#FAF7EE" fillOpacity="0.95" />
      <ellipse cx="42" cy="22" rx="11" ry="7" transform="rotate(25 42 22)" fill="#FAF7EE" fillOpacity="0.95" />
      <path d="M26 18c-2-5-5-7-8-7M38 18c2-5 5-7 8-7" stroke="#F0AF08" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="17" cy="11" r="2" fill="#F0AF08" />
      <circle cx="47" cy="11" r="2" fill="#F0AF08" />
      <ellipse cx="32" cy="36" rx="14" ry="16" fill="#F0AF08" />
      <path d="M19 32h26M18.5 39h27M22 46h20" stroke="#101046" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="27" cy="25" r="2" fill="#101046" />
      <circle cx="37" cy="25" r="2" fill="#101046" />
    </svg>
  )
}

function InlineTrackOrderForm({
  lang,
  onResult,
}: {
  lang: 'en' | 'ml' | 'hi'
  onResult: (summary: string) => void
}) {
  const [reference, setReference] = useState('')
  const [verifier, setVerifier] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const t = copy[lang]

  async function handleTrack(e: FormEvent) {
    e.preventDefault()
    const ref = reference.trim()
    const ver = verifier.trim()
    if (!ref || !ver || loading) return

    setLoading(true)
    setError('')
    try {
      const res = await fetch(
        `/api/orders/track?reference=${encodeURIComponent(ref)}&verifier=${encodeURIComponent(ver)}`
      )
      const data = (await res.json()) as {
        error?: string
        order?: {
          order_reference: string
          order_status: string
          payment_status: string
          grand_total: number
          shipping_city: string
          shipping_state: string
        }
      }
      if (!res.ok || !data.order) {
        setError(data.error || t.trackError)
        return
      }
      const o = data.order
      const summary =
        lang === 'ml'
          ? `ഓർഡർ: ${o.order_reference}\nനില: ${o.order_status}\nപേയ്മെന്റ്: ${o.payment_status}\nആകെ തുക: ${rupees(o.grand_total)}\nസ്ഥലം: ${o.shipping_city}, ${o.shipping_state}`
          : `Order: ${o.order_reference}\nStatus: ${o.order_status}\nPayment: ${o.payment_status}\nTotal: ${rupees(o.grand_total)}\nDestination: ${o.shipping_city}, ${o.shipping_state}`
      onResult(summary)
    } catch {
      setError(t.trackError)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleTrack} className="mt-2 w-full max-w-[90%] space-y-2 rounded-2xl bg-white p-3 shadow-2xs">
      <input
        type="text"
        value={reference}
        onChange={(e) => setReference(e.target.value)}
        placeholder={t.orderIdPlaceholder}
        required
        className="min-h-9 w-full rounded-lg border border-ink/20 px-2.5 text-xs text-ink focus:border-cobalt focus:outline-none"
      />
      <input
        type="text"
        value={verifier}
        onChange={(e) => setVerifier(e.target.value)}
        placeholder={t.verifierPlaceholder}
        required
        className="min-h-9 w-full rounded-lg border border-ink/20 px-2.5 text-xs text-ink focus:border-cobalt focus:outline-none"
      />
      {error && <p className="text-[11px] font-semibold text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="min-h-9 w-full rounded-lg bg-cobalt px-3 text-xs font-extrabold text-white transition hover:bg-ink disabled:opacity-50"
      >
        {loading ? t.trackingLoading : t.trackBtn}
      </button>
    </form>
  )
}

export function SupportWidget(_props: { whatsappNumber?: string }) {
  const [open, setOpen] = useState(false)
  const [showTag, setShowTag] = useState(true)
  const [lang, setLang] = useState<'en' | 'ml' | 'hi'>('en')
  const [langSelected, setLangSelected] = useState(false)
  const [sending, setSending] = useState(false)
  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      id: 'lang-ask',
      role: 'assistant',
      content:
        'Hi! Welcome to NUTB. Please choose your language:\nനമസ്കാരം! ദയവായി ഭാഷ തിരഞ്ഞെടുക്കുക:\nनमस्ते! कृपया अपनी भाषा चुनें:',
    },
  ])
  const scrollRef = useRef<HTMLDivElement>(null)
  const focusRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const t = copy[lang]

  const lastUserIdx = messages.reduce((acc, m, idx) => (m.role === 'user' ? idx : acc), -1)
  const focusIdx = lastUserIdx >= 0 ? lastUserIdx : messages.length - 1

  useEffect(() => {
    const timer = setTimeout(() => setShowTag(false), 10000)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!open) return
    if (focusRef.current) {
      focusRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, open, langSelected, sending])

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

  function selectLanguage(chosen: 'en' | 'ml' | 'hi') {
    setLang(chosen)
    setLangSelected(true)
    setMessages((prev) => [
      ...prev,
      {
        id: `u-lang-${Date.now()}`,
        role: 'user',
        content: chosen === 'en' ? 'English' : chosen === 'ml' ? 'മലയാളം' : 'हिन्दी',
      },
      {
        id: `a-welcome-${Date.now()}`,
        role: 'assistant',
        content: copy[chosen].welcome,
      },
    ])
  }

  function resetLanguagePrompt() {
    setLangSelected(false)
    setMessages((prev) => [
      ...prev,
      {
        id: `lang-ask-${Date.now()}`,
        role: 'assistant',
        content: 'Please choose your language:\nദയവായി ഭാഷ തിരഞ്ഞെടുക്കുക:\nकृपया अपनी भाषा चुनें:',
      },
    ])
  }

  async function handleQuestion(key: QuestionKey, label: string) {
    if (sending) return

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', content: label },
    ])

    if (key === 'track') {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-track-${Date.now()}`,
          role: 'assistant',
          content: t.trackPrompt,
          kind: 'track_form',
        },
      ])
      return
    }

    if (key === 'payment') {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-pay-${Date.now()}`,
          role: 'assistant',
          content: t.paymentAnswer,
        },
      ])
      return
    }

    setSending(true)
    try {
      if (key === 'bestsellers') {
        const res = await fetch('/api/products?sort=featured')
        const data = (await res.json()) as { products?: ProductSummary[] }
        const all = data.products || []
        const best = all.filter((p) => p.is_best_seller)
        const shown = (best.length > 0 ? best : all).slice(0, 4)

        setMessages((prev) => [
          ...prev,
          {
            id: `a-best-${Date.now()}`,
            role: 'assistant',
            content: shown.length > 0 ? t.bestsellersIntro : t.noProducts,
            kind: shown.length > 0 ? 'products' : undefined,
            products: shown,
          },
        ])
        return
      }

      // delivery fee & shipping -> short answer via /api/chat
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: label, language: lang }),
      })
      const data = (await res.json()) as {
        reply?: string
        suggestedLinks?: Array<{ label: string; href: string }>
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-del-${Date.now()}`,
          role: 'assistant',
          content: data.reply || t.welcome,
          links: data.suggestedLinks,
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-err-${Date.now()}`,
          role: 'assistant',
          content:
            lang === 'ml'
              ? 'ഇപ്പോൾ മറുപടി ലഭ്യമല്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക.'
              : 'Unable to load details right now. Please try again.',
        },
      ])
    } finally {
      setSending(false)
    }
  }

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
            className="relative flex h-[390px] w-[calc(100vw-3rem)] max-w-[320px] flex-col overflow-hidden rounded-3xl bg-cream text-ink shadow-2xl ring-1 ring-ink/10 sm:h-[480px] sm:w-[calc(100vw-2rem)] sm:max-w-[380px]"
          >
            <div className="flex items-center justify-between gap-2 bg-cobalt px-4 py-3.5 text-white">
              <Photo
                src="/images/logo/NUTB-logo1.png"
                alt="NUTB"
                className="h-8 w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="grid size-8 place-items-center rounded-full text-white/85 transition hover:bg-white/15 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div
              ref={scrollRef}
              className="no-scrollbar min-h-0 flex-1 space-y-2.5 overflow-y-auto p-4 text-xs"
            >
              {messages.map((m, idx) => (
                <div
                  key={m.id}
                  ref={idx === focusIdx ? focusRef : undefined}
                  className={`flex scroll-mt-3 flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 leading-relaxed shadow-2xs ${
                      m.role === 'user'
                        ? 'rounded-br-xs bg-cobalt text-white'
                        : 'rounded-bl-xs bg-white text-ink'
                    }`}
                  >
                    {m.content}
                  </div>

                  {m.kind === 'track_form' && (
                    <InlineTrackOrderForm
                      lang={lang}
                      onResult={(summary) =>
                        setMessages((prev) => [
                          ...prev,
                          {
                            id: `a-tracked-${Date.now()}`,
                            role: 'assistant',
                            content: summary,
                          },
                        ])
                      }
                    />
                  )}

                  {m.kind === 'products' && m.products && m.products.length > 0 && (
                    <div className="mt-2 grid w-full max-w-[92%] gap-2">
                      {m.products.map((p) => (
                        <Link
                          key={p.id}
                          href={`/product/${p.slug}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl border border-ink/10 bg-white p-2 shadow-2xs transition hover:border-cobalt"
                        >
                          <div
                            className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg p-1"
                            style={{ backgroundColor: p.card_bg_color || '#ffe8a6' }}
                          >
                            <Photo
                              src={p.images?.[0]?.image_url || '/images/jar.webp'}
                              alt={p.name}
                              className="size-full object-contain"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-extrabold text-ink">{p.name}</p>
                            {p.short_size_label && (
                              <p className="text-[11px] text-[#514d67]">{p.short_size_label}</p>
                            )}
                          </div>
                          <span className="shrink-0 font-extrabold text-cobalt">
                            {rupees(Number(p.price))}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}

                  {m.links && m.links.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {m.links.map((lnk) => (
                        <Link
                          key={lnk.href}
                          href={lnk.href}
                          onClick={() => setOpen(false)}
                          className="rounded-full bg-honey px-3 py-1 text-xs font-extrabold text-ink transition hover:bg-ink hover:text-white"
                        >
                          {lnk.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {sending && (
                <div className="flex justify-start">
                  <span className="rounded-2xl rounded-bl-xs bg-white px-3 py-2 text-xs font-bold text-[#514d67] shadow-2xs">
                    {t.typing}
                  </span>
                </div>
              )}

              {!sending && !langSelected && (
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => selectLanguage('en')}
                    className="rounded-xl border border-ink/15 bg-white px-2.5 py-2.5 text-center text-xs font-extrabold text-ink shadow-2xs transition hover:border-cobalt hover:bg-cobalt hover:text-white"
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => selectLanguage('ml')}
                    className="rounded-xl border border-ink/15 bg-white px-2.5 py-2.5 text-center text-xs font-extrabold text-ink shadow-2xs transition hover:border-cobalt hover:bg-cobalt hover:text-white"
                  >
                    മലയാളം
                  </button>
                  <button
                    type="button"
                    onClick={() => selectLanguage('hi')}
                    className="rounded-xl border border-ink/15 bg-white px-2.5 py-2.5 text-center text-xs font-extrabold text-ink shadow-2xs transition hover:border-cobalt hover:bg-cobalt hover:text-white"
                  >
                    हिन्दी
                  </button>
                </div>
              )}

              {!sending && langSelected && (
                <div className="space-y-2 pt-1">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#514d67]">
                    {t.choosePrompt}
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {t.questions.map((q) => (
                      <button
                        key={q.key}
                        type="button"
                        onClick={() => handleQuestion(q.key, q.label)}
                        className="rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-left text-xs font-extrabold text-ink shadow-2xs transition hover:border-cobalt hover:bg-cobalt hover:text-white"
                      >
                        {q.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={resetLanguagePrompt}
                      className="rounded-xl border border-dashed border-ink/25 bg-white/70 px-3.5 py-2 text-left text-xs font-bold text-[#514d67] transition hover:border-cobalt hover:text-cobalt"
                    >
                      {t.changeLang}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!open && showTag && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            transition={{ duration: 0.22 }}
            onClick={() => setOpen(true)}
            className="rounded-2xl rounded-br-sm bg-ink px-3.5 py-2 text-xs font-extrabold text-white shadow-xl ring-1 ring-white/15 transition hover:bg-cobalt"
          >
            {t.launcherTag}
          </motion.button>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close NUTB AI' : 'Open NUTB AI'}
        className={`grid size-14 place-items-center overflow-hidden rounded-full bg-white text-ink shadow-2xl ring-2 ring-honey transition hover:-translate-y-0.5 sm:size-15 ${!open ? 'motion-safe:animate-[bee-pulse_2.2s_ease-in-out_infinite]' : ''}`}
      >
        {open ? (
          <X size={24} />
        ) : (
          <img
            src="/images/logo/Nutb-aichatbot.jpeg"
            alt="NUTB AI"
            className="size-full object-cover"
          />
        )}
      </button>
    </div>
  )
}
