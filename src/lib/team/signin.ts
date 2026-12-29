import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { sendEmail } from '@/src/lib/email/resend'
import { adminAuth, type AuthClient } from './auth'
import { asWorker } from './db'
import { codeEmail } from './emails'
import { need, type Language } from './env'
import { TeamError } from './errors'
import { outcome, teamMail } from './notices'
import { hashToken, limitKey } from './token'

const HOUR = 3600
const TEN_MINUTES = 600

/** Fails closed: if the counter cannot be read, the request is refused. */
export async function limit(key: string, max: number, seconds: number) {
  const [{ hit }] = await asWorker((t) => t<{ hit: boolean }[]>`select team_private.hit(${key}, ${max}, ${seconds}) as hit`)
  if (!hit) throw new TeamError('limited')
}

export type InviteCard = { first_name: string; address: string | null; invited_by: string; role: string; language: Language }

export async function inviteCard(token: string): Promise<InviteCard | null> {
  const [card] = await asWorker((t) => t<InviteCard[]>`select * from team_private.invite_card(${hashToken(token)})`)
  return card ?? null
}

export async function inviteEmail(token: string): Promise<string | null> {
  const [row] = await asWorker((t) => t<{ email: string | null }[]>`select team_private.invite_email(${hashToken(token)}) as email`)
  return row?.email ?? null
}

/** Makes a code and emails it. A stranger's email does nothing, and the screen says the same either way. */
export async function sendCode(email: string) {
  const [start] = await asWorker((t) => t<{ notice_id: string; language: Language }[]>`select * from team_private.start_code(${email}, ${randomUUID()}::uuid)`)
  if (!start) return
  const finish = (result: string, id: string | null, error: string | null) =>
    asWorker((t) => t`select team_private.finish_notice(${start.notice_id}::uuid, ${result}, ${id}, ${error})`)
  try {
    const admin = adminAuth().auth.admin
    const make = async () => {
      const { data, error } = await admin.generateLink({ type: 'magiclink', email })
      if (error || !data.properties?.email_otp) throw new Error(`supabase ${error?.status ?? 'no code'}`)
      return data
    }
    let link = await make()
    if (link.user && !link.user.email_confirmed_at) {
      // Someone else may have signed up with this email and set a password before its owner proved it is theirs.
      await admin.updateUserById(link.user.id, { password: randomBytes(32).toString('base64url') })
      link = await make()
    }
    const sent = await sendEmail(need('RESEND_API_KEY'), teamMail(start.notice_id, email, codeEmail(start.language, link.properties.email_otp)))
    await finish(outcome(sent), sent.ok ? (sent.id ?? null) : null, sent.ok ? null : sent.error)
  } catch (error) {
    console.error('team sign-in code not sent', (error as Error).message)
    await finish('refused', null, (error as Error).message)
  }
}

export async function limitCodeRequest(email: string, ip: string) {
  await limit(limitKey('code-ip', ip), 20, HOUR)
  await limit(limitKey('code-email', email), 5, HOUR)
}

/** Supabase checks the code; then our own session row is written. Without that row a login opens nothing. */
export async function finishSignIn(client: AuthClient, input: { email: string; code: string; device: string; ip: string; invite?: string }) {
  await limit(limitKey('try-ip', input.ip), 30, HOUR)
  await limit(limitKey('try-email', input.email), 5, TEN_MINUTES)
  const { data, error } = await client.auth.verifyOtp({ email: input.email, token: input.code, type: 'email' })
  if (error || !data.session || !data.user) throw new TeamError('wrong_code', 'code')
  const { session_id } = JSON.parse(Buffer.from(data.session.access_token.split('.')[1], 'base64url').toString()) as { session_id: string }
  const device = createHash('sha256').update(input.device).digest()
  const user = data.user.id
  try {
    await asWorker(async (t) => {
      if (input.invite) await t`select team_private.accept_invite(${hashToken(input.invite)}, ${user}::uuid, ${session_id}::uuid, ${device})`
      else await t`select team_private.start_session(${user}::uuid, ${session_id}::uuid, ${device})`
    })
  } catch (failure) {
    await client.auth.signOut({ scope: 'local' })
    const code = (failure as { code?: string }).code
    if (code === '42501' || code === '22023') throw new TeamError('expired')
    throw failure
  }
}
