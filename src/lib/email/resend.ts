export type Email = {
  from: string
  to: string
  subject: string
  text: string
  html?: string
  replyTo?: string
  idempotencyKey: string
  headers?: Record<string, string>
}
// definite: Resend refused the email, so it was not sent. Otherwise (timeout, network, 5xx) it may have gone out.
export type SendResult = { ok: true } | { ok: false; error: string; definite: boolean }

export async function sendEmail(apiKey: string, email: Email, fetchImpl: typeof fetch = fetch): Promise<SendResult> {
  try {
    const res = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': email.idempotencyKey },
      body: JSON.stringify({
        from: email.from,
        to: [email.to],
        subject: email.subject,
        text: email.text,
        ...(email.html ? { html: email.html } : {}),
        ...(email.replyTo ? { reply_to: email.replyTo } : {}),
        ...(email.headers ? { headers: email.headers } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    })
    // 409 means this idempotency key was already used, so the email went out on an earlier attempt.
    if (res.ok || res.status === 409) return { ok: true }
    return { ok: false, error: `resend ${res.status}`, definite: res.status >= 400 && res.status < 500 }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.name : 'send failed', definite: false }
  }
}

export function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}
