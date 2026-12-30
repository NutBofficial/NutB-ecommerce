import { NextRequest, NextResponse } from 'next/server'
import { getCachedAllProducts, getCachedPublicSettings } from '@/lib/cache/store-cache'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      message?: string
      language?: 'en' | 'ml' | 'hi'
    }
    const userMessage = body.message?.trim()
    const lang = body.language === 'ml' ? 'ml' : body.language === 'hi' ? 'hi' : 'en'

    if (!userMessage) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    const [products, settings] = await Promise.all([
      getCachedAllProducts().catch(() => []),
      getCachedPublicSettings().catch(() => ({} as Record<string, string>)),
    ])

    const q = userMessage.toLowerCase()
    const freeThreshold = settings.free_shipping_threshold || '699'
    const shippingRate = settings.standard_shipping_rate || '49'
    const contactEmail = settings.contact_email || 'hello@nutb.in'
    const waNumber =
      settings.whatsapp_business_number ||
      process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER ||
      '919000000000'

    const matchedProducts = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        q.includes(p.name.toLowerCase()) ||
        (p.category_name && q.includes(p.category_name.toLowerCase()))
    )

    let reply = ''
    let suggestedLinks: Array<{ label: string; href: string }> = []

    const isShipping =
      q.includes('ship') || q.includes('deliver') || q.includes('free') || q.includes('ഡെലിവറി') || q.includes('ഷിപ്പിംഗ്')
    const isTrack =
      q.includes('track') || q.includes('status') || q.includes('ഓർഡർ') || q.includes('ട്രാക്ക്')
    const isWhatsapp =
      q.includes('whatsapp') || q.includes('call') || q.includes('contact') || q.includes('വാട്സ്ആപ്പ്')
    const isPayment =
      q.includes('pay') || q.includes('razorpay') || q.includes('upi') || q.includes('പേയ്മെന്റ്')
    const isReturn =
      q.includes('return') || q.includes('refund') || q.includes('damage') || q.includes('റീഫണ്ട്')
    const isIngredient =
      q.includes('ingredient') || q.includes('honey') || q.includes('store') || q.includes('തേൻ') || q.includes('ചേരുവ')

    if (lang === 'ml') {
      if (isShipping) {
        reply = `കേരളത്തിൽ നിന്ന് 1–2 പ്രവൃത്തി ദിവസങ്ങൾക്കുള്ളിൽ ഞങ്ങൾ ഓർഡറുകൾ അയക്കുന്നു! സാധാരണ ഡെലിവറി ഫീസ് ₹${shippingRate} ആണ്. ₹${freeThreshold}-ന് മുകളിലുള്ള ഓർഡറുകൾക്ക് ഡെലിവറി സൗജന്യമാണ്.`
        suggestedLinks = [{ label: 'ഷോപ്പ് ചെയ്യുക', href: '/shop' }]
      } else if (isTrack) {
        reply = `നിങ്ങളുടെ ഓർഡർ റഫറൻസും (NUTB-...) ഇമെയിലും ഉപയോഗിച്ച് Track Order പേജിൽ ഓർഡർ നില പരിശോധിക്കാം.`
        suggestedLinks = [{ label: 'ഓർഡർ ട്രാക്ക് ചെയ്യുക', href: '/track-order' }]
      } else if (isWhatsapp) {
        reply = `ചെക്ക്ഔട്ടിൽ നേരിട്ട് WhatsApp വഴി ഓർഡർ ചെയ്യാം, അല്ലെങ്കിൽ +${waNumber} എന്ന നമ്പറിലോ ${contactEmail} എന്ന ഇമെയിലിലോ ബന്ധപ്പെടാം.`
        suggestedLinks = [{ label: 'ചെക്ക്ഔട്ട്', href: '/checkout?method=whatsapp' }]
      } else if (isPayment) {
        reply = `Razorpay (UPI, കാർഡുകൾ, നെറ്റ്ബാങ്കിംഗ്) വഴിയോ WhatsApp ഓർഡർ വഴിയോ സുരക്ഷിതമായി പണമടയ്ക്കാം.`
        suggestedLinks = [{ label: 'ചെക്ക്ഔട്ട്', href: '/checkout' }]
      } else if (isReturn) {
        reply = `ജാറിന് എന്തെങ്കിലും കേടുപാടുകൾ സംഭവിച്ചാൽ ഡെലിവറി കഴിഞ്ഞ് 48 മണിക്കൂറിനുള്ളിൽ ${contactEmail} എന്ന വിലാസത്തിൽ ബന്ധപ്പെടുക.`
        suggestedLinks = [{ label: 'റീഫണ്ട് പോളിസി', href: '/return-refund-policy' }]
      } else if (isIngredient) {
        reply = `2023 മുതൽ കേരളത്തിൽ തയ്യാറാക്കുന്ന ഞങ്ങളുടെ ജാറുകളിൽ അണ്ടിപ്പരിപ്പ്, ബദാം, മത്തങ്ങ വിത്തുകൾ എന്നിവയും ശുദ്ധമായ തേനും അടങ്ങിയിരിക്കുന്നു. ഉണങ്ങിയ സ്പൂൺ ഉപയോഗിക്കുക.`
        suggestedLinks = [{ label: 'ഞങ്ങളുടെ കഥ', href: '/story' }]
      } else if (matchedProducts.length > 0) {
        const list = matchedProducts
          .map((p) => `• ${p.name} (${p.short_size_label || 'Jar'}) — ₹${p.price}`)
          .join('\n')
        reply = `NUTB പാൻട്രിയിൽ ലഭ്യമായ ഉൽപ്പന്നങ്ങൾ:\n${list}`
        suggestedLinks = matchedProducts.slice(0, 3).map((p) => ({
          label: p.name,
          href: `/product/${p.slug}`,
        }))
      } else {
        const list = products
          .map((p) => `• ${p.name} — ₹${p.price}`)
          .join('\n')
        reply = `NUTB AI-യിലേക്ക് സ്വാഗതം! ഞങ്ങളുടെ പ്രധാന ഉൽപ്പന്നങ്ങൾ:\n${list || '• Honey Infused Nuts & Seeds'}\n\n₹${freeThreshold}-ന് മുകളിൽ സൗജന്യ ഡെലിവറി!`
        suggestedLinks = [
          { label: 'എല്ലാ ഉൽപ്പന്നങ്ങളും', href: '/shop' },
          { label: 'ഓർഡർ ട്രാക്ക് ചെയ്യുക', href: '/track-order' },
        ]
      }
      return NextResponse.json({ reply, suggestedLinks })
    }

    if (lang === 'hi') {
      if (isShipping) {
        reply = `हम केरल से 1–2 कार्य दिवसों में ऑर्डर भेजते हैं! मानक डिलीवरी शुल्क ₹${shippingRate} है, और ₹${freeThreshold} से ऊपर के ऑर्डर पर डिलीवरी मुफ़्त है।`
        suggestedLinks = [{ label: 'अभी खरीदें', href: '/shop' }]
      } else if (isTrack) {
        reply = `आप Track Order पेज पर अपने Order Reference (NUTB-...) और ईमेल से ऑर्डर की स्थिति देख सकते हैं।`
        suggestedLinks = [{ label: 'ऑर्डर ट्रैक करें', href: '/track-order' }]
      } else if (isWhatsapp) {
        reply = `आप चेकआउट पर सीधे WhatsApp से ऑर्डर कर सकते हैं, या +${waNumber} पर मैसेज या ${contactEmail} पर ईमेल कर सकते हैं।`
        suggestedLinks = [{ label: 'चेकआउट पर जाएं', href: '/checkout?method=whatsapp' }]
      } else if (isPayment) {
        reply = `हम Razorpay (UPI, कार्ड, नेटबैंकिंग, वॉलेट) के साथ-साथ WhatsApp डायरेक्ट ऑर्डर स्वीकार करते हैं।`
        suggestedLinks = [{ label: 'चेकआउट पर जाएं', href: '/checkout' }]
      } else if (isReturn) {
        reply = `यदि आपका जार क्षतिग्रस्त प्राप्त होता है, तो डिलीवरी के 48 घंटे के भीतर ${contactEmail} पर संपर्क करें।`
        suggestedLinks = [{ label: 'रिटर्न पॉलिसी', href: '/return-refund-policy' }]
      } else if (isIngredient) {
        reply = `2023 से केरल में छोटे बैच में तैयार हमारे जार में काजू, बादाम, कद्दू के बीज और शुद्ध सुनहरा शहद होता है।`
        suggestedLinks = [{ label: 'हमारी कहानी', href: '/story' }]
      } else if (matchedProducts.length > 0) {
        const list = matchedProducts
          .map((p) => `• ${p.name} (${p.short_size_label || 'Jar'}) — ₹${p.price}`)
          .join('\n')
        reply = `NUTB पैंट्री में उपलब्ध उत्पाद:\n${list}`
        suggestedLinks = matchedProducts.slice(0, 3).map((p) => ({
          label: p.name,
          href: `/product/${p.slug}`,
        }))
      } else {
        const list = products.map((p) => `• ${p.name} — ₹${p.price}`).join('\n')
        reply = `NUTB AI में आपका स्वागत है! हमारे मुख्य उत्पाद:\n${list || '• Honey Infused Nuts & Seeds'}\n\n₹${freeThreshold} से ऊपर मुफ़्त डिलीवरी!`
        suggestedLinks = [
          { label: 'सभी उत्पाद', href: '/shop' },
          { label: 'ऑर्डर ट्रैक करें', href: '/track-order' },
        ]
      }
      return NextResponse.json({ reply, suggestedLinks })
    }

    // English responses
    if (isShipping) {
      reply = `We dispatch orders from Kerala within 1–2 business days! Standard delivery is ₹${shippingRate}, and delivery is FREE on orders over ₹${freeThreshold}.`
      suggestedLinks = [{ label: 'Shop Now', href: '/shop' }]
    } else if (isTrack) {
      reply = `You can track your order anytime using your Order Reference (e.g. NUTB-...) and email or tracking token on our Track Order page.`
      suggestedLinks = [{ label: 'Track Order', href: '/track-order' }]
    } else if (isWhatsapp) {
      reply = `You can order directly via WhatsApp at checkout, or message us anytime on WhatsApp (+${waNumber}) or email ${contactEmail}.`
      suggestedLinks = [{ label: 'Go to Checkout', href: '/checkout?method=whatsapp' }]
    } else if (isPayment) {
      reply = `We accept secure online payments via Razorpay (UPI, Credit/Debit Cards, Netbanking, Wallets) as well as direct WhatsApp Orders.`
      suggestedLinks = [{ label: 'Go to Checkout', href: '/checkout' }]
    } else if (isReturn) {
      reply = `If your jar arrives damaged or tampered with, contact us within 48 hours of delivery at ${contactEmail} for a replacement or refund.`
      suggestedLinks = [{ label: 'Return Policy', href: '/return-refund-policy' }]
    } else if (isIngredient) {
      reply = `Our jars combine whole nuts (cashews, almonds) and crunchy seeds (pumpkin seeds) coated in golden honey, crafted in Kerala since 2023. Always use a clean, dry spoon!`
      suggestedLinks = [{ label: 'Our Story', href: '/story' }]
    } else if (matchedProducts.length > 0) {
      const list = matchedProducts
        .map(
          (p) =>
            `• ${p.name} (${p.short_size_label || 'Jar'}) — ₹${p.price}${
              p.stock_quantity > 0 ? ' (In Stock)' : ' (Out of Stock)'
            }`
        )
        .join('\n')
      reply = `Here is what we found in the NUTB pantry:\n${list}`
      suggestedLinks = matchedProducts.slice(0, 3).map((p) => ({
        label: `View ${p.name}`,
        href: `/product/${p.slug}`,
      }))
    } else if (
      q.includes('product') ||
      q.includes('price') ||
      q.includes('jar') ||
      q.includes('best') ||
      q.includes('shop') ||
      q.includes('all') ||
      q.includes('hi') ||
      q.includes('hello')
    ) {
      const list = products
        .map((p) => `• ${p.name} (${p.short_size_label || 'Jar'}) — ₹${p.price}`)
        .join('\n')
      reply = `Welcome to NUTB! Here are our honey-infused favorites crafted in Kerala:\n${list}\n\nFree delivery on orders over ₹${freeThreshold}!`
      suggestedLinks = products.slice(0, 3).map((p) => ({
        label: p.name,
        href: `/product/${p.slug}`,
      }))
    } else {
      reply = `I'm NUTB AI! I can help you with our honey-infused nuts & seeds (${products
        .map((p) => `${p.name} at ₹${p.price}`)
        .join(', ')}), shipping (free over ₹${freeThreshold}), Razorpay/WhatsApp ordering, and order tracking.`
      suggestedLinks = [
        { label: 'Shop All', href: '/shop' },
        { label: 'Track Order', href: '/track-order' },
      ]
    }

    return NextResponse.json({ reply, suggestedLinks })
  } catch {
    return NextResponse.json(
      {
        reply: 'Sorry, I had a brief hiccup! You can browse our shop or message us on WhatsApp anytime.',
        suggestedLinks: [{ label: 'Browse Shop', href: '/shop' }],
      },
      { status: 200 }
    )
  }
}
