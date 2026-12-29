import 'server-only'
import { MAIL_DOMAIN } from './env'
import type { Tx } from './db'
import type { Member } from './session'

export type Box = { id: string; address: string; kind: 'personal' | 'shared'; mine: boolean; status: string; can_send: boolean; unread: number }
export const VIEWS = ['sent', 'archive', 'spam', 'drafts', 'unclaimed'] as const
export type View = (typeof VIEWS)[number]
export type Item = { id: string; href: string; who: string; subject: string; at: Date; unread: boolean; files: boolean; address: string }

export const loadBoxes = (t: Tx, me: Member) => t<Box[]>`
  select b.id, b.address, b.kind, b.holder_id is not distinct from ${me.id}::uuid as mine, b.status, a.can_send,
    (select count(distinct d.thread_id)::int from team_mail.delivery d where d.mailbox_id = b.id and d.folder = 'inbox'
      and not exists (select 1 from team_mail.seen s where s.message_id = d.message_id and s.person_id = ${me.id})) as unread
  from team.mailbox b join team.mailbox_access a on a.mailbox_id = b.id and a.person_id = ${me.id}
  where b.status <> 'archived' order by (b.holder_id is not distinct from ${me.id}::uuid) desc, b.kind, b.address`

const PAGE = 40

export async function loadList(t: Tx, me: Member, box: string | null, view: View | null, find: string, before: Date | null): Promise<{ items: Item[]; more: Date | null }> {
  const until = before ?? new Date(Date.now() + 60000)
  let rows: (Omit<Item, 'href'> & { reply_thread?: string | null })[]
  if (view === 'unclaimed')
    rows = await t`select d.id, coalesce(m.from_name, m.from_address) as who, m.subject, d.created_at as at, true as unread, d.address,
        exists (select 1 from team_mail.attachment a where a.message_id = m.id) as files
      from team_mail.delivery d join team_mail.message m on m.id = d.message_id where d.mailbox_id is null and d.created_at < ${until} order by d.created_at desc limit ${PAGE}`
  else if (view === 'drafts')
    rows = await t`select d.id, coalesce(nullif(array_to_string(d.to_addresses, ', '), ''), '') as who, d.subject, d.updated_at as at, false as unread, b.address,
        exists (select 1 from team_mail.attachment a where a.draft_id = d.id) as files,
        (select x.thread_id from team_mail.delivery x where x.message_id = d.reply_to_id and x.thread_id is not null limit 1) as reply_thread
      from team_mail.draft d join team.mailbox b on b.id = d.mailbox_id where d.author_id = ${me.id} and d.updated_at < ${until} order by d.updated_at desc limit ${PAGE}`
  else {
    const folder = view ?? 'inbox'
    rows = await t`select h.id, case when l.direction = 'out' then coalesce(nullif(array_to_string(l.to_addresses, ', '), ''), '') else coalesce(l.from_name, l.from_address) end as who,
        coalesce(nullif(h.subject, ''), l.subject) as subject, l.at, b.address, l.files,
        exists (select 1 from team_mail.delivery d where d.thread_id = h.id and d.folder <> 'sent' and not exists (select 1 from team_mail.seen s where s.message_id = d.message_id and s.person_id = ${me.id})) as unread
      from team_mail.thread h join team.mailbox b on b.id = h.mailbox_id
      cross join lateral (select m.direction, m.from_name, m.from_address, m.to_addresses, m.subject, d.created_at as at, exists (select 1 from team_mail.attachment a where a.message_id = m.id) as files
        from team_mail.delivery d join team_mail.message m on m.id = d.message_id where d.thread_id = h.id and (d.folder = ${folder} or ${find !== ''}) order by d.created_at desc limit 1) l
      where (${box}::uuid is null or h.mailbox_id = ${box}::uuid) and l.at < ${until}
        and (${find} = '' or exists (select 1 from team_mail.delivery d join team_mail.message m on m.id = d.message_id
          where d.thread_id = h.id and (m.search @@ websearch_to_tsquery('simple', ${find}) or m.from_address = lower(${find}) or m.from_name ilike ${`%${find.replace(/[\\%_]/g, '\\$&')}%`})))
      order by l.at desc limit ${PAGE}`
  }
  const items = rows.map((r) => ({ ...r, href: view === 'unclaimed' ? `/team/inbox/unclaimed/${r.id}` : view === 'drafts' ? (r.reply_thread ? `/team/inbox/${r.reply_thread}` : `/team/inbox/new?draft=${r.id}`) : `/team/inbox/${r.id}` }))
  return { items, more: rows.length === PAGE ? rows[rows.length - 1].at : null }
}

export type FileRow = { id: string; name: string; bytes: number }
export type Mail = {
  id: string
  delivery: string
  direction: 'in' | 'out'
  from: string
  from_name: string | null
  reply_to: string[]
  to: string[]
  cc: string[]
  subject: string
  body: string
  designed: boolean
  at: Date
  address: string
  folder: string
  seen: boolean
  state: string | null
  sender: 'ok' | 'unsure' | 'pretends'
  files: FileRow[]
}

/** Every message of one thread, or the one unclaimed delivery. */
export const loadMessages = (t: Tx, me: Member, where: { thread: string } | { delivery: string }) => t<Mail[]>`
  select m.id, d.id as delivery, m.direction, m.from_address as from, m.from_name, m.reply_to, m.to_addresses as to, m.cc_addresses as cc, m.subject, left(m.body_text, 200000) as body,
    m.html_key is not null as designed, d.created_at as at, d.address, d.folder, o.state,
    exists (select 1 from team_mail.seen s where s.message_id = m.id and s.person_id = ${me.id}) as seen,
    case when m.direction = 'out' or m.from_address like ${`%@${MAIL_DOMAIN}`} and m.sender_check ->> 'dmarc' = 'pass' then 'ok'
      when m.from_address like ${`%@${MAIL_DOMAIN}`} or exists (select 1 from team.person p where lower(p.full_name) = lower(m.from_name)) then 'pretends'
      when m.sender_check ->> 'dmarc' = 'fail' or coalesce(m.sender_check ->> 'spf', '') <> 'pass' and coalesce(m.sender_check ->> 'dkim', '') <> 'pass' then 'unsure' else 'ok' end as sender,
    coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'name', a.name, 'bytes', a.bytes) order by a.name) from team_mail.attachment a where a.message_id = m.id), '[]') as files
  from team_mail.delivery d join team_mail.message m on m.id = d.message_id left join team_mail.outbox o on o.message_id = m.id
  where ${'thread' in where ? t`d.thread_id = ${where.thread}` : t`d.id = ${where.delivery} and d.mailbox_id is null`} order by d.created_at, d.id limit 200`

export type Draft = { id: string; version: number; mailbox: string; reply_to: string | null; to: string[]; cc: string[]; subject: string; body: string; files: FileRow[] }
export const loadDraft = async (t: Tx, me: Member, where: { draft: string } | { replies: string[] }): Promise<Draft | null> => {
  const [d] = await t<Draft[]>`select d.id, d.version, d.mailbox_id as mailbox, d.reply_to_id as reply_to, d.to_addresses as to, d.cc_addresses as cc, d.subject, d.body_text as body,
      coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'name', a.name, 'bytes', a.bytes) order by a.name) from team_mail.attachment a where a.draft_id = d.id), '[]') as files
    from team_mail.draft d where d.author_id = ${me.id} and ${'draft' in where ? t`d.id = ${where.draft}` : t`d.reply_to_id = any(${where.replies}::uuid[])`} order by d.updated_at desc limit 1`
  return d ?? null
}
