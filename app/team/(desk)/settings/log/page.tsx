import Link from 'next/link'
import { Back, Card, Note, Top } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { moment } from '@/src/lib/team/format'
import { logLine, type LogRow } from '@/src/lib/team/log'
import { read } from '@/src/lib/team/session'

const PAGE = 60

export default async function Log({ searchParams }: PageProps<'/team/settings/log'>) {
  const asked = Number((await searchParams).before)
  const before = Number.isSafeInteger(asked) && asked > 0 ? asked : Number.MAX_SAFE_INTEGER
  const { me, data } = await read('log.read', (t) => t<LogRow[]>`
    select l.id::text as id, l.at, l.action, l.entity, l.detail, a.full_name as who, coalesce(p.full_name, i.full_name, m.full_name) as person, r.name as project, k.title as task, b.address, f.name as file, d.company
    from team.audit_log l left join team.person a on a.id = l.actor_id
    left join team.person p on l.entity = 'person' and p.id::text = l.entity_id
    left join team.person i on l.entity = 'invite' and i.id::text = l.entity_id
    left join team.person m on m.id::text = coalesce(l.detail -> 'person_id' ->> 1, l.detail -> 'person_id' ->> 0, l.detail -> 'assignee_id' ->> 1)
    left join team.project r on l.entity in ('project', 'project_member', 'project_private') and r.id::text = l.entity_id
    left join team.task k on l.entity = 'task' and k.id::text = l.entity_id
    left join team.mailbox b on l.entity in ('mailbox', 'mailbox_access') and b.id::text = l.entity_id
    left join team.file f on l.entity = 'file' and f.id::text = l.entity_id
    left join team.visible_leads() d on l.entity = 'lead_assignment' and d.id::text = l.entity_id
    where l.id < ${before} and not (l.entity = 'time_entry' or (l.entity = 'project_private' and (l.action = 'insert' or l.detail = '{}'))
      or (l.entity in ('timesheet', 'file') and l.action = 'update' and not l.detail ? 'hidden_at' and coalesce(l.detail -> 'status' ->> 1, 'ready') in ('ready', 'draft')) or (l.entity = 'timesheet' and l.action = 'insert'))
    order by l.id desc limit ${PAGE}`)
  const t = teamCopy(me.language)
  return (
    <>
      <Back href="/team/settings">{t('nav.settings')}</Back>
      <Top title={t('settings.log')} note={t('settings.logRule')} action={<a download href="/team/api/log" className="inline-flex min-h-[52px] items-center rounded-full border border-white/20 px-6 font-semibold hover:border-white/50">{t('settings.download')}</a>} />
      {data.length === 0 && <Card><Note>{t('settings.logEmpty')}</Note></Card>}
      {data.length > 0 && (
        <Card className="!py-4">
          <ol>
            {data.map((row) => (
              <li key={row.id} className="flex flex-col gap-1.5 border-b border-white/[0.08] py-6 last:border-0">
                <span className="break-words text-[21px] font-semibold">{logLine(t, row)}</span>
                <span className="text-[#A3A3A3]">{row.who ?? t('log.system')}, <time dateTime={row.at.toISOString()}>{moment(me.language, row.at, me.timeZone)}</time></span>
              </li>
            ))}
          </ol>
        </Card>
      )}
      {data.length === PAGE && <Link href={`?before=${data[data.length - 1].id}`} className="inline-flex min-h-11 items-center self-start font-semibold text-[#7D9CCB]">{t('settings.older')} ›</Link>}
    </>
  )
}
