import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { setRequestLocale } from 'next-intl/server'
import { siteConfig } from '@/src/config/site'
import AnimateIn from '@/src/components/ui/AnimateIn'
import ManageCookiesButton from './ManageCookiesButton'
import { en } from './en'
import { fr } from './fr'
import { es } from './es'
import type { SiteLegalDoc, SiteLegalSet } from './types'

const sets: Record<string, SiteLegalSet> = { en, fr, es }

export function siteLegal(locale: string, kind: keyof SiteLegalSet): SiteLegalDoc {
  return (sets[locale] ?? en)[kind]
}

export function siteLegalMetadata(locale: string, kind: keyof SiteLegalSet): Metadata {
  const doc = siteLegal(locale, kind)
  return { title: doc.title, description: doc.lead, robots: { index: false, follow: true } }
}

const linkClass = 'text-secondary dark:text-[#7D9CCB] underline underline-offset-4 hover:text-[#FAFAFA]'
const sectionClass =
  'rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-primary dark:shadow-none'
const cellClass = 'border border-neutral-200 p-3 align-top dark:border-white/10'
const headClass = `${cellClass} bg-neutral-50 text-left font-semibold text-text-primary dark:bg-secondary/40`

const TOKENS: Record<string, string> = {
  privacyEmail: siteConfig.contact.privacyEmail,
  email: siteConfig.contact.email,
  gamesEmail: siteConfig.contact.gamesEmail,
  address: siteConfig.contact.address,
}
const EMAIL_TOKENS = new Set(['privacyEmail', 'email', 'gamesEmail'])

function rich(text: string, locale: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /\[([^\]]+)\]\(([^)]+)\)|\{(\w+)\}/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    if (m[1]) {
      const href = m[2]
      out.push(
        href.startsWith('/') ? (
          <Link key={m.index} href={`/${locale}${href}`} className={linkClass}>
            {m[1]}
          </Link>
        ) : (
          <a key={m.index} href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
            {m[1]}
          </a>
        )
      )
    } else {
      const value = TOKENS[m[3]] ?? m[0]
      out.push(
        EMAIL_TOKENS.has(m[3]) ? (
          <a key={m.index} href={`mailto:${value}`} className={linkClass}>
            {value}
          </a>
        ) : (
          value
        )
      )
    }
    last = re.lastIndex
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export function SiteLegalPage({ locale, kind }: { locale: string; kind: keyof SiteLegalSet }) {
  setRequestLocale(locale)
  const doc = siteLegal(locale, kind)

  return (
    <div className="min-h-screen bg-surface pt-16">
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <AnimateIn variant="slide-up" threshold={0.08}>
          <div className="mb-12">
            <h1 className="mb-2 font-heading text-4xl font-bold text-text-primary">{doc.title}</h1>
            <p className="mb-4 text-sm text-text-muted">{doc.updated}</p>
            <p className="text-lg text-text-secondary">{doc.lead}</p>
          </div>
        </AnimateIn>

        <div className="space-y-6 text-text-secondary">
          {doc.sections.map((s, i) => (
            <AnimateIn key={s.id} variant="slide-up" delay={60 + i * 40} threshold={0.03}>
              <section id={s.id} aria-labelledby={`${kind}-${s.id}`} className={sectionClass}>
                <h2 id={`${kind}-${s.id}`} className="mb-4 font-heading text-2xl font-bold text-text-primary">
                  {s.h}
                </h2>
                {s.p?.map((para, j) => (
                  <p key={j} className="mt-3 first:mt-0">
                    {rich(para, locale)}
                  </p>
                ))}
                {s.list && (
                  <ul className="mt-3 ml-6 list-disc space-y-1.5">
                    {s.list.map((item, j) => (
                      <li key={j}>{rich(item, locale)}</li>
                    ))}
                  </ul>
                )}
                {s.table && (
                  <div className="mt-4 overflow-x-auto rounded-xl border border-neutral-200 dark:border-white/10">
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr>
                          {s.table.head.map((h) => (
                            <th key={h} scope="col" className={headClass}>
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {s.table.rows.map((row, j) => (
                          <tr key={j}>
                            {row.map((cell, k) => (
                              <td key={k} className={k === 0 && kind === 'cookies' ? `${cellClass} font-mono text-xs` : cellClass}>
                                {rich(cell, locale)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {s.manageButton && (
                  <div className="mt-4">
                    <ManageCookiesButton label={s.manageButton} />
                  </div>
                )}
                {s.after?.map((para, j) => (
                  <p key={j} className="mt-3">
                    {rich(para, locale)}
                  </p>
                ))}
              </section>
            </AnimateIn>
          ))}
        </div>
      </div>
    </div>
  )
}
