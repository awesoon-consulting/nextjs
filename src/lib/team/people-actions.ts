'use server'

import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { ROLES } from './can'
import { LANGUAGES, inboxesOn } from './env'
import { TeamError } from './errors'
import { op } from './op'
import { hashToken, inviteToken } from './token'

const id = z.uuid()
const localPart = z.string().trim().toLowerCase().regex(/^[a-z0-9]([a-z0-9]|[.-](?=[a-z0-9])){1,39}$/)
const NOTIFY = { notify: true }

export const checkAddress = op('people.edit', z.object({ address: localPart, shared: z.boolean() }), async (t, { address, shared }) => {
  const [row] = await t<{ state: 'free' | 'taken' | 'reserved' }[]>`select team.address_state(${address}, ${shared}) as state`
  return row
})

export const invitePerson = op(
  'people.edit',
  z.object({
    name: z.string().trim().min(1).max(120),
    title: z.string().trim().max(120).optional(),
    email: z.string().trim().toLowerCase().max(254).pipe(z.email()).refine((v) => !v.endsWith('@awesoontechnologies.com')),
    role: z.enum(ROLES),
    language: z.enum(LANGUAGES),
    address: localPart.nullable(),
  }),
  async (t, input) => {
    const person = randomUUID()
    await t`select team.create_invite(${person}::uuid, ${input.name}, ${input.title || null}, ${input.email}, ${input.role}, ${input.language}, ${inboxesOn() ? input.address : null}, ${hashToken(inviteToken(person, 1))})`
    return { person }
  },
  NOTIFY,
)

export const resendInvite = op('people.edit', z.object({ person: id }), async (t, { person }) => {
  const [invite] = await t`select sent_count from team.invite where person_id = ${person}`
  if (!invite) throw new TeamError('not_found')
  const count = Number(invite.sent_count) + 1
  if (count > 10) throw new TeamError('limited')
  await t`select team.resend_invite(${person}::uuid, ${count}, ${hashToken(inviteToken(person, count))})`
}, NOTIFY)

export const cancelInvite = op('people.edit', z.object({ person: id }), async (t, { person }) => {
  await t`select team.cancel_invite(${person}::uuid)`
})

export const setRole = op('people.edit', z.object({ person: id, role: z.enum(ROLES) }), async (t, { person, role }) => {
  await t`select team.set_role(${person}::uuid, ${role})`
}, NOTIFY)

export const setPaused = op('people.edit', z.object({ person: id, paused: z.boolean() }), async (t, { person, paused }) => {
  await t`select team.set_paused(${person}::uuid, ${paused})`
})

export const removePerson = op('people.edit', z.object({ person: id, mailTo: id, workTo: id }), async (t, { person, mailTo, workTo }) => {
  await t`select team.remove_person(${person}::uuid, ${mailTo}::uuid, ${workTo}::uuid)`
}, NOTIFY)

export const createInbox = op('people.edit', z.object({ person: id, address: localPart }), async (t, { person, address }) => {
  if (!inboxesOn()) throw new TeamError('not_found')
  await t`select team.create_mailbox(${person}::uuid, ${address})`
}, NOTIFY)

export const createSharedInbox = op('settings.edit', z.object({ address: localPart, reader: id }), async (t, { address, reader }) => {
  if (!inboxesOn()) throw new TeamError('not_found')
  await t`select team.create_shared_mailbox(${address}, ${reader}::uuid)`
})

export const shareInbox = op('settings.edit', z.object({ mailbox: id, person: id, on: z.boolean() }), async (t, { mailbox, person, on }) => {
  if (on) await t`select team.share_mailbox(${mailbox}::uuid, ${person}::uuid, true)`
  else await t`select team.unshare_mailbox(${mailbox}::uuid, ${person}::uuid)`
})

export const handOverInbox = op('people.edit', z.object({ mailbox: id, to: id }), async (t, { mailbox, to }) => {
  await t`select team.hand_over_mailbox(${mailbox}::uuid, ${to}::uuid)`
}, NOTIFY)

export const setInboxPaused = op('people.edit', z.object({ mailbox: id, paused: z.boolean() }), async (t, { mailbox, paused }) => {
  await t`select team.set_mailbox_status(${mailbox}::uuid, ${paused ? 'paused' : 'active'})`
}, NOTIFY)

export const setProjectMember = op('project.edit', z.object({ project: id, person: id, on: z.boolean() }), async (t, { project, person, on }) => {
  if (on) {
    const [target] = await t`select role from team.person where id = ${person} and status in ('invited', 'active', 'paused')`
    if (target?.role === 'subcontractor' || !target) throw new TeamError('invalid')
    await t`insert into team.project_member (project_id, person_id) values (${project}, ${person}) on conflict do nothing`
  } else {
    // Held, so no task can slip in between the check and the change.
    await t`select 1 from team.project where id = ${project} for update`
    const [open] = await t`select 1 from team.task where project_id = ${project} and ${person}::uuid in (assignee_id, contact_id) and status not in ('done', 'cancelled') limit 1`
    if (open) throw new TeamError('has_tasks')
    await t`delete from team.project_member where project_id = ${project} and person_id = ${person}`
  }
})

export const setSetting = op('settings.edit', z.object({ name: z.enum(['mail_paused', 'dashboard_paused', 'daily_limit']), value: z.number().int().min(0).max(2000) }), async (t, { name, value }) => {
  await t`select team.set_setting(${name}, ${value})`
}, NOTIFY)
