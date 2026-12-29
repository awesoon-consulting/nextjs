export const ROLES = ['owner', 'staff', 'subcontractor'] as const
export type Role = (typeof ROLES)[number]

const everyone = ROLES
const team = ['owner', 'staff'] as const
const owner = ['owner'] as const

/** Who may start each operation. Which records they reach is decided again by the database, row by row. */
export const OPERATIONS = {
  'home.read': everyone,
  'me.read': everyone,
  'me.edit': everyone,
  'task.read': everyone,
  'task.answer': everyone,
  'task.edit': team,
  'file.read': everyone,
  'file.add': everyone,
  'time.own': everyone,
  'project.read': team,
  'directory.read': team,
  'lead.read': team,
  'lead.edit': team,
  'project.edit': owner,
  'lead.assign': owner,
  'time.decide': owner,
  'people.read': owner,
  'people.edit': owner,
  'settings.read': owner,
  'settings.edit': owner,
  'log.read': owner,
  'mail.read': everyone,
  'mail.write': everyone,
  'mail.claim': owner,
} as const satisfies Record<string, readonly Role[]>

export type Operation = keyof typeof OPERATIONS

export function can(role: Role, operation: Operation) {
  return (OPERATIONS[operation] as readonly Role[]).includes(role)
}
