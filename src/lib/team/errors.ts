export type Code =
  | 'signed_out'
  | 'not_found'
  | 'invalid'
  | 'taken'
  | 'reserved'
  | 'conflict'
  | 'limited'
  | 'stopped'
  | 'wrong_code'
  | 'expired'
  | 'has_tasks'
  | 'unavailable'

export type Result<T = undefined> = { ok: true; data: T } | { ok: false; code: Code; field?: string }

export class TeamError extends Error {
  constructor(public code: Code, public field?: string) {
    super(code)
  }
}

/** Not allowed and not found look the same, so a guessed id tells nobody that a record exists. */
export function codeOf(error: unknown): Code {
  if (error instanceof TeamError) return error.code
  const { code, message = '' } = (error ?? {}) as { code?: string; message?: string }
  switch (code) {
    case '42501':
    case 'P0002':
    case '23503':
      return 'not_found'
    case '23505':
      return 'taken'
    case 'TM409':
      return 'conflict'
    case 'TM429':
      return message.includes('stopped') ? 'stopped' : 'limited'
    case '22023':
      return message.includes('reserved') ? 'reserved' : 'invalid'
    case '22P02':
    case '23514':
    case '23502':
    case '22007':
    case '22008':
      return 'invalid'
    default:
      return 'unavailable'
  }
}
