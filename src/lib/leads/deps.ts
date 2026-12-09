import { readLeadEnv } from './env'
import { mirrorLeadToSheet } from './mirror'
import { createLeadStore } from './store'
import type { LeadDeps } from './submit'

export function leadDeps(): LeadDeps {
  return { env: readLeadEnv(), store: createLeadStore(), fetch, now: () => new Date(), mirror: mirrorLeadToSheet }
}
