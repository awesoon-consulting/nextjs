import InviteForm from '@/src/components/team/InviteForm'
import { requireMember } from '@/src/lib/team/session'

export default async function Invite() {
  await requireMember('people.edit')
  return <InviteForm />
}
