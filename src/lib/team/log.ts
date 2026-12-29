import type { TeamCopy } from './copy'

export type LogRow = {
  id: string
  at: Date
  action: string
  entity: string
  detail: Record<string, [unknown, unknown]>
  who: string | null
  person: string | null
  project: string | null
  task: string | null
  address: string | null
  file: string | null
  company: string | null
}

/** Turns one logged change into a sentence. Anything without its own sentence still shows, in general words. */
export function logLine(t: TeamCopy, r: LogRow): string {
  const to = (key: string) => (Array.isArray(r.detail[key]) ? r.detail[key][1] : undefined)
  const person = r.person ?? t('log.someone')
  const status = to('status') as string | undefined
  const role = to('role') as 'owner' | 'staff' | 'subcontractor' | undefined
  switch (`${r.entity}.${r.action}`) {
    case 'person.insert':
      return t('log.invited', { person, role: role ? t(`role.${role}`) : '' })
    case 'person.update':
      if (status === 'removed') return t('log.left', { person })
      if (status === 'paused') return t('log.paused', { person })
      if (status === 'active') return t('log.active', { person })
      if (role) return t('log.role', { person, role: t(`role.${role}`) })
      return t('user_id' in r.detail ? 'log.login' : 'log.details', { person })
    case 'invite.insert':
      return t('log.inviteSent', { person })
    case 'invite.update':
      return to('accepted_at') ? t('log.joined', { person }) : to('cancelled_at') ? t('log.inviteCancelled', { person }) : t('log.inviteAgain', { person })
    case 'delivery.claim':
      return t('log.mailGiven')
    case 'mailbox.insert':
      return t('log.inboxMade', { address: r.address ?? '' })
    case 'mailbox.update':
      return status === 'paused' ? t('log.inboxPaused', { address: r.address ?? '' }) : t('log.inboxChanged', { address: r.address ?? '' })
    case 'mailbox_access.insert':
    case 'mailbox_access.update':
      return t('log.access', { person, address: r.address ?? '' })
    case 'mailbox_access.delete':
      return t('log.accessEnded', { person, address: r.address ?? '' })
    case 'project.insert':
      return t('log.project', { name: r.project ?? '' })
    case 'project.update':
      return t('log.projectChanged', { name: r.project ?? '' })
    case 'project_member.insert':
      return t('log.member', { person, name: r.project ?? '' })
    case 'project_member.delete':
      return t('log.memberEnded', { person, name: r.project ?? '' })
    case 'task.insert':
    case 'task.update':
      if (to('assignee_id')) return t('log.taskGiven', { person, title: r.task ?? '' })
      return r.action === 'insert' ? t('log.task', { title: r.task ?? '' }) : t('log.taskChanged', { title: r.task ?? '' })
    case 'file.insert':
      return t('log.file', { name: r.file ?? '' })
    case 'file.open':
      return t('log.fileOpened', { name: r.file ?? '' })
    case 'timesheet.update':
      return status === 'approved' ? t('log.hoursApproved') : status === 'questioned' ? t('log.hoursAsked') : status === 'submitted' ? t('log.hoursSent') : t('log.hours')
    case 'lead_assignment.insert':
    case 'lead_assignment.update':
      return t('log.lead', { person, company: r.company ?? '' })
    case 'setting.update':
      return r.detail.mail_paused ? (to('mail_paused') ? t('log.mailStopped') : t('log.mailStarted')) : t('log.setting')
    default:
      return t('log.other', { what: r.entity.replaceAll('_', ' ') })
  }
}
