export type Email = {
  from: string
  to: string | string[]
  cc?: string[]
  bcc?: string[]
  attachments?: { filename: string; content: string; content_type?: string }[]
  subject: string
  text: string
  html?: string
  replyTo?: string
  idempotencyKey: string
  headers?: Record<string, string>
}
// definite: Resend refused the email, so it was not sent. Otherwise (timeout, network, 5xx) it may have gone out.
export type SendResult = { ok: true; id?: string } | { ok: false; error: string; definite: boolean }

export async function sendEmail(apiKey: string, email: Email, fetchImpl: typeof fetch = fetch): Promise<SendResult> {
  try {
    const res = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': email.idempotencyKey },
      body: JSON.stringify({
        from: email.from,
        to: [email.to].flat(),
        ...(email.cc?.length ? { cc: email.cc } : {}),
        ...(email.bcc?.length ? { bcc: email.bcc } : {}),
        ...(email.attachments?.length ? { attachments: email.attachments } : {}),
        subject: email.subject,
        text: email.text,
        ...(email.html ? { html: email.html } : {}),
        ...(email.replyTo ? { reply_to: email.replyTo } : {}),
        ...(email.headers ? { headers: email.headers } : {}),
      }),
      signal: AbortSignal.timeout(email.attachments?.length ? 45000 : 8000),
    })
    if (res.ok) return { ok: true, id: ((await res.json().catch(() => null)) as { id?: string } | null)?.id }
    if (res.status === 409) {
      const name = ((await res.json().catch(() => ({}))) as { name?: unknown }).name
      // invalid_idempotent_request: an earlier request with this key completed, so the email went out then.
      // concurrent_idempotent_requests and anything else: the outcome is not known yet.
      if (name === 'invalid_idempotent_request') return { ok: true }
      return { ok: false, error: `resend 409 ${typeof name === 'string' ? name : 'unknown'}`, definite: false }
    }
    if (res.status === 429) return { ok: false, error: `resend 429 ${((await res.json().catch(() => null)) as { name?: string } | null)?.name ?? ''}`.trim(), definite: true }
    return { ok: false, error: `resend ${res.status}`, definite: res.status >= 400 && res.status < 500 }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.name : 'send failed', definite: false }
  }
}

export function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}
