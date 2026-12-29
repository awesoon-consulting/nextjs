import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import sanitize from 'sanitize-html'

const unescape = (text: string) => text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;|\u00a0/g, ' ').replace(/&amp;/g, '&')

/** The words of a designed email, for people who read it plain. A link shows where it really goes. */
export function htmlToText(html: string) {
  const linked = sanitize(html, {
    allowedTags: ['a', 'br', 'p', 'div', 'tr', 'li', 'h1', 'h2', 'h3', 'h4', 'blockquote', 'pre'],
    allowedAttributes: { a: ['href'] },
    allowedSchemes: ['http', 'https', 'mailto'],
    nonTextTags: ['script', 'style', 'textarea', 'option', 'noscript', 'title', 'head'],
  })
  const broken = linked
    .replace(/\s+/g, ' ')
    .replace(/<a href="([^"]*)">(.*?)<\/a>/g, (_, href: string, inside: string) => (!inside.replace(/<[^>]*>/g, '').trim() ? '' : inside.includes(href) || href.startsWith('mailto:') ? inside : `${inside} (${href})`))
    .replace(/<br\s*\/?>|<\/(p|div|tr|li|h[1-4]|blockquote|pre)>/g, '\n')
  return unescape(broken.replace(/<[^>]*>/g, ''))
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export type Picture = { url: string }

/** A designed email made safe: no scripts, forms, frames or outside addresses. Outside pictures are listed, not loaded. */
export function cleanHtml(html: string, embedded: Map<string, string> = new Map()) {
  const pictures: string[] = []
  const clean = sanitize(html, {
    allowedTags: ['a', 'b', 'strong', 'i', 'em', 'u', 's', 'br', 'p', 'div', 'span', 'center', 'font', 'hr', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'pre', 'code', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'caption', 'img', 'small', 'sub', 'sup'],
    allowedAttributes: {
      '*': ['style', 'align', 'valign', 'width', 'height', 'bgcolor', 'dir', 'lang'],
      a: ['href', 'target', 'rel'],
      img: ['src', 'alt'],
      table: ['border', 'cellpadding', 'cellspacing', 'role'],
      td: ['colspan', 'rowspan'],
      th: ['colspan', 'rowspan'],
      font: ['color', 'size', 'face'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: { img: ['data'] },
    allowProtocolRelative: false,
    nonTextTags: ['script', 'style', 'textarea', 'option', 'noscript', 'title', 'head'],
    transformTags: {
      a: (tagName, attribs) => ({ tagName, attribs: { ...attribs, target: '_blank', rel: 'noopener noreferrer' } }),
      '*': (tagName, attribs) => {
        // CSS can also call out (url, image-set) or cover the page, so only plain declarations stay.
        const style = (attribs.style ?? '').split(';').filter((part) => /^[\s\w-]+:[^()\\@]*(rgba?\([\d\s.,%/]+\)[^()\\@]*)*$/.test(part) && !/^\s*(position|behavior|-moz-binding|content|cursor|z-index)/i.test(part)).join(';')
        if (tagName !== 'img') return { tagName, attribs: { ...attribs, style } }
        const src = attribs.src ?? ''
        if (/^https:\/\//i.test(src)) {
          pictures.push(src)
          return { tagName, attribs: { ...attribs, style, src: embedded.get(src) ?? '' } }
        }
        return { tagName, attribs: { ...attribs, style, src: /^data:image\/(png|jpe?g|gif|webp);base64,[a-z\d+/=\s]+$/i.test(src) ? src : '' } }
      },
    },
  })
  return { html: clean, pictures: [...new Set(pictures)] }
}

/** Svix signature: HMAC of "id.timestamp.body". Old messages are refused, so a copied one cannot be replayed later. */
export function webhookOk(headers: Headers, body: string, secret: string, now = Date.now()) {
  const id = headers.get('svix-id')
  const at = headers.get('svix-timestamp')
  if (!id || !at || !(Math.abs(now / 1000 - Number(at)) <= 300)) return false
  const expected = createHmac('sha256', Buffer.from(secret.replace(/^whsec_/, ''), 'base64')).update(`${id}.${at}.${body}`).digest()
  return (headers.get('svix-signature') ?? '').split(' ').some((part) => {
    const [version, signature] = part.split(',')
    const given = Buffer.from(signature ?? '', 'base64')
    return version === 'v1' && given.length === expected.length && timingSafeEqual(given, expected)
  })
}

/** The same input always makes the same id, so a second try writes over the first instead of beside it. */
export function stableId(...parts: string[]) {
  const h = createHash('sha256').update(parts.join('\n')).digest('hex')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`
}

export const nameOf = (from: string) => {
  const name = from.match(/^\s*"?([^"<]*?)"?\s*<[^>]+>\s*$/)?.[1]?.trim()
  return name || null
}
export const messageIds = (value: unknown) => [...String(value ?? '').matchAll(/<[^<>\s]+>/g)].map((m) => m[0])
