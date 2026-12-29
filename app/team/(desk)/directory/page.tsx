import { Back, Face, Grid, Title, cardClass } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { inboxesOn } from '@/src/lib/team/env'
import { read } from '@/src/lib/team/session'

export default async function Directory() {
  const { me, data } = await read('directory.read', (t, m) => t<{ id: string; name: string; job_title: string | null; role: 'owner' | 'staff' | 'subcontractor'; address: string | null }[]>`
    select id, name, job_title, role, address from team.directory() where status = 'active' and id <> ${m.id} order by array_position(array['owner', 'staff', 'subcontractor'], role), name`)
  const t = teamCopy(me.language)
  return (
    <>
      <Back href="/team/work">{t('nav.work')}</Back>
      <Title>{t('directory.title')}</Title>
      <Grid min={380}>
        {data.map((p) => (
          <div key={p.id} className={`${cardClass} flex min-w-0 items-center gap-6 p-8`}>
            <Face name={p.name} owner={p.role === 'owner'} size={96} />
            <div className="flex min-w-0 flex-col gap-1">
              <h2 className="font-heading text-[26px] font-semibold leading-tight">{p.name}</h2>
              <p className="text-[17px] text-[#D4D4D4]">{p.job_title ?? t(`role.${p.role}`)}</p>
              {inboxesOn() && p.address && <p className="break-all text-[#7D9CCB]">{p.address}</p>}
            </div>
          </div>
        ))}
      </Grid>
    </>
  )
}
