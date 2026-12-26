import { NextRequest, NextResponse } from 'next/server'
import { resetPasswordSchema } from '@/lib/validation/schemas'
import { hashPassword, hashToken } from '@/lib/auth/password'
import {
  consumePasswordResetToken,
  findUserById,
  findValidPasswordResetToken,
  updateUserPassword,
} from '@/repositories/user.repository'
import { sendTransactionalEmail } from '@/lib/brevo/client'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = resetPasswordSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid reset request' },
        { status: 400 }
      )
    }

    const tokenHash = hashToken(parsed.data.token)
    const tokenRecord = await findValidPasswordResetToken(tokenHash)
    if (!tokenRecord) {
      return NextResponse.json({ error: 'Reset link is invalid or has expired.' }, { status: 400 })
    }

    const newHash = await hashPassword(parsed.data.password)
    await updateUserPassword(tokenRecord.user_id, newHash)
    await consumePasswordResetToken(tokenRecord.id)

    const user = await findUserById(tokenRecord.user_id)
    if (user) {
      await sendTransactionalEmail({
        templateKey: 'password_reset_confirmation',
        toEmail: user.email,
        toName: user.name,
        fallbackSubject: 'Your NUTB password has been updated',
        fallbackTitle: 'Password Updated',
        fallbackBodyHtml: '<p>Your NUTB account password was successfully updated.</p>',
      }).catch(() => undefined)
    }

    return NextResponse.json({ message: 'Password updated successfully. You can now log in.' })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Password reset failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
