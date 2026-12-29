import { download } from '@/src/lib/team/csv'

export const dynamic = 'force-dynamic'

export const GET = () =>
  download('log.read', 'awesoon-activity.csv', async (t) => {
    const rows = await t`
      select to_char(l.at at time zone 'UTC', 'YYYY-MM-DD HH24:MI:SS') as at, coalesce(p.full_name, 'System') as who, l.action, l.entity, l.entity_id, l.detail::text as detail
      from team.audit_log l left join team.person p on p.id = l.actor_id order by l.id desc limit 50000`
    return [['When (UTC)', 'Who', 'Action', 'What', 'Id', 'Change'], ...rows.map((r) => [r.at, r.who, r.action, r.entity, r.entity_id, r.detail])]
  })
