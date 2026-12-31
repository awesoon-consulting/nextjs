import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import en from '../../../messages/team/en.json'
import es from '../../../messages/team/es.json'
import fr from '../../../messages/team/fr.json'
import { can, OPERATIONS, type Operation } from '../../../src/lib/team/can'
import { teamCopy } from '../../../src/lib/team/copy'
import { noticeEmail, codeEmail, type Facts } from '../../../src/lib/team/emails'
import { addDays, csv, dueLabel, mondayOf, today } from '../../../src/lib/team/format'
import { sendNotices } from '../../../src/lib/team/notices'
import type { Email, SendResult } from '../../../src/lib/email/resend'

process.env.TEAM_TOKEN_SECRET = 'test'

type Tree = { [key: string]: string | Tree }
const flat = (tree: Tree, path = ''): [string, string][] => Object.entries(tree).flatMap(([k, v]) => (typeof v === 'string' ? [[path + k, v] as [string, string]] : flat(v, `${path}${k}.`)))
const names = (text: string) => [...new Set([...text.matchAll(/(?<!(?:one|other|=\d) )\{(\w+)[,}]/g)].map((m) => m[1]))].sort()
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : [join(dir, f.name)]))
const text = (path: string) => readFileSync(path, 'utf8')

test('the three languages have the same keys and values to fill in', () => {
  const base = flat(en)
  for (const other of [fr, es]) {
    const map = new Map(flat(other))
    assert.deepEqual([...map.keys()], base.map(([k]) => k))
    for (const [key, value] of base) assert.deepEqual(names(map.get(key)!), names(value), key)
  }
})

test('who may start what', () => {
  const allowed = (role: 'owner' | 'staff' | 'subcontractor') => (Object.keys(OPERATIONS) as Operation[]).filter((o) => can(role, o))
  assert.deepEqual(allowed('subcontractor'), ['home.read', 'me.read', 'me.edit', 'task.read', 'task.answer', 'file.read', 'file.add', 'time.own', 'mail.read', 'mail.write'])
  assert.deepEqual(allowed('staff').filter((o) => !can('subcontractor', o)), ['task.edit', 'project.read', 'directory.read', 'lead.read', 'lead.edit'])
  assert.equal(allowed('owner').length, Object.keys(OPERATIONS).length)
})

test('no open doors: every page, file route and action checks who is asking', () => {
  for (const page of files('app/team/(desk)').filter((f) => f.endsWith('page.tsx'))) assert.match(text(page), /await (read|requireMember)\(\s*'/, page)
  for (const route of files('app/team/api')) assert.match(text(route), /download\('|loadMember\(\)/, route)
  const mail = text('src/lib/team/mail-actions.ts')
  assert.match(mail.split('export async function showDesign')[1], /^.*\n  const key = await designKey\(input\)\n  if \(!key.ok\) return key\n/)
  assert.match(mail, /const designKey = op\('mail.read'/)
  for (const file of ['people-actions.ts', 'work-actions.ts', 'mail-actions.ts']) {
    const source = text(`src/lib/team/${file}`)
    for (const [, name, start] of source.matchAll(/^export (?:const|async function) (\w+)(?: = )?(.{0,3})/gm)) if (name !== 'showDesign') assert.equal(start, 'op(', `${file} ${name}`)
  }
  const door = text('src/lib/team/door-actions.ts').split(/^export async function /m).slice(1)
  for (const part of door) if (!part.startsWith('pickDoorLanguage')) assert.match(part, /await guard\(\)/, part.slice(0, 30))
})

test('dates stay on their day', () => {
  assert.equal(today('America/Vancouver', new Date('2026-12-29T07:59:00Z')), '2026-12-28')
  assert.equal(mondayOf('2027-01-03'), '2026-12-28')
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  const t = teamCopy('en')
  assert.deepEqual(['2026-12-26', '2026-12-28', '2026-12-29', '2027-01-20'].map((d) => dueLabel(t, 'en', d, '2026-12-28')?.text), ['Late by 2 days', 'Due today', 'Due tomorrow', 'Due January 20'])
})

test('a spreadsheet never runs what someone typed', () => {
  assert.equal(csv([['=1+1', 'a"b', null, 6.5]]), '\uFEFF"\'=1+1","a""b","","6.5"\r\n')
})

const task = { title: 'Set <b>up</b>', due_on: '2026-12-30', steps: 3, steps_open: 1, from: 'Maya', contact: 'Maya' }
const facts: Facts = { first_name: 'Luis', at: '2026-12-28T17:00:00Z', time_zone: 'America/Vancouver', invited_by: 'Ray', expires_at: '2027-01-04T17:00:00Z', address: 'luis@awesoontechnologies.com', role: 'staff', new_owner: 'Daniel', from: 'Ray', week: '2026-12-21', minutes: 1170, count: 2, unclaimed: 1, invites: 1, sent_today: 255, daily_limit: 300 }
const KINDS: [string, Partial<Facts>?][] = [
  ['invite'], ['invite', { role: 'owner' }], ['invite', { role: 'subcontractor' }], ['invite_reminder'], ['inbox_ready'], ['inbox_paused'], ['new_device'], ['level_changed'], ['level_changed', { role: 'owner' }], ['level_changed', { role: 'subcontractor' }],
  ['access_ended'], ['owner_added'], ['handed_over', { tasks: 3, leads: 1, addresses: ['maya@awesoontechnologies.com'] }], ['sending_paused'], ['mail_stuck'], ['new_mail'], ['task_given', { tasks: [task] }], ['task_given', { tasks: [task, task] }], ['task_message', { tasks: [task] }],
  ['task_due', { tasks: [task] }], ['task_review', { tasks: [task] }], ['hours_reminder'], ['hours_approved'], ['hours_question'], ['lead_given'], ['owner_morning'],
]

test('every email is written in every language, with its picture and nothing left blank', () => {
  for (const language of ['en', 'fr', 'es'] as const) {
    for (const [kind, more] of KINDS) {
      const mail = noticeEmail(kind, language, { ...facts, ...more }, '/join?t=x')
      assert.ok(mail, `${kind} ${language}`)
      const all = `${mail.subject} ${mail.html} ${mail.text}`
      assert.doesNotMatch(mail.html, /<b>up/, 'typed text is not run as HTML')
      assert.doesNotMatch(all, /undefined|null|NaN|email\.\w+|\{\w+\}/, `${kind} ${language}`)
      assert.doesNotMatch(mail.subject, /[\r\n]/)
      for (const [, picture] of mail.html.matchAll(/images\/team\/mail\/([\w-]+)\.png/g)) assert.ok(readdirSync('public/images/team/mail').includes(`${picture}.png`), picture)
    }
    assert.match(codeEmail(language, '12345678').text, /1234 ?5678/)
  }
})

function fakes(notices: Record<string, unknown>[], send: (email: Email) => SendResult) {
  const queue = [...notices]
  const done: unknown[][] = []
  const sent: Email[] = []
  const t = (async (parts: TemplateStringsArray, ...values: unknown[]) => {
    const sql = parts.join('?')
    if (sql.includes('next_notice')) return queue.splice(0, 1)
    if (sql.includes('notice_facts')) return [{ facts: notices.find((n) => n.notice_id === values[0])!.facts }]
    if (sql.includes('finish_notice')) done.push(values)
    return []
  }) as never
  return { done, sent, deps: { work: <T,>(run: (t: never) => Promise<T>) => run(t), send: async (email: Email) => (sent.push(email), send(email)) } }
}
const notice = (id: string, kind: string, more = {}) => ({ notice_id: id, kind, email: `${id}@example.com`, language: 'en', role: 'staff', items: ['1'], facts, ...more })

test('one broken email never holds up the next one', async () => {
  const f = fakes([notice('a', 'task_given', { facts: { ...facts, time_zone: 'Nowhere/Bad', tasks: [task] } }), notice('b', 'hours_approved'), notice('c', 'new_mail', { facts: null })], () => ({ ok: true, id: 'r' }))
  const report = await sendNotices({}, f.deps)
  assert.equal(f.done.length, 3)
  assert.ok(f.sent.some((m) => m.to === 'b@example.com' && m.idempotencyKey === 'b'))
  assert.equal(report.sent + report.skipped, 3)
})

test('a busy mail service means try again, a bad address means stop', async () => {
  const f = fakes([notice('a', 'hours_approved'), notice('b', 'hours_approved')], (m) => (m.to === 'a@example.com' ? { ok: false, error: 'resend 429', definite: true } : { ok: false, error: 'resend 422', definite: true }))
  await sendNotices({}, f.deps)
  assert.deepEqual(f.done.map((d) => d[1]), ['unknown', 'refused'])
})

test('an invite sent again says it replaces the earlier ones, in every language', async () => {
  const words = { en: /updated.*replaces/, fr: /à jour.*remplace/, es: /actualizada.*Reemplaza/ }
  for (const language of ['en', 'fr', 'es'] as const) {
    for (const role of ['owner', 'staff', 'subcontractor']) {
      const again = { language, role, facts: { ...facts, role: undefined, person_id: 'p' } }
      const f = fakes([notice('a', 'invite', again), notice('b', 'invite', { ...again, items: ['2'] })], () => ({ ok: true, id: 'r' }))
      await sendNotices({}, f.deps)
      assert.doesNotMatch(f.sent[0].subject, words[language])
      assert.match(f.sent[1].subject, words[language])
    }
  }
})
