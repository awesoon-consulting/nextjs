'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { checkAuthenticator, pickDoorLanguage, requestCode, startAuthenticator, verifyCode, type Factor } from '@/src/lib/team/door-actions'
import { LANGUAGES } from '@/src/lib/team/env'
import { Button, Field, Note, Title } from './ui'
import { useOp } from './useOp'

const NAMES = { en: 'English', fr: 'Français', es: 'Español' }

export function DoorFrame({ children, language }: { children: ReactNode; language?: string }) {
  const { run } = useOp()
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-10 px-6 py-12">
      <Image src="/images/team/cube.png" alt="Awesoon" width={96} height={96} priority />
      <div className="w-full max-w-[520px]">{children}</div>
      {language && (
        <div className="flex gap-1">
          {LANGUAGES.map((l) => (
            <button key={l} type="button" lang={l} aria-pressed={l === language} onClick={() => run(async () => (await pickDoorLanguage(l), { ok: true, data: undefined }))} className="min-h-11 cursor-pointer rounded-full px-4 text-[#A3A3A3] hover:text-white aria-pressed:text-white aria-pressed:underline aria-pressed:underline-offset-8">
              {NAMES[l]}
            </button>
          ))}
        </div>
      )}
    </main>
  )
}

function CodeBox({ id = 'code', label, error }: { id?: string; label: string; error?: string }) {
  return (
    <Field
      id={id}
      name="code"
      label={label}
      error={error}
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern="[0-9 ]*"
      maxLength={12}
      required
      autoFocus
      className="min-h-24 text-center font-heading !text-4xl font-semibold tracking-[0.2em]"
    />
  )
}

function Alert({ children }: { children: ReactNode }) {
  return children ? <p role="alert" className="text-[#F87171]">{children}</p> : null
}

function CodeStep({ email, invite, onBack }: { email?: string; invite?: string; onBack?: () => void }) {
  const t = useTranslations('door')
  const router = useRouter()
  const { run, busy, error } = useOp()
  const [again, setAgain] = useState(false)
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const code = String(new FormData(event.currentTarget).get('code'))
    run(() => verifyCode({ email, invite, code }), ({ next }) => router.replace(next), false)
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-7">
      <Title small>{t('codeTitle')}</Title>
      <Note>{email ? t('codeSent', { email }) : t('codeSentInvite')}</Note>
      <CodeBox label={t('codeLabel')} />
      <Alert>{error}</Alert>
      <Button type="submit" disabled={busy} className="min-h-16 text-lg">{t('signIn')}</Button>
      <div className="flex flex-wrap gap-6">
        <button type="button" disabled={busy || again} className="min-h-11 cursor-pointer font-semibold text-[#7D9CCB] disabled:cursor-default disabled:text-[#A3A3A3]" onClick={() => run(() => requestCode({ email, invite }), () => setAgain(true), false)}>
          {again ? t('sentAgain') : t('sendAgain')}
        </button>
        {onBack && <button type="button" className="min-h-11 cursor-pointer font-semibold text-[#7D9CCB]" onClick={onBack}>{t('otherEmail')}</button>}
      </div>
    </form>
  )
}

export function SignInForm() {
  const t = useTranslations('door')
  const { run, busy, error } = useOp()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  if (sent) return <CodeStep email={email} onBack={() => setSent(false)} />
  return (
    <form
      className="flex flex-col gap-7"
      onSubmit={(event) => {
        event.preventDefault()
        run(() => requestCode({ email }), () => setSent(true), false)
      }}
    >
      <Title small>{t('title')}</Title>
      <Field id="email" type="email" label={t('email')} hint={t('emailHint')} placeholder="you@example.com" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <Alert>{error}</Alert>
      <Button type="submit" disabled={busy} className="min-h-16 text-lg">{t('sendCode')}</Button>
    </form>
  )
}

export function JoinForm({ invite, first, address, by }: { invite: string; first: string; address: string | null; by: string }) {
  const t = useTranslations('door')
  const { run, busy, error } = useOp()
  const [sent, setSent] = useState(false)
  if (sent) return <CodeStep invite={invite} />
  return (
    <div className="flex flex-col items-center gap-8 text-center">
      <Title>{t('welcome', { first })}</Title>
      {address && (
        <p className="font-heading text-[clamp(18px,4.4vw,34px)] font-semibold tracking-tight">
          {address.split('@')[0]}
          <span className="text-[#7D9CCB]">@{address.split('@')[1]}</span>
        </p>
      )}
      <Note>{address ? t('joinInbox', { by }) : t('joinPlain', { by })}</Note>
      <Alert>{error}</Alert>
      <Button disabled={busy} className="min-h-16 px-12 text-lg" onClick={() => run(() => requestCode({ invite }), () => setSent(true), false)}>{t('join')}</Button>
      <p className="text-[#A3A3A3]">{t('joinHint')}</p>
    </div>
  )
}

export function SecondStep({ setUp, onDone = '/team' }: { setUp: boolean; onDone?: string }) {
  const t = useTranslations('door')
  const router = useRouter()
  const { run, busy, error } = useOp()
  const [factor, setFactor] = useState<Factor | null>(null)
  useEffect(() => {
    if (setUp) run(() => startAuthenticator(), setFactor, false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setUp])
  return (
    <form
      className="flex flex-col gap-7"
      onSubmit={(event) => {
        event.preventDefault()
        const code = String(new FormData(event.currentTarget).get('code'))
        run(() => checkAuthenticator({ factorId: factor?.id, code }), () => { router.replace(onDone); router.refresh() }, false)
      }}
    >
      <Title small>{setUp ? t('appTitle') : t('stepTitle')}</Title>
      <Note>{setUp ? t('appBody') : t('stepBody')}</Note>
      {setUp && factor && (
        <div className="flex flex-col items-start gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={factor.qr} alt={t('qr')} width={232} height={232} className="rounded-3xl bg-white p-4" />
          <p className="text-[#D4D4D4]">{t('secret')} <code className="select-all break-all font-mono text-[#FAFAFA]">{factor.secret}</code></p>
        </div>
      )}
      <CodeBox label={t('stepLabel')} />
      <Alert>{error}</Alert>
      <Button type="submit" disabled={busy || (setUp && !factor)} className="min-h-16 text-lg">{t('continue')}</Button>
    </form>
  )
}
