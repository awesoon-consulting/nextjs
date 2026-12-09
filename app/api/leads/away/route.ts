import { awayActive } from '@/src/lib/leads/away'
import { createLeadStore } from '@/src/lib/leads/store'
import { local } from '@/src/lib/leads/time'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const headers = { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' }
  const store = createLeadStore()
  if (!store) return Response.json({ away: false, until: null }, { headers })
  try {
    const away = await store.getAway()
    const active = awayActive(away, local(new Date()).day)
    return Response.json({ away: active, until: active ? away.until : null }, { headers })
  } catch {
    return Response.json({ away: false, until: null }, { headers: { 'Cache-Control': 'no-store' } })
  }
}
