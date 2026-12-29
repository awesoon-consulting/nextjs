import { Single } from '@/src/components/team/Art'
import { ButtonLink, Note, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { currentMember, doorLanguage } from '@/src/lib/team/session'

export default async function NotFound() {
  const member = await currentMember().then((s) => s.member, () => null)
  const t = teamCopy(member?.language ?? (await doorLanguage()))
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-start justify-center gap-6 p-6">
      <Single tone="deep" height={200} />
      <Title small>{t('missing.title')}</Title>
      <Note>{t('missing.body')}</Note>
      <ButtonLink href="/team">{t('missing.button')}</ButtonLink>
    </div>
  )
}
