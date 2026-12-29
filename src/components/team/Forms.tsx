'use client'

import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent, type ReactNode } from 'react'
import type { Result } from '@/src/lib/team/errors'
import { createProject, createTask, editTask, finishUpload, postMessage, startUpload } from '@/src/lib/team/work-actions'
import { Button, Face, Field, Row } from './ui'
import { useOp } from './useOp'

type Someone = { id: string; name: string; owner?: boolean }
const areaClass = 'min-h-32 w-full resize-y rounded-[20px] border border-white/20 bg-[#0D1320] p-5 text-lg leading-relaxed text-[#FAFAFA] placeholder:text-[#8B93A3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D9CCB]'
const value = (form: FormData, name: string) => String(form.get(name) ?? '').trim()

function Problem({ children }: { children: ReactNode }) {
  return children ? <p role="alert" className="text-lg text-[#F87171]">{children}</p> : null
}

export function PickPeople({ people, picked, onPick, label, many }: { people: Someone[]; picked: string[]; onPick: (ids: string[]) => void; label: string; many?: boolean }) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-3">
        {people.map((p) => {
          const on = picked.includes(p.id)
          return (
            <Button key={p.id} look="quiet" aria-pressed={on} className="pl-3" onClick={() => onPick(many ? (on ? picked.filter((x) => x !== p.id) : [...picked, p.id]) : on ? [] : [p.id])}>
              <Face name={p.name} owner={p.owner} size={32} /> {p.name}
            </Button>
          )
        })}
      </div>
    </fieldset>
  )
}

export function ProjectForm({ people }: { people: Someone[] }) {
  const t = useTranslations('projects')
  const router = useRouter()
  const { run, busy, error } = useOp()
  const [picked, setPicked] = useState<string[]>([])
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    run(() => createProject({ name: value(form, 'name'), outside: value(form, 'outside'), client: value(form, 'client'), due: value(form, 'due') || null, people: picked }), ({ project }) => router.push(`/team/projects/${project}`), false)
  }
  return (
    <form onSubmit={submit} className="flex max-w-3xl flex-col gap-8">
      <Field id="name" name="name" label={t('name')} required maxLength={160} autoFocus />
      <Field id="client" name="client" label={t('client')} hint={t('clientHint')} maxLength={160} />
      <Field id="outside" name="outside" label={t('outside')} hint={t('outsideHint')} maxLength={160} />
      <Field id="due" name="due" type="date" label={t('due')} />
      {people.length > 0 && <PickPeople people={people} picked={picked} onPick={setPicked} label={t('people')} many />}
      <Problem>{error}</Problem>
      <Button type="submit" disabled={busy} className="self-start">{t('create')}</Button>
    </form>
  )
}

type TaskValues = { id: string; version: number; title: string; body: string | null; assignee: string | null; due: string | null }

export function TaskForm({ project, people, task, title }: { project: string; people: Someone[]; task?: TaskValues; title?: string }) {
  const t = useTranslations('task')
  const router = useRouter()
  const { run, busy, error } = useOp()
  const [picked, setPicked] = useState<string[]>(task?.assignee ? [task.assignee] : [])
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const shared = { title: value(form, 'title'), body: value(form, 'body'), assignee: picked[0] ?? null, due: value(form, 'due') || null }
    const steps = value(form, 'steps').split('\n').map((s) => s.trim()).filter(Boolean)
    run<unknown>(
      (): Promise<Result<unknown>> => (task ? editTask({ task: task.id, version: task.version, ...shared }) : createTask({ project, steps, ...shared })),
      () => router.push(task ? `/team/tasks/${task.id}` : `/team/projects/${project}/tasks`),
      true,
    )
  }
  return (
    <form onSubmit={submit} className="flex max-w-3xl flex-col gap-8">
      <Field id="title" name="title" label={t('title')} defaultValue={task?.title ?? title} required maxLength={200} autoFocus />
      {people.length > 0 && <PickPeople people={people} picked={picked} onPick={setPicked} label={t('who')} />}
      <Field id="due" name="due" type="date" label={t('due')} defaultValue={task?.due ?? undefined} />
      <div className="flex flex-col gap-2">
        <label htmlFor="body" className="font-semibold">{t('body')}</label>
        <textarea id="body" name="body" defaultValue={task?.body ?? undefined} maxLength={5000} className={areaClass} />
      </div>
      {!task && (
        <div className="flex flex-col gap-2">
          <label htmlFor="steps" className="font-semibold">{t('stepsLabel')}</label>
          <textarea id="steps" name="steps" placeholder={t('stepsHint')} className={areaClass} />
        </div>
      )}
      <Problem>{error}</Problem>
      <Button type="submit" disabled={busy} className="self-start">{task ? t('save') : t('add')}</Button>
    </form>
  )
}

export function MessageForm({ task, to }: { task: string; to: string }) {
  const t = useTranslations('task')
  const { run, busy, error } = useOp()
  const [body, setBody] = useState('')
  const [request, setRequest] = useState(() => crypto.randomUUID())
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (body.trim()) run(() => postMessage({ task, body, request }), () => { setBody(''); setRequest(crypto.randomUUID()) })
      }}
    >
      <Row>
        <input aria-label={t('writeTo', { name: to })} placeholder={t('writeTo', { name: to })} value={body} onChange={(e) => setBody(e.target.value)} maxLength={5000} className="min-h-16 min-w-0 flex-[1_1_260px] rounded-full border border-white/20 bg-[#0D1320] px-7 text-lg placeholder:text-[#8B93A3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D9CCB]" />
        <Button type="submit" disabled={busy || !body.trim()} className="min-h-16 px-9">{t('send')}</Button>
      </Row>
      <Problem>{error}</Problem>
    </form>
  )
}

export function AddFile({ project, task }: { project: string; task: string | null }) {
  const t = useTranslations('files')
  const { run, busy, error } = useOp()
  const [tooBig, setTooBig] = useState(false)
  const upload = async (file: File): Promise<Result<unknown>> => {
    const started = await startUpload({ project, task, name: file.name.slice(0, 255), mime: file.type, bytes: file.size })
    if (!started.ok) return started
    const put = await fetch(started.data.url, { method: 'PUT', body: file, headers: { 'Content-Type': file.type || 'application/octet-stream', 'x-upsert': 'false' } })
    if (!put.ok) return { ok: false, code: 'unavailable' }
    return finishUpload({ file: started.data.file, ticket: started.data.ticket })
  }
  return (
    <div className="flex flex-col items-end gap-2">
      <label className="inline-flex min-h-[52px] cursor-pointer items-center rounded-full bg-[#FAFAFA] px-6 font-semibold text-[#0A0A0A] outline-offset-4 has-focus-visible:outline-2 has-focus-visible:outline-[#7D9CCB] has-disabled:opacity-45">
        {busy ? t('adding') : `+ ${t('add')}`}
        <input
          type="file"
          className="sr-only"
          disabled={busy}
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (!file) return
            setTooBig(file.size > 26214400)
            if (file.size <= 26214400 && file.size > 0) run(() => upload(file))
          }}
        />
      </label>
      <Problem>{tooBig ? t('tooBig') : error}</Problem>
    </div>
  )
}
