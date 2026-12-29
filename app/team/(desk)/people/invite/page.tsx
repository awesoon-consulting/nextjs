import InviteForm from '@/src/components/team/InviteForm'
import { inboxesOn } from '@/src/lib/team/env'
import { requireMember } from '@/src/lib/team/session'

export default async function Invite() {
  await requireMember('people.edit')
  return <InviteForm inboxes={inboxesOn()} />
}
