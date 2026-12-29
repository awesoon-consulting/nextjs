/** People type "a@x.com, Name <b@y.com>; c@z.com". */
export function addressList(text: string) {
  const all = text.split(/[,;\n]+/).map((part) => (part.match(/<([^<>]+)>/)?.[1] ?? part).trim().toLowerCase()).filter(Boolean)
  return [...new Set(all)]
}

export function replyTo(message: { direction: 'in' | 'out'; from: string; reply_to?: string[]; to: string[]; cc: string[] }, own: string[], all: boolean) {
  const mine = new Set(own)
  const others = (list: string[]) => [...new Set(list.map((a) => a.toLowerCase()))].filter((a) => !mine.has(a))
  const to = message.direction === 'in' ? (message.reply_to?.length ? message.reply_to : [message.from]) : others(message.to)
  const cc = all ? others([...message.to, ...message.cc]).filter((a) => !to.includes(a)) : []
  return { to, cc }
}
