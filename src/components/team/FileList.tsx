import { teamCopy } from '@/src/lib/team/copy'
import type { Tx } from '@/src/lib/team/db'
import type { Language } from '@/src/lib/team/env'
import { moment } from '@/src/lib/team/format'
import { Card, Note } from './ui'

export type FileRow = { id: string; name: string; bytes: number; created_at: Date; by: string | null }
export const filesOf = (t: Tx, where: { project?: string; task?: string }) => t<FileRow[]>`
  select f.id, f.name, f.bytes::int as bytes, f.created_at, split_part(p.full_name, ' ', 1) as by from team.file f left join team.person p on p.id = f.uploaded_by
  where ${where.task ? t`f.task_id = ${where.task}` : t`f.project_id = ${where.project ?? null}`} order by f.created_at desc limit 300`

const size = (language: Language, bytes: number) =>
  new Intl.NumberFormat(language, bytes < 1e6 ? { style: 'unit', unit: 'kilobyte', maximumFractionDigits: 0 } : { style: 'unit', unit: 'megabyte', maximumFractionDigits: 1 }).format(bytes < 1e6 ? Math.max(1, bytes / 1000) : bytes / 1e6)

export default function FileList({ files, language, timeZone }: { files: FileRow[]; language: Language; timeZone: string }) {
  const t = teamCopy(language)
  if (!files.length) return <Card><Note>{t('files.none')}</Note></Card>
  return (
    <Card className="!py-4">
      <ul>
        {files.map((f) => (
          <li key={f.id} className="border-b border-white/[0.08] last:border-0">
            <a href={`/team/api/files/${f.id}`} className="flex items-center gap-5 py-6 outline-offset-4 hover:text-[#B9CBE6]">
              <svg aria-hidden="true" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#7D9CCB" strokeWidth="1.5" strokeLinejoin="round" className="shrink-0"><path d="M6 3h8l4 4v14H6zM14 3v4h4" /></svg>
              <span className="flex min-w-0 flex-col gap-1">
                <span className="break-words text-[21px] font-semibold">{f.name}</span>
                <span className="text-[#A3A3A3]">{size(language, f.bytes)}. {f.by ? t('files.addedBy', { name: f.by, when: moment(language, f.created_at, timeZone) }) : t('files.added', { when: moment(language, f.created_at, timeZone) })}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Card>
  )
}
