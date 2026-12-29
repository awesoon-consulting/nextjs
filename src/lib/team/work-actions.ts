'use server'

import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { createLeadStore } from '@/src/lib/leads/store'
import { adminAuth } from './auth'
import { asWorker } from './db'
import { LANGUAGES } from './env'
import { TeamError } from './errors'
import { FILE_BUCKET, MAX_FILE_BYTES, uploadTicket, checkTicket } from './files'
import { op } from './op'
import { limit } from './signin'
import { limitKey } from './token'

const id = z.uuid()
const day = z.iso.date()
const text = (max: number) => z.string().trim().min(1).max(max)
const NOTIFY = { notify: true }

export const createProject = op('project.edit', z.object({ name: text(160), outside: z.string().trim().max(160).optional(), client: z.string().trim().max(160).optional(), due: day.nullable(), people: z.array(id).max(50) }), async (t, input) => {
  const [project] = await t`insert into team.project (name, outside_name, due_on) values (${input.name}, ${input.outside || null}, ${input.due}) returning id`
  await t`insert into team.project_private (project_id, client_name) values (${project.id}, ${input.client || null})`
  for (const person of input.people) await t`insert into team.project_member (project_id, person_id) values (${project.id}, ${person})`
  return { project: project.id as string }
})

export const setProjectStatus = op('project.edit', z.object({ project: id, status: z.enum(['active', 'paused', 'done', 'archived']) }), async (t, { project, status }) => {
  const rows = await t`update team.project set status = ${status} where id = ${project} returning id`
  if (!rows.length) throw new TeamError('not_found')
})

export const createTask = op(
  'task.edit',
  z.object({ project: id, title: text(200), body: z.string().trim().max(5000).optional(), assignee: id.nullable(), due: day.nullable(), steps: z.array(text(200)).max(30) }),
  async (t, input, me) => {
    const contact = input.assignee && input.assignee !== me.id ? me.id : null
    const [task] = await t`
      insert into team.task (project_id, title, body, assignee_id, contact_id, due_on, created_by)
      values (${input.project}, ${input.title}, ${input.body || null}, ${input.assignee}, ${contact}, ${input.due}, ${me.id}) returning id`
    for (const [position, title] of input.steps.entries()) await t`insert into team.task_step (task_id, title, position) values (${task.id}, ${title}, ${position})`
    return { task: task.id as string }
  },
  NOTIFY,
)

export const editTask = op(
  'task.edit',
  z.object({ task: id, version: z.number().int(), title: text(200), body: z.string().trim().max(5000).optional(), assignee: id.nullable(), due: day.nullable() }),
  async (t, input, me) => {
    const contact = input.assignee && input.assignee !== me.id ? me.id : null
    const rows = await t`
      update team.task set title = ${input.title}, body = ${input.body || null}, due_on = ${input.due}, assignee_id = ${input.assignee},
        contact_id = case when assignee_id is distinct from ${input.assignee}::uuid then ${contact}::uuid else contact_id end
      where id = ${input.task} and version = ${input.version} returning id`
    if (!rows.length) throw new TeamError('conflict')
  },
  NOTIFY,
)

export const setTaskStatus = op('task.answer', z.object({ task: id, status: z.enum(['todo', 'doing', 'review', 'client', 'done', 'cancelled']) }), async (t, { task, status }, me) => {
  if (me.role === 'subcontractor') {
    await t`select team.set_task_status(${task}::uuid, ${status})`
    return
  }
  const rows = await t`update team.task set status = ${status} where id = ${task} returning id`
  if (!rows.length) throw new TeamError('not_found')
}, NOTIFY)

export const setStep = op('task.answer', z.object({ step: id, done: z.boolean() }), async (t, { step, done }) => {
  await t`select team.set_step(${step}::uuid, ${done})`
})

export const postMessage = op('task.answer', z.object({ task: id, body: text(5000), request: id }), async (t, { task, body, request }, me) => {
  await t`select team.post_task_message(${task}::uuid, ${body}, null, ${request}::uuid)`
  await t`insert into team.task_seen (task_id, person_id) values (${task}, ${me.id}) on conflict (task_id, person_id) do update set seen_at = now()`
})

export const markTaskSeen = op('task.read', z.object({ task: id }), async (t, { task }, me) => {
  await t`insert into team.task_seen (task_id, person_id) values (${task}, ${me.id}) on conflict (task_id, person_id) do update set seen_at = now()`
})

const line = z.object({ project: id, task: id.nullable(), date: day, minutes: z.number().int().min(0).max(1440) })
export const saveWeek = op('time.own', z.object({ week: day, version: z.number().int().min(0), request: id, lines: z.array(line).max(200) }), async (t, { week, version, request, lines }) => {
  const [row] = await t`select team.save_week(${week}::date, ${version}, ${request}::uuid, ${t.json(lines)}) as version`
  return { version: Number(row.version) }
})

export const submitWeek = op('time.own', z.object({ week: day, version: z.number().int().min(0), request: id }), async (t, { week, version, request }) => {
  const [row] = await t`select team.submit_week(${week}::date, ${version}, ${request}::uuid) as version`
  return { version: Number(row.version) }
})

export const decideWeek = op('time.decide', z.object({ sheet: id, version: z.number().int(), approve: z.boolean(), question: z.string().trim().max(1000).optional() }), async (t, { sheet, version, approve, question }) => {
  await t`select team.decide_week(${sheet}::uuid, ${version}, ${approve}, ${question || null})`
}, NOTIFY)

export const startUpload = op('file.add', z.object({ project: id, task: id.nullable(), name: text(255), mime: z.string().max(200), bytes: z.number().int().min(1).max(MAX_FILE_BYTES) }), async (t, input, me) => {
  await limit(limitKey('upload', me.id), 100, 86400)
  const [row] = await t`select team.start_upload(${input.project}::uuid, ${input.task}::uuid, ${input.name}, ${input.mime || 'application/octet-stream'}, ${input.bytes}) as id`
  const file = row.id as string
  const { data, error } = await adminAuth().storage.from(FILE_BUCKET).createSignedUploadUrl(file)
  if (error) throw error
  return { file, url: data.signedUrl, ticket: uploadTicket(file, me.id) }
})

export const finishUpload = op('file.add', z.object({ file: id, ticket: z.string().max(100) }), async (_t, { file, ticket }, me) => {
  if (!checkTicket(ticket, file, me.id)) throw new TeamError('not_found')
  const { data, error } = await adminAuth().storage.from(FILE_BUCKET).info(file)
  const ok = !error && Boolean(data?.size) && Number(data?.size) <= MAX_FILE_BYTES
  await asWorker((t) => t`select team_private.finish_upload(${file}::uuid, ${ok}, null)`)
  if (!ok) throw new TeamError('invalid')
})

export const assignLead = op('lead.assign', z.object({ lead: z.number().int().positive(), person: id }), async (t, { lead, person }) => {
  const [target] = await t`select 1 from team.person where id = ${person} and status = 'active' and role in ('owner', 'staff')`
  if (!target) throw new TeamError('invalid')
  await t`insert into team.lead_assignment (lead_id, person_id) values (${lead}, ${person}) on conflict (lead_id) do update set person_id = excluded.person_id, assigned_at = now()`
}, NOTIFY)

export const giveBackLead = op('lead.edit', z.object({ lead: z.number().int().positive() }), async (t, { lead }) => {
  await t`select team.give_back_lead(${lead})`
})

export const setLeadStatus = op('lead.edit', z.object({ lead: z.number().int().positive(), status: z.enum(['called', 'booked', 'not_fit']) }), async (t, { lead, status }) => {
  const [seen] = await t`select 1 from team.visible_leads() where id = ${lead}`
  if (!seen) throw new TeamError('not_found')
  const store = createLeadStore()
  if (!store) throw new TeamError('unavailable')
  const result = await store.tapStatus(`team:${randomUUID()}`, lead, status, status)
  if (result === 'missing') throw new TeamError('not_found')
  if (result !== 'ok') throw new TeamError('conflict')
})

export const setLanguage = op('me.edit', z.object({ language: z.enum(LANGUAGES) }), async (t, { language }, me) => {
  await t`update team.person set language = ${language} where id = ${me.id}`
})

export const setEmailChoice = op('me.edit', z.union([
  z.object({ name: z.literal('new_mail'), value: z.enum(['now', 'daily', 'never']) }),
  z.object({ name: z.enum(['tasks', 'hours', 'owner_morning']), value: z.boolean() }),
]), async (t, { name, value }, me) => {
  await t`update team.notice_setting set ${t(name)} = ${value} where person_id = ${me.id}`
})
