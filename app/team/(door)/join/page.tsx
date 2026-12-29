import { NextIntlClientProvider } from 'next-intl'
import { DoorFrame, JoinForm } from '@/src/components/team/Door'
import { ButtonLink, Note, Title } from '@/src/components/team/ui'
import { teamCopy, teamMessages } from '@/src/lib/team/copy'
import { TEAM_TIME_ZONE, inboxesOn } from '@/src/lib/team/env'
import { doorLanguage } from '@/src/lib/team/session'
import { inviteCard } from '@/src/lib/team/signin'

export default async function JoinPage({ searchParams }: PageProps<'/team/join'>) {
  const { t: token } = await searchParams
  const card = typeof token === 'string' && /^[\w-]{43}$/.test(token) ? await inviteCard(token) : null
  if (!card) {
    const t = teamCopy(await doorLanguage())
    return (
      <DoorFrame>
        <div className="flex flex-col items-start gap-6">
          <Title small>{t('door.oldInvite')}</Title>
          <Note>{t('door.oldInviteBody')}</Note>
          <ButtonLink href="/team/sign-in">{t('door.toSignIn')}</ButtonLink>
        </div>
      </DoorFrame>
    )
  }
  return (
    <NextIntlClientProvider locale={card.language} messages={teamMessages(card.language)} timeZone={TEAM_TIME_ZONE} now={new Date()} formats={{}}>
      <DoorFrame>
        <JoinForm invite={token as string} first={card.first_name} address={inboxesOn() ? card.address : null} by={card.invited_by} />
      </DoorFrame>
    </NextIntlClientProvider>
  )
}
