import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Role } from '@/src/lib/team/can'
import NavLinks from './NavLinks'
import { Face } from './ui'

export type NavItem = { href: string; label: string; also?: string[] }

export default function Shell({ nav, label, skip, person, children }: {
  nav: NavItem[]
  label: string
  skip: string
  person: { name: string; role: Role; roleLabel: string; href: string }
  children: ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-black">{skip}</a>
      <nav aria-label={label} className="flex shrink-0 flex-col gap-3 px-4 pt-4 md:sticky md:top-0 md:h-screen md:w-60 md:gap-10 md:border-r md:border-white/[0.08] md:px-5 md:py-7">
        <div className="flex items-center justify-between">
          <Link href="/team" className="flex min-h-11 items-center gap-3 px-2.5 font-heading text-lg font-semibold">
            <Image src="/images/team/cube.png" alt="" width={32} height={32} priority />
            Awesoon
          </Link>
          <Link href={person.href} aria-label={person.name} className="flex size-11 items-center justify-center md:hidden">
            <Face name={person.name} owner={person.role === 'owner'} size={36} />
          </Link>
        </div>
        <NavLinks items={nav} />
        <Link href={person.href} className="mt-auto hidden items-center gap-3 rounded-2xl px-2.5 py-2 md:flex">
          <Face name={person.name} owner={person.role === 'owner'} />
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-semibold">{person.name}</span>
            <span className="text-sm text-[#A3A3A3]">{person.roleLabel}</span>
          </span>
        </Link>
      </nav>
      <main id="main" tabIndex={-1} className="flex min-w-0 flex-1 flex-col gap-8 p-5 outline-none sm:gap-12 sm:p-10 lg:p-[72px]">{children}</main>
    </div>
  )
}
