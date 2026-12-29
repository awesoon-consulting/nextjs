import { redirect } from 'next/navigation'
import { DoorFrame, SecondStep } from '@/src/components/team/Door'
import { authClient, currentMember } from '@/src/lib/team/session'

export default async function SecondStepPage() {
  const { state } = await currentMember()
  if (state === 'ready') redirect('/team')
  if (state !== 'second_step') redirect('/team/sign-in')
  const { data, error } = await (await authClient()).auth.mfa.listFactors()
  if (error) throw error
  return (
    <DoorFrame>
      <SecondStep setUp={data.totp.length === 0} />
    </DoorFrame>
  )
}
