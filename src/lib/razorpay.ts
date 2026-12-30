import crypto from 'node:crypto'
import Razorpay from 'razorpay'

export function isRazorpayConfigured(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim())
}

export function getRazorpayClient(): Razorpay {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim()
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim()
  if (!keyId || !keySecret) {
    throw new Error('Razorpay credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured.')
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret })
}

export async function createRazorpayOrder(input: {
  amountInr: number
  receipt: string
  notes?: Record<string, string>
}) {
  const client = getRazorpayClient()
  const amountPaise = Math.round(input.amountInr * 100)
  return client.orders.create({
    amount: amountPaise,
    currency: 'INR',
    receipt: input.receipt,
    notes: input.notes,
  })
}

export function verifyRazorpayPaymentSignature(input: {
  razorpayOrderId: string
  razorpayPaymentId: string
  razorpaySignature: string
}): boolean {
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim()
  if (!keySecret) return false
  const body = `${input.razorpayOrderId}|${input.razorpayPaymentId}`
  const expected = crypto.createHmac('sha256', keySecret).update(body).digest('hex')
  const expectedBuf = Buffer.from(expected, 'utf8')
  const receivedBuf = Buffer.from(input.razorpaySignature, 'utf8')
  if (expectedBuf.length !== receivedBuf.length) return false
  return crypto.timingSafeEqual(expectedBuf, receivedBuf)
}

export function verifyRazorpayWebhookSignature(rawBody: string, signature: string | null): boolean {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim()
  if (!webhookSecret || !signature) return false
  const expected = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex')
  const expectedBuf = Buffer.from(expected, 'utf8')
  const receivedBuf = Buffer.from(signature, 'utf8')
  if (expectedBuf.length !== receivedBuf.length) return false
  return crypto.timingSafeEqual(expectedBuf, receivedBuf)
}

export async function fetchRazorpayPayment(razorpayPaymentId: string) {
  const client = getRazorpayClient()
  return client.payments.fetch(razorpayPaymentId)
}

export function assertValidCapturedRazorpayPayment(input: {
  expectedOrderId: string
  expectedAmountInr: number
  payment: {
    id?: string
    order_id?: string | null
    status?: string
    amount?: number | string
    currency?: string
  }
}) {
  if (input.payment.order_id !== input.expectedOrderId) {
    throw new Error('Razorpay payment order ID does not match.')
  }
  if (input.payment.status !== 'captured') {
    throw new Error(`Razorpay payment is not captured (status: ${input.payment.status || 'unknown'}).`)
  }
  if (input.payment.currency !== 'INR') {
    throw new Error(`Invalid payment currency: ${input.payment.currency || 'unknown'}.`)
  }
  const expectedPaise = Math.round(Number(input.expectedAmountInr) * 100)
  const actualPaise = Number(input.payment.amount)
  if (!Number.isFinite(actualPaise) || actualPaise !== expectedPaise) {
    throw new Error(`Payment amount mismatch: expected ${expectedPaise} paise, got ${actualPaise}.`)
  }
}

export async function createRazorpayRefund(input: {
  razorpayPaymentId: string
  amountInr: number
  notes?: Record<string, string>
}) {
  const client = getRazorpayClient()
  return client.payments.refund(input.razorpayPaymentId, {
    amount: Math.round(input.amountInr * 100),
    notes: input.notes,
  })
}

