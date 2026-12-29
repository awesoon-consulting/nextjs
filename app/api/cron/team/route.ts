import { cronAuthorized } from '@/src/lib/leads/cron'
import { sendNotices } from '@/src/lib/team/notices'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 120

// Runs even when the dashboard is switched off, so an email already promised still goes out.
export async function GET(request: Request) {
  if (!cronAuthorized(request, process.env.CRON_SECRET)) return Response.json({ error: 'unauthorized' }, { status: 401 })
  if (!process.env.TEAM_WORKER_DATABASE_URL) return Response.json({ off: true })
  const report = await sendNotices({ plan: true })
  return Response.json(report, { status: report.failed ? 500 : 200 })
}
