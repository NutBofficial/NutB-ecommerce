import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryRows } from '@/lib/db/query'

export async function createAdminNotification(input: {
  title: string
  message: string
  linkUrl?: string | null
  channel?: 'in_app' | 'email' | 'whatsapp'
}) {
  await executeSql(
    `INSERT INTO notifications (recipient_type, channel, title, message, link_url)
     VALUES ('admin', ?, ?, ?, ?)`,
    [input.channel ?? 'in_app', input.title, input.message, input.linkUrl ?? null]
  )
}

export async function logWhatsAppMessage(input: {
  orderId?: number | null
  orderReference?: string | null
  recipientPhone: string
  direction: 'outbound_admin' | 'outbound_customer' | 'inbound_webhook'
  messageType: string
  messageBody: string
  providerMessageId?: string | null
  status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed'
  errorMessage?: string | null
  responsePayload?: Record<string, unknown> | null
}) {
  await executeSql(
    `INSERT INTO whatsapp_order_logs
      (order_id, order_reference, recipient_phone, direction, message_type, message_body, provider_message_id, status, error_message, response_payload)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.orderId ?? null,
      input.orderReference ?? null,
      input.recipientPhone,
      input.direction,
      input.messageType,
      input.messageBody,
      input.providerMessageId ?? null,
      input.status,
      input.errorMessage ?? null,
      input.responsePayload ? JSON.stringify(input.responsePayload) : null,
    ]
  )
}

export async function listWhatsAppLogs(limit = 100) {
  return queryRows<RowDataPacket[]>(
    'SELECT * FROM whatsapp_order_logs ORDER BY created_at DESC LIMIT ?',
    [limit]
  )
}

export async function logEmailDelivery(input: {
  templateKey?: string | null
  recipientEmail: string
  subject: string
  orderId?: number | null
  providerMessageId?: string | null
  status: 'queued' | 'sent' | 'failed'
  errorMessage?: string | null
}) {
  await executeSql(
    `INSERT INTO email_logs (template_key, recipient_email, subject, order_id, provider_message_id, status, error_message)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      input.templateKey ?? null,
      input.recipientEmail,
      input.subject,
      input.orderId ?? null,
      input.providerMessageId ?? null,
      input.status,
      input.errorMessage ?? null,
    ]
  )
}
