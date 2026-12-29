'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { NavItem } from './Shell'

const under = (path: string, base: string) => path === base || path.startsWith(`${base}/`)

export default function NavLinks({ items }: { items: NavItem[] }) {
  const path = usePathname()
  return (
    <div className="flex gap-1 md:flex-col">
      {items.map((item) => {
        const here = item.href === '/team' ? path === '/team' : [item.href, ...(item.also ?? [])].some((base) => under(path, base))
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={here ? 'page' : undefined}
            className="flex min-h-[52px] flex-1 items-center justify-center rounded-2xl px-2 text-[17px] font-medium text-[#A3A3A3] hover:text-white aria-[current]:bg-[#17304F] aria-[current]:font-semibold aria-[current]:text-white md:flex-none md:justify-start md:px-4"
          >
            {item.label}
          </Link>
        )
      })}
    </div>
  )
}
