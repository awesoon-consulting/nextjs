import { adsAllowedIn } from '@/src/lib/adsense'

export function GET(request: Request) {
  return Response.json(
    { ads: adsAllowedIn(request.headers.get('x-vercel-ip-country')) },
    { headers: { 'Cache-Control': 'private, no-store' } }
  )
}
