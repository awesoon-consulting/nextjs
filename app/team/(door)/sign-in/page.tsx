import { redirect } from 'next/navigation'
import { DoorFrame, SignInForm } from '@/src/components/team/Door'
import { currentMember, doorLanguage } from '@/src/lib/team/session'

export default async function SignInPage() {
  const { state } = await currentMember()
  if (state === 'ready') redirect('/team')
  return (
    <DoorFrame language={await doorLanguage()}>
      <SignInForm />
    </DoorFrame>
  )
}
