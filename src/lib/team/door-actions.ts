'use server'

import { randomUUID } from 'node:crypto'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { after } from 'next/server'
import { z } from 'zod'
import { COOKIE } from './auth'
import { asPerson } from './db'
import { LANGUAGES } from './env'
import { TeamError, type Result } from './errors'
import { failed, sameOrigin } from './op'
import { sendNotices } from './notices'
import { LANGUAGE_COOKIE, authClient, loadMember } from './session'
import { finishSignIn, inviteEmail, limit, limitCodeRequest, sendCode } from './signin'
import { limitKey } from './token'

const DEVICE_COOKIE = 'team-device'
const YEAR = 365 * 24 * 60 * 60
const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email())
const tokenSchema = z.string().regex(/^[\w-]{43}$/)
const codeSchema = z.string().transform((value) => value.replace(/\D/g, '')).pipe(z.string().min(6).max(10))

const guard = async () => {
  if (!(await sameOrigin())) throw new TeamError('signed_out')
}
const ipOf = async () => (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'

export async function requestCode(input: { email?: string; invite?: string }): Promise<Result> {
  try {
    await guard()
    const ip = await ipOf()
    let email: string | null
    if (input.invite) {
      await limit(limitKey('join-ip', ip), 20, 3600)
      email = await inviteEmail(tokenSchema.parse(input.invite))
      if (!email) return { ok: false, code: 'expired' }
    } else {
      const parsed = emailSchema.safeParse(input.email)
      if (!parsed.success) return { ok: false, code: 'invalid', field: 'email' }
      email = parsed.data
    }
    const to = email
    await limitCodeRequest(to, ip)
    after(() => sendCode(to))
    return { ok: true, data: undefined }
  } catch (error) {
    return failed(error, 'requestCode')
  }
}

export async function verifyCode(input: { email?: string; invite?: string; code: string }): Promise<Result<{ next: string }>> {
  try {
    await guard()
    const code = codeSchema.safeParse(input.code)
    if (!code.success) return { ok: false, code: 'wrong_code', field: 'code' }
    const invite = input.invite ? tokenSchema.parse(input.invite) : undefined
    const email = invite ? await inviteEmail(invite) : emailSchema.parse(input.email)
    if (!email) return { ok: false, code: 'expired' }
    const jar = await cookies()
    const device = jar.get(DEVICE_COOKIE)?.value ?? randomUUID()
    await finishSignIn(await authClient(), { email, code: code.data, device, ip: await ipOf(), invite })
    jar.set(DEVICE_COOKIE, device, { ...COOKIE, maxAge: YEAR })
    after(() => sendNotices())
    return { ok: true, data: { next: invite ? '/team?welcome=1' : '/team' } }
  } catch (error) {
    return failed(error, 'verifyCode')
  }
}

export type Factor = { id: string; qr: string; secret: string }

/** Starts adding an authenticator app. Half-finished tries are cleared first. */
export async function startAuthenticator(): Promise<Result<Factor>> {
  try {
    await guard()
    const { state } = await loadMember()
    if (state !== 'second_step' && state !== 'ready') return { ok: false, code: 'signed_out' }
    const client = await authClient()
    const { data: list, error: listError } = await client.auth.mfa.listFactors()
    if (listError) throw listError
    if (state === 'second_step' && list.totp.length) return { ok: false, code: 'conflict' }
    for (const factor of list.all.filter((f) => f.status === 'unverified')) await client.auth.mfa.unenroll({ factorId: factor.id })
    const { data, error } = await client.auth.mfa.enroll({ factorType: 'totp', issuer: 'Awesoon', friendlyName: `Awesoon team ${new Date().toISOString().slice(0, 16)}` })
    if (error) throw error
    return { ok: true, data: { id: data.id, qr: data.totp.qr_code, secret: data.totp.secret } }
  } catch (error) {
    return failed(error, 'startAuthenticator')
  }
}

export async function checkAuthenticator(input: { factorId?: string; code: string }): Promise<Result> {
  try {
    await guard()
    const { state, claims } = await loadMember()
    if (!claims || (state !== 'second_step' && state !== 'ready')) return { ok: false, code: 'signed_out' }
    const code = codeSchema.safeParse(input.code)
    if (!code.success) return { ok: false, code: 'wrong_code', field: 'code' }
    await limit(limitKey('second-step', claims.sub), 10, 600)
    const client = await authClient()
    let factors = input.factorId ? [input.factorId] : []
    if (!factors.length) factors = (await client.auth.mfa.listFactors()).data?.totp.map((f) => f.id) ?? []
    for (const factorId of factors) {
      const { error } = await client.auth.mfa.challengeAndVerify({ factorId, code: code.data })
      if (!error) return { ok: true, data: undefined }
    }
    return { ok: false, code: 'wrong_code', field: 'code' }
  } catch (error) {
    return failed(error, 'checkAuthenticator')
  }
}

export async function signOut(scope: 'me' | 'mine' | 'everyone' = 'me'): Promise<Result> {
  try {
    await guard()
    const wanted = z.enum(['me', 'mine', 'everyone']).parse(scope)
    const { member } = await loadMember()
    if (member) await asPerson(member.claims, (t) => t`select team.sign_out(${wanted})`)
    await (await authClient()).auth.signOut({ scope: 'local' })
  } catch (error) {
    return failed(error, 'signOut')
  }
  redirect('/team/sign-in')
}

export async function pickDoorLanguage(language: string): Promise<void> {
  const parsed = z.enum(LANGUAGES).safeParse(language)
  if (parsed.success) (await cookies()).set(LANGUAGE_COOKIE, parsed.data, { ...COOKIE, maxAge: YEAR })
}
