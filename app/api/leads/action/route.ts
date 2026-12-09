import { handleActionPage, handleActionSubmit } from '@/src/lib/leads/actions'
import { leadDeps } from '@/src/lib/leads/deps'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 30

export async function GET(request: Request) {
  return handleActionPage(request, leadDeps())
}

export async function POST(request: Request) {
  return handleActionSubmit(request, leadDeps())
}
