import { NextRequest, NextResponse } from 'next/server'
import { AUTH_COOKIE, authFor } from './auth'
import { DEFAULT_TEAM_HOST, PRIVATE_HEADERS, teamCsp, teamRoute } from './headers'

function lock(response: NextResponse) {
  for (const [key, value] of Object.entries(PRIVATE_HEADERS)) response.headers.set(key, value)
  return response
}

function storageOrigin() {
  try {
    return new URL(process.env.SUPABASE_URL ?? '').origin
  } catch {
    return null
  }
}

/** Handles every request for the private team area. Null means the public site handles it. */
export async function teamProxy(request: NextRequest): Promise<NextResponse | null> {
  const route = teamRoute({
    host: request.headers.get('host'),
    pathname: request.nextUrl.pathname,
    enabled: process.env.TEAM_DASHBOARD === 'on',
    inPlace: process.env.VERCEL_ENV !== 'production',
    teamHost: process.env.TEAM_HOST || DEFAULT_TEAM_HOST,
  })

  if (route.kind === 'site') return null
  if (route.kind === 'pass') return NextResponse.next()
  if (route.kind === 'missing') return lock(new NextResponse('Not found', { status: 404 }))
  if (route.kind === 'redirect') {
    const base = route.host ? `https://${route.host}` : `${request.nextUrl.protocol}//${request.headers.get('host')}`
    return lock(NextResponse.redirect(new URL(route.pathname + request.nextUrl.search, base), 307))
  }

  // Pages cannot write cookies, so an expiring login is renewed here, before the page runs.
  const renewed: Parameters<NextResponse['cookies']['set']>[] = []
  if (request.cookies.getAll().some((cookie) => cookie.name.startsWith(AUTH_COOKIE))) {
    const auth = authFor({
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value, options } of list) {
          request.cookies.set(name, value)
          renewed.push([name, value, options])
        }
      },
    })
    await auth.auth.getClaims().catch(() => null)
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const policy = teamCsp(nonce, storageOrigin(), process.env.NODE_ENV === 'development')
  const headers = new Headers(request.headers)
  headers.set('x-nonce', nonce)
  headers.set('Content-Security-Policy', policy)
  const response = lock(NextResponse.next({ request: { headers } }))
  for (const cookie of renewed) response.cookies.set(...cookie)
  response.headers.set('Content-Security-Policy', policy)
  return response
}
