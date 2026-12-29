import { SecondStep } from '@/src/components/team/Door'
import { Back } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { requireMember } from '@/src/lib/team/session'
import { notFound } from 'next/navigation'

export default async function Authenticator() {
  const me = await requireMember('me.edit')
  if (me.role !== 'owner') notFound()
  const t = teamCopy(me.language)
  return (
    <>
      <Back href="/team/me">{t('me.title')}</Back>
      <div className="max-w-[520px]"><SecondStep setUp onDone="/team/me" /></div>
    </>
  )
}
