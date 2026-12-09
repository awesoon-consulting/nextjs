import { cronAuthorized, runTick } from '@/src/lib/leads/cron'
import { leadDeps } from '@/src/lib/leads/deps'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 120

export async function GET(request: Request) {
  if (!cronAuthorized(request, process.env.CRON_SECRET)) return Response.json({ error: 'unauthorized' }, { status: 401 })
  const deps = leadDeps()
  if (!deps.store) return Response.json({ error: 'no database configured' }, { status: 500 })
  const report = await runTick(deps)
  return Response.json(report, { status: report.errors.length ? 500 : 200 })
}
