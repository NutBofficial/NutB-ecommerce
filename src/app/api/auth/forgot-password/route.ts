import { NextRequest, NextResponse } from 'next/server'
import { forgotPasswordSchema } from '@/lib/validation/schemas'
import { generateSecureToken, hashToken } from '@/lib/auth/password'
import { createPasswordResetToken, findUserByEmail } from '@/repositories/user.repository'
import { sendTransactionalEmail } from '@/lib/brevo/client'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = forgotPasswordSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 })
    }

    const user = await findUserByEmail(parsed.data.email)
    if (user && user.is_active) {
      const rawToken = generateSecureToken(32)
      const tokenHash = hashToken(rawToken)
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

      await createPasswordResetToken(user.id, tokenHash, expiresAt)

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
      const resetUrl = `${appUrl}/reset-password?token=${rawToken}`

      await sendTransactionalEmail({
        templateKey: 'forgot_password',
        toEmail: user.email,
        toName: user.name,
        fallbackSubject: 'Reset your NUTB password',
        fallbackTitle: 'Reset Your Password',
        fallbackBodyHtml: `<p>Hi {{name}}, click the link below to reset your password (expires in 1 hour):</p><p><a href="{{resetUrl}}">Reset Password</a></p>`,
        variables: { name: user.name, resetUrl },
      }).catch(() => undefined)
    }

    // Always return generic success to prevent email enumeration
    return NextResponse.json({
      message: 'If an account exists for that email, a password reset link has been sent.',
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Request failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
