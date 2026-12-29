import { cronAuthorized } from '@/src/lib/leads/cron'
import { mailRuns } from '@/src/lib/team/env'
import { runMail } from '@/src/lib/team/mail-worker'
import { sendNotices } from '@/src/lib/team/notices'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 120

// Runs every 5 minutes, even when the dashboard is switched off, so an email already promised still goes out.
export async function GET(request: Request) {
  if (!cronAuthorized(request, process.env.CRON_SECRET)) return Response.json({ error: 'unauthorized' }, { status: 401 })
  if (!process.env.TEAM_WORKER_DATABASE_URL) return Response.json({ off: true })
  const report = await sendNotices({ plan: true })
  const now = new Date()
  const quarter = now.getUTCMinutes() % 15 < 5
  // Every 15 minutes, the last two days. Once a night, everything Resend still has.
  const gaps = quarter ? (now.getUTCHours() === 10 && now.getUTCMinutes() < 5 ? 29 * 24 : 48) : 0
  const mail = mailRuns() ? await runMail({ gaps }).catch((error: Error) => (console.error('team mail run failed', error.message), { error: true })) : { off: true }
  return Response.json({ ...report, mail }, { status: report.failed || 'error' in mail ? 500 : 200 })
}
