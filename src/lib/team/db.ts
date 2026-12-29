import postgres from 'postgres'
import { need } from './env'

export type Tx = postgres.TransactionSql
export type Claims = { sub: string; session_id: string; aal: string; is_anonymous: boolean }

const open = (url: string, max: number) =>
  postgres(url, {
    max,
    prepare: false,
    max_pipeline: 1,
    ssl: ['localhost', '127.0.0.1'].includes(new URL(url).hostname) ? false : 'require',
    connect_timeout: 5,
    idle_timeout: 20,
  })

let app: postgres.Sql | undefined
let worker: postgres.Sql | undefined

/** The only way team code reads or writes for a person. The database decides what these claims can reach. */
export function asPerson<T>(claims: Claims, run: (t: Tx) => Promise<T>): Promise<T> {
  app ??= open(need('TEAM_DATABASE_URL'), 3)
  const { sub, session_id, aal, is_anonymous } = claims
  return app.begin(async (t) => {
    await t`select set_config('request.jwt.claims', ${JSON.stringify({ sub, session_id, aal, is_anonymous })}, true), set_config('statement_timeout', '5000', true)`
    return run(t)
  }) as Promise<T>
}

/** Sign-in and background jobs. This login can run a short list of functions and read no table. */
export function asWorker<T>(run: (t: Tx) => Promise<T>): Promise<T> {
  worker ??= open(need('TEAM_WORKER_DATABASE_URL'), 2)
  return worker.begin(async (t) => {
    await t`select set_config('statement_timeout', '15000', true)`
    return run(t)
  }) as Promise<T>
}
