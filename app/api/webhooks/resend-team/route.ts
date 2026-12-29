import { after } from 'next/server'
import { asWorker } from '@/src/lib/team/db'
import { mailRuns, need } from '@/src/lib/team/env'
import { webhookOk } from '@/src/lib/team/mail-text'
import { runMail, wanted } from '@/src/lib/team/mail-worker'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 120

// Saves the news and answers at once. Anything but a 200 makes Resend tell us again.
export async function POST(request: Request) {
  if (!mailRuns()) return new Response('Not found', { status: 404 })
  const body = await request.text()
  if (!webhookOk(request.headers, body, need('RESEND_WEBHOOK_SECRET'))) return new Response('Bad signature', { status: 400 })
  const { type, data } = JSON.parse(body) as { type: string; data: { email_id: string; message_id?: string } }
  if (!wanted(type)) return Response.json({ ok: true })
  const key = type === 'email.received' ? `received:${data.email_id}` : `svix:${request.headers.get('svix-id')}`
  await asWorker((t) => t`select team_private.add_event(${key}, ${type}, ${data.email_id}, ${t.json({ message_id: data.message_id ?? null })})`)
  after(() => runMail({ seconds: 60 }))
  return Response.json({ ok: true })
}
