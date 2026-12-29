'use server'

import { after } from 'next/server'
import { z } from 'zod'
import { adminAuth } from './auth'
import { asWorker } from './db'
import { inboxesOn } from './env'
import { TeamError, type Result } from './errors'
import { checkTicket, uploadTicket } from './files'
import { cleanHtml } from './mail-text'
import { MAIL_BUCKET, mailStore, runMail } from './mail-worker'
import { failed, op } from './op'
import { loadPictures } from './pictures'

const id = z.uuid()
const emails = z.array(z.string().trim().toLowerCase().max(254).pipe(z.email())).max(50)
const on = () => {
  if (!inboxesOn()) throw new TeamError('not_found')
}

const draft = z.object({ draft: id, version: z.number().int().nullable(), save: id, lost: z.array(id).max(50), mailbox: id, replyTo: id.nullable(), to: emails, cc: emails, subject: z.string().max(500).transform((s) => s.replace(/[\r\n]+/g, ' ').trim()), body: z.string().max(200000) })

/** The browser picks the id. `lost` names the saves whose answers never came: if one did land, this one continues from it instead of calling it a conflict. */
export const saveDraft = op('mail.write', draft, async (t, d, me) => {
  on()
  if (d.version === null) {
    const [row] = await t`insert into team_mail.draft (id, mailbox_id, author_id, reply_to_id, to_addresses, cc_addresses, subject, body_text, last_save) values (${d.draft}, ${d.mailbox}, ${me.id}, ${d.replyTo}, ${d.to}, ${d.cc}, ${d.subject}, ${d.body}, ${d.save}) on conflict (id) do nothing returning version`
    if (row) return { version: Number(row.version) }
  }
  const [row] = await t`update team_mail.draft set mailbox_id = ${d.mailbox}, to_addresses = ${d.to}, cc_addresses = ${d.cc}, subject = ${d.subject}, body_text = ${d.body}, last_save = ${d.save} where id = ${d.draft} and (version = ${d.version} or last_save = any(${d.lost}::uuid[])) returning version`
  if (!row) throw new TeamError('conflict')
  return { version: Number(row.version) }
})

export const dropDraft = op('mail.write', z.object({ draft: id }), async (t, { draft }) => {
  on()
  await t`delete from team_mail.draft where id = ${draft}`
})

export const sendDraft = op('mail.write', z.object({ draft: id, version: z.number().int(), request: id }), async (t, { draft, version, request }) => {
  on()
  const [row] = await t`select team.send_draft(${draft}::uuid, ${version}, ${request}::uuid) as message`
  after(() => runMail({ seconds: 60 }))
  return { message: row.message as string }
})

export const startMailFile = op('mail.write', z.object({ draft: id, name: z.string().trim().min(1).max(255), mime: z.string().max(200), bytes: z.number().int().min(1).max(20971520) }), async (t, f, me) => {
  on()
  const [row] = await t`select team.start_attachment(${f.draft}::uuid, ${f.name}, ${f.mime || 'application/octet-stream'}, ${f.bytes}) as id`
  const file = row.id as string
  const { data, error } = await adminAuth().storage.from(MAIL_BUCKET).createSignedUploadUrl(`file/${file}`)
  if (error) throw error
  return { file, url: data.signedUrl, ticket: uploadTicket(file, me.id) }
})

export const finishMailFile = op('mail.write', z.object({ file: id, ticket: z.string().max(100) }), async (_t, { file, ticket }, me) => {
  on()
  if (!checkTicket(ticket, file, me.id)) throw new TeamError('not_found')
  const { data, error } = await adminAuth().storage.from(MAIL_BUCKET).info(`file/${file}`)
  const good = !error && (data?.size ?? 0) > 0 && (data?.size ?? 0) <= 20971520
  await asWorker((w) => w`select team_private.finish_upload(${file}::uuid, ${good}, null)`)
  if (!good) throw new TeamError('invalid')
})

export const dropMailFile = op('mail.write', z.object({ file: id }), async (t, { file }) => {
  on()
  await t`select team.drop_attachment(${file}::uuid)`
  after(() => adminAuth().storage.from(MAIL_BUCKET).remove([`file/${file}`]))
})

export const moveThread = op('mail.read', z.object({ thread: id, folder: z.enum(['inbox', 'archive', 'spam']) }), async (t, { thread, folder }) => {
  on()
  await t`select team.move_thread(${thread}::uuid, ${folder})`
})

export const blockSender = op('mail.read', z.object({ thread: id }), async (t, { thread }, me) => {
  on()
  await t`insert into team_mail.blocked_sender (mailbox_id, address, blocked_by)
    select distinct d.mailbox_id, m.from_address, ${me.id}::uuid from team_mail.delivery d join team_mail.message m on m.id = d.message_id where d.thread_id = ${thread} and m.direction = 'in' on conflict do nothing`
  await t`select team.move_thread(${thread}::uuid, 'spam')`
})

export const markMailSeen = op('mail.read', z.object({ messages: z.array(id).max(200) }), async (t, { messages }, me) => {
  on()
  await t`insert into team_mail.seen (message_id, person_id) select x, ${me.id}::uuid from unnest(${messages}::uuid[]) x on conflict do nothing`
})

export const giveMail = op('mail.claim', z.object({ delivery: id, mailbox: id }), async (t, { delivery, mailbox }) => {
  on()
  await t`select team.claim_mail(${delivery}::uuid, ${mailbox}::uuid)`
})

const designKey = op('mail.read', z.object({ message: id }), async (t, { message }) => {
  on()
  const [row] = await t<{ html_key: string | null }[]>`select html_key from team_mail.message where id = ${message}`
  if (!row?.html_key) throw new TeamError('not_found')
  return row.html_key
})

/** The designed version, cleaned now, with pictures fetched by our server. The database is let go before the slow part. */
export async function showDesign(input: { message: string }): Promise<Result<{ html: string }>> {
  const key = await designKey(input)
  if (!key.ok) return key
  try {
    let html = (await mailStore().get(key.data)).toString('utf8')
    if (html.length > 3_000_000) html = html.replace(/data:image\/[a-z]+;base64,[a-z\d+/=\s]+/gi, '')
    const { pictures } = cleanHtml(html)
    const embedded = await loadPictures(pictures, Math.max(0, 3_600_000 - html.length))
    return { ok: true, data: { html: cleanHtml(html, embedded).html } }
  } catch (error) {
    return failed(error, 'showDesign')
  }
}
