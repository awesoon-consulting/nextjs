'use client'

import { LANGUAGES, type Language } from '@/src/lib/team/env'
import { setLanguage } from '@/src/lib/team/work-actions'
import { Button, Row } from './ui'
import { useOp } from './useOp'

const NAMES = { en: 'English', fr: 'Français', es: 'Español' }

export default function LanguagePicker({ language }: { language: Language }) {
  const { run, busy, error } = useOp()
  return (
    <>
      <Row>{LANGUAGES.map((l) => <Button key={l} look="quiet" lang={l} disabled={busy} aria-pressed={l === language} onClick={() => run(() => setLanguage({ language: l }))}>{NAMES[l]}</Button>)}</Row>
      {error && <p role="alert" className="text-[#F87171]">{error}</p>}
    </>
  )
}
