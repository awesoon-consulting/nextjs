import { leadDeps } from '@/src/lib/leads/deps'
import { handleSubmit } from '@/src/lib/leads/submit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 30

export async function POST(request: Request) {
  return handleSubmit(request, leadDeps())
}

export async function GET() {
  return Response.json({ error: 'Method not allowed.' }, { status: 405 })
}
