import { DoorFrame } from '@/src/components/team/Door'
import { Note, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { doorLanguage } from '@/src/lib/team/session'

export default async function PausedPage() {
  const t = teamCopy(await doorLanguage())
  return (
    <DoorFrame>
      <div className="flex flex-col gap-6">
        <Title small>{t('door.paused')}</Title>
        <Note>{t('door.pausedBody')}</Note>
      </div>
    </DoorFrame>
  )
}
