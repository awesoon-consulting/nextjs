'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useRef, useState, type FormEvent } from 'react'
import type { Role } from '@/src/lib/team/can'
import { LANGUAGES, type Language } from '@/src/lib/team/env'
import { invitePerson } from '@/src/lib/team/people-actions'
import AddressBox, { cleanAddress, useAddress } from './AddressBox'
import RoleCards from './RoleCards'
import Switch from './Switch'
import { Back, Button, ButtonLink, Card, Field, Note, Row, Title } from './ui'
import { useOp } from './useOp'

const NAMES = { en: 'English', fr: 'Français', es: 'Español' }
const big = '!min-h-[76px] !text-2xl'

export default function InviteForm({ inboxes }: { inboxes: boolean }) {
  const t = useTranslations('invite')
  const { run, busy, error, code } = useOp()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [language, setLanguage] = useState(useLocale() as Language)
  const [role, setRole] = useState<Role>('staff')
  const [inbox, setInbox] = useState(inboxes)
  const [typed, setTyped] = useState<string | null>(null)
  const [person, setPerson] = useState('')
  const top = useRef<HTMLDivElement>(null)
  const [first = '', last = ''] = name.trim().split(/\s+/)
  const address = typed ?? cleanAddress(first)
  const state = useAddress(address)
  const own = email.trim().toLowerCase().endsWith('@awesoontechnologies.com')
  const finalStep = inboxes ? 2 : 1
  const go = (to: number) => {
    setStep(to)
    requestAnimationFrame(() => top.current?.focus())
  }
  const blocked = busy || (step === 2 && inbox && state !== 'free')
  const next = (event: FormEvent) => {
    event.preventDefault()
    if (blocked || own) return
    if (step < finalStep) return go(step + 1)
    run(() => invitePerson({ name, email, role, language, address: inbox ? address : null }), (data) => {
      setPerson(data.person)
      go(3)
    }, false)
  }
  if (step === 3)
    return (
      <div ref={top} tabIndex={-1} className="flex flex-col items-start gap-7 outline-none">
        <span className="flex size-[120px] items-center justify-center rounded-full bg-[#17304F]">
          <svg aria-hidden="true" width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 13 4 4L19 7" /></svg>
        </span>
        <Title>{t('done', { first })}</Title>
        <Note>{inbox ? t('doneInbox', { address: `${address}@awesoontechnologies.com`, first }) : t('donePlain', { first })}</Note>
        <Row>
          {role !== 'owner' && <ButtonLink href={role === 'staff' ? `/team/people/person/${person}/work` : '/team/projects'}>{t('chooseWork')}</ButtonLink>}
          <ButtonLink href="/team/people" look={role === 'owner' ? 'primary' : 'quiet'}>{t('back')}</ButtonLink>
        </Row>
      </div>
    )
  return (
    <>
      <Back href="/team/people">{t('people')}</Back>
      <form onSubmit={next} className="flex flex-col gap-10">
        <div ref={top} tabIndex={-1} className="flex flex-col gap-10 outline-none">
          {step === 0 && (
            <>
              <Title>{t('who')}</Title>
              <div className="flex max-w-[720px] flex-col gap-8">
                <Field id="name" label={t('name')} placeholder={t('nameHint')} value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} autoComplete="off" className={big} />
                <Field id="email" type="email" label={t('email')} hint={t('emailHint')} error={own ? t('emailOwn') : undefined} value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={254} autoComplete="off" className={big} />
                <fieldset className="flex flex-col gap-3">
                  <legend className="mb-3 font-semibold">{t('language')}</legend>
                  <Row>{LANGUAGES.map((l) => <Button key={l} look="quiet" lang={l} aria-pressed={l === language} onClick={() => setLanguage(l)}>{NAMES[l]}</Button>)}</Row>
                </fieldset>
              </div>
            </>
          )}
          {step === 1 && (
            <>
              <Title>{t('see', { first })}</Title>
              <RoleCards role={role} onPick={setRole} />
            </>
          )}
          {step === 2 && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-5">
                <Title>{t('makeInbox', { first })}</Title>
                <Switch on={inbox} label={t('makeInbox', { first })} onChange={setInbox} />
              </div>
              {inbox ? (
                <Card className="lg:!p-14"><AddressBox big address={address} onChange={setTyped} state={state} suggest={last ? `${cleanAddress(first)}.${cleanAddress(last)}` : undefined} /></Card>
              ) : (
                <Note>{t('later', { first })}</Note>
              )}
            </>
          )}
        </div>
        {error && <p role="alert" className="text-lg text-[#F87171]">{code === 'taken' ? t('already') : error}</p>}
        <Row>
          <Button type="submit" disabled={blocked} className="min-h-[60px] px-9 text-lg">{step < finalStep ? t('next') : inbox ? t('makeAndSend') : t('send')}</Button>
          {step > 0 && <Button look="quiet" className="min-h-[60px]" disabled={busy} onClick={() => go(step - 1)}>{t('previous')}</Button>}
        </Row>
      </form>
    </>
  )
}
