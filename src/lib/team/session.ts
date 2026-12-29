import 'server-only'
import { cookies, headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { cache } from 'react'
import { authFor, claimsOf } from './auth'
import { can, type Operation, type Role } from './can'
import { asPerson, type Claims, type Tx } from './db'
import { isLanguage, type Language } from './env'

export type Member = {
  id: string
  name: string
  first: string
  role: Role
  title: string | null
  language: Language
  timeZone: string
  address: string | null
  inbox: 'none' | 'active' | 'paused'
  mail: boolean
  claims: Claims
}
export type SessionState = 'ready' | 'paused' | 'second_step' | 'no_access'

export async function authClient() {
  const jar = await cookies()
  return authFor({
    getAll: () => jar.getAll(),
    setAll: (list) => {
      try {
        for (const { name, value, options } of list) jar.set(name, value, options)
      } catch {
        // A page cannot write cookies. The proxy already refreshed them for this request.
      }
    },
  })
}

export async function loadMember(): Promise<{ state: SessionState; member: Member | null; claims: Claims | null }> {
  const claims = await claimsOf(await authClient())
  if (!claims) return { state: 'no_access', member: null, claims: null }
  return asPerson(claims, async (t) => {
    const [{ state }] = await t<{ state: SessionState }[]>`select team.session_state() as state`
    if (state !== 'ready') return { state, member: null, claims }
    await t`select team.touch_session()`
    const [p] = await t`
      select p.id, p.full_name, p.job_title, p.role, p.language, p.time_zone, b.address, b.status,
        exists (select 1 from team.mailbox_access a where a.person_id = p.id) as mail
      from team.person p left join team.mailbox b on b.holder_id = p.id
      where p.user_id = ${claims.sub}::uuid`
    const member: Member = {
      id: p.id,
      name: p.full_name,
      first: p.full_name.trim().split(/\s+/)[0],
      role: p.role,
      title: p.job_title,
      language: p.language,
      timeZone: p.time_zone,
      address: p.address,
      inbox: !p.address ? 'none' : p.status === 'paused' ? 'paused' : 'active',
      // Owners always, because mail to an address nobody has waits for them.
      mail: p.mail || p.role === 'owner',
      claims,
    }
    return { state, member, claims }
  })
}

export const currentMember = cache(loadMember)

/** For pages. Sends anyone who is not fully signed in to the right screen. */
export async function requireMember(operation: Operation): Promise<Member> {
  const { state, member } = await currentMember()
  if (state === 'second_step') redirect('/team/second-step')
  if (state === 'paused') redirect('/team/paused')
  if (!member) redirect('/team/sign-in')
  if (!can(member.role, operation)) notFound()
  return member
}

/** One page read: checks who is asking, then runs every query as that person. */
export async function read<T>(operation: Operation, run: (t: Tx, me: Member) => Promise<T>): Promise<{ me: Member; data: T }> {
  const me = await requireMember(operation)
  return { me, data: await asPerson(me.claims, (t) => run(t, me)) }
}

export const LANGUAGE_COOKIE = 'team-language'

export async function doorLanguage(): Promise<Language> {
  const saved = (await cookies()).get(LANGUAGE_COOKIE)?.value
  if (isLanguage(saved)) return saved
  const wanted = (await headers()).get('accept-language') ?? ''
  return wanted.split(',').map((part) => part.trim().slice(0, 2).toLowerCase()).find(isLanguage) ?? 'en'
}
