import { createServerClient, type CookieMethodsServer } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { need } from './env'
import type { Claims } from './db'

export const AUTH_COOKIE = 'awesoon-team'
const secure = process.env.NODE_ENV === 'production'
export const COOKIE = { httpOnly: true, secure, sameSite: 'lax', path: '/' } as const

/** Reads and refreshes the signed-in person's own login. The browser never gets a Supabase key. */
export function authFor(cookies: CookieMethodsServer) {
  return createServerClient(need('SUPABASE_URL'), need('SUPABASE_PUBLISHABLE_KEY'), {
    cookies,
    cookieOptions: { ...COOKIE, name: AUTH_COOKIE, maxAge: 30 * 24 * 60 * 60 },
  })
}
export type AuthClient = ReturnType<typeof authFor>

export function adminAuth() {
  return createClient(need('SUPABASE_URL'), need('SUPABASE_SECRET_KEY'), { auth: { persistSession: false, autoRefreshToken: false } })
}

export async function claimsOf(client: AuthClient): Promise<Claims | null> {
  const { data, error } = await client.auth.getClaims()
  const claims = data?.claims
  if (error || !claims?.sub || !claims.session_id) return null
  return { sub: claims.sub, session_id: claims.session_id, aal: claims.aal ?? 'aal1', is_anonymous: Boolean(claims.is_anonymous) }
}
