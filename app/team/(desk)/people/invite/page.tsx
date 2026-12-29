import InviteForm from '@/src/components/team/InviteForm'
import { mailRuns } from '@/src/lib/team/env'
import { requireMember } from '@/src/lib/team/session'

export default async function Invite() {
  await requireMember('people.edit')
  return <InviteForm inboxes={mailRuns()} />
}
