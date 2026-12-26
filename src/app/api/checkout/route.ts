import { NextRequest, NextResponse } from 'next/server'
import { getCustomerSession } from '@/lib/auth/session'
import { checkoutSchema } from '@/lib/validation/schemas'
import { processCheckout } from '@/services/checkout.service'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = checkoutSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid checkout details' },
        { status: 400 }
      )
    }

    const session = await getCustomerSession()
    const result = await processCheckout({
      userId: session?.sub ?? null,
      ...parsed.data,
    })

    return NextResponse.json(result, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Checkout failed'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
