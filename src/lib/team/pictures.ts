import { lookup } from 'node:dns'
import { get } from 'node:https'
import { BlockList, isIP, type LookupFunction } from 'node:net'

const blocked = new BlockList()
for (const [net, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3]] as const) blocked.addSubnet(net, bits, 'ipv4')

/** Only ordinary public IPv4 addresses. Anything else could be inside our own network. */
export const publicAddress = (address: string) => isIP(address) === 4 && !blocked.check(address, 'ipv4')

// Checked at the moment of connecting, so a name cannot change its address between the check and the request.
const safeLookup: LookupFunction = (host, _options, done) =>
  lookup(host, { all: true, family: 4 }, (error, found) => {
    if (error || !found.length || !found.every((a) => publicAddress(a.address))) return done(error ?? new Error('address not allowed'), '')
    if ((_options as { all?: boolean }).all) return (done as unknown as (e: null, a: typeof found) => void)(null, found)
    done(null, found[0].address, 4)
  })

const TYPES = /^image\/(png|jpe?g|gif|webp)$/

/** Loads one picture for the reader, so the sender sees our server and not them. Null when it is not a small, plain picture. */
export function loadPicture(url: string, max: number, hops = 3): Promise<string | null> {
  return new Promise((resolve) => {
    let at: URL
    try {
      at = new URL(url)
    } catch {
      return resolve(null)
    }
    if (at.protocol !== 'https:' || (at.port && at.port !== '443') || at.username || isIP(at.hostname.replace(/^\[|]$/g, ''))) return resolve(null)
    const request = get(at, { lookup: safeLookup, timeout: 5000, headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'image/png,image/jpeg,image/gif,image/webp' } }, (response) => {
      const { statusCode = 0, headers } = response
      if (statusCode >= 300 && statusCode < 400 && headers.location && hops > 0) {
        response.destroy()
        return resolve(URL.canParse(headers.location, at.href) ? loadPicture(new URL(headers.location, at).href, max, hops - 1) : null)
      }
      const type = (headers['content-type'] ?? '').split(';')[0].trim().toLowerCase()
      if (statusCode !== 200 || !TYPES.test(type)) return response.destroy(), resolve(null)
      const chunks: Buffer[] = []
      let size = 0
      response.on('data', (chunk: Buffer) => {
        size += chunk.length
        if (size > max) return response.destroy(), resolve(null)
        chunks.push(chunk)
      })
      response.on('end', () => resolve(`data:${type};base64,${Buffer.concat(chunks).toString('base64')}`))
      response.on('error', () => resolve(null))
      response.on('close', () => resolve(null))
    })
    request.setTimeout(8000, () => request.destroy())
    request.on('error', () => resolve(null))
  })
}

export async function loadPictures(urls: string[], total = 2_400_000) {
  const found = new Map<string, string>()
  let left = total
  for (let i = 0; i < Math.min(urls.length, 40) && left > 0; i += 8) {
    const batch = urls.slice(i, i + 8)
    const loaded = await Promise.all(batch.map((url) => loadPicture(url, Math.min(left, 1_000_000))))
    loaded.forEach((data, n) => {
      if (data && data.length <= left) {
        left -= data.length
        found.set(batch[n], data)
      }
    })
  }
  return found
}
