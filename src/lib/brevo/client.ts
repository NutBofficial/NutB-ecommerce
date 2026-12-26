import type { RowDataPacket } from 'mysql2/promise'
import { queryOne } from '@/lib/db/query'
import { logEmailDelivery } from '@/repositories/notification.repository'

export function isBrevoConfigured(): boolean {
  return Boolean(process.env.BREVO_API_KEY?.trim() && process.env.BREVO_SENDER_EMAIL?.trim())
}

function wrapNutbEmailHtml(title: string, bodyHtml: string): string {
  return `
  <!doctype html>
  <html>
    <body style="margin:0;padding:0;background:#faf7ee;font-family:Arial,sans-serif;color:#101046;">
      <table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e0d0;">
              <tr>
                <td style="background:#ffc928;padding:20px 24px;text-align:left;">
                  <strong style="font-size:24px;letter-spacing:1px;color:#101046;">NUTB</strong>
                  <span style="display:block;font-size:12px;color:#101046;font-weight:bold;">Go nuts. Stay golden. · Crafted in Kerala</span>
                </td>
              </tr>
              <tr>
                <td style="padding:28px 24px;">
                  <h2 style="margin:0 0 12px 0;color:#0b30cd;">${title}</h2>
                  ${bodyHtml}
                </td>
              </tr>
              <tr>
                <td style="background:#101046;color:#ffffff;padding:16px 24px;font-size:12px;">
                  © ${new Date().getFullYear()} NUTB · Honey-infused nuts and seeds crafted in Kerala.
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>`
}

function interpolateTemplate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => vars[key] ?? '')
}

export async function sendTransactionalEmail(input: {
  templateKey: string
  toEmail: string
  toName?: string
  orderId?: number | null
  fallbackSubject: string
  fallbackTitle: string
  fallbackBodyHtml: string
  variables?: Record<string, string>
}) {
  const vars = input.variables ?? {}
  let subject = input.fallbackSubject
  let innerHtml = input.fallbackBodyHtml

  try {
    const tpl = await queryOne<
      RowDataPacket & { subject: string; html_body: string; is_active: number }
    >('SELECT subject, html_body, is_active FROM email_templates WHERE template_key = ? LIMIT 1', [
      input.templateKey,
    ])

    if (tpl && tpl.is_active) {
      subject = interpolateTemplate(tpl.subject, vars)
      innerHtml = interpolateTemplate(tpl.html_body, vars)
    } else {
      subject = interpolateTemplate(subject, vars)
      innerHtml = interpolateTemplate(innerHtml, vars)
    }
  } catch {
    subject = interpolateTemplate(subject, vars)
    innerHtml = interpolateTemplate(innerHtml, vars)
  }

  const htmlContent = wrapNutbEmailHtml(input.fallbackTitle, innerHtml)

  if (!isBrevoConfigured()) {
    await logEmailDelivery({
      templateKey: input.templateKey,
      recipientEmail: input.toEmail,
      subject,
      orderId: input.orderId,
      status: 'failed',
      errorMessage: 'Brevo API key or sender email is not configured.',
    }).catch(() => undefined)
    return { sent: false, reason: 'Brevo not configured' }
  }

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': process.env.BREVO_API_KEY!.trim(),
      },
      body: JSON.stringify({
        sender: {
          email: process.env.BREVO_SENDER_EMAIL!.trim(),
          name: process.env.BREVO_SENDER_NAME?.trim() || 'NUTB',
        },
        to: [{ email: input.toEmail, name: input.toName || input.toEmail }],
        subject,
        htmlContent,
      }),
    })

    const data = (await response.json().catch(() => ({}))) as { messageId?: string; message?: string }
    if (!response.ok) {
      await logEmailDelivery({
        templateKey: input.templateKey,
        recipientEmail: input.toEmail,
        subject,
        orderId: input.orderId,
        status: 'failed',
        errorMessage: data.message || `Brevo HTTP ${response.status}`,
      }).catch(() => undefined)
      return { sent: false, reason: data.message || `HTTP ${response.status}` }
    }

    await logEmailDelivery({
      templateKey: input.templateKey,
      recipientEmail: input.toEmail,
      subject,
      orderId: input.orderId,
      providerMessageId: data.messageId ?? null,
      status: 'sent',
    }).catch(() => undefined)

    return { sent: true, messageId: data.messageId }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Brevo request failed'
    await logEmailDelivery({
      templateKey: input.templateKey,
      recipientEmail: input.toEmail,
      subject,
      orderId: input.orderId,
      status: 'failed',
      errorMessage: msg,
    }).catch(() => undefined)
    return { sent: false, reason: msg }
  }
}
