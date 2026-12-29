import Link from 'next/link'
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'

const pill =
  'inline-flex min-h-[52px] items-center justify-center gap-2 whitespace-nowrap rounded-full border px-6 text-base font-semibold outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#7D9CCB] disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none'
const looks = {
  primary: 'border-[#FAFAFA] bg-[#FAFAFA] text-[#0A0A0A] hover:bg-white/85',
  quiet: 'border-white/20 bg-transparent text-[#FAFAFA] hover:border-white/50 aria-pressed:border-[#7D9CCB] aria-pressed:bg-[#17304F]',
  danger: 'border-[#F87171]/45 bg-transparent text-[#F87171] hover:border-[#F87171]',
}
export type Look = keyof typeof looks
export const cardClass = 'rounded-[28px] border border-white/[0.08] bg-[#111827]'
const join = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ')

export function Button({ look = 'primary', className, type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { look?: Look }) {
  return <button type={type} className={join(pill, looks[look], className)} {...rest} />
}

export function ButtonLink({ href, look = 'primary', className, children }: { href: string; look?: Look; className?: string; children: ReactNode }) {
  return <Link href={href} className={join(pill, looks[look], className)}>{children}</Link>
}

export function Title({ children, small }: { children: ReactNode; small?: boolean }) {
  return <h1 className={join('font-heading font-semibold leading-[1.08] tracking-[-0.02em] text-balance', small ? 'text-[clamp(32px,3.8vw,52px)]' : 'text-[clamp(36px,4.4vw,60px)]')}>{children}</h1>
}

export function Heading({ children }: { children: ReactNode }) {
  return <h2 className="font-heading text-[28px] font-semibold leading-tight">{children}</h2>
}

export function Note({ children, tone }: { children: ReactNode; tone?: 'warn' | 'good' | 'bad' }) {
  return <p className={join('text-lg leading-relaxed', tone === 'warn' ? 'text-[#E3A84A]' : tone === 'good' ? 'text-[#4ADE80]' : tone === 'bad' ? 'text-[#F87171]' : 'text-[#D4D4D4]')}>{children}</p>
}

export function Top({ title, note, action }: { title: ReactNode; note?: ReactNode; action?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-3">
        <Title>{title}</Title>
        {note && <Note>{note}</Note>}
      </div>
      {action}
    </header>
  )
}

export function Back({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-1 self-start text-[17px] font-semibold text-[#7D9CCB] hover:text-[#B9CBE6]">
      <span aria-hidden="true">‹</span> {children}
    </Link>
  )
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={join(cardClass, 'min-w-0 p-6 sm:p-10', className)}>{children}</section>
}

export function Hero({ art, children }: { art: ReactNode; children: ReactNode }) {
  return (
    <section className={join(cardClass, 'flex flex-wrap items-center gap-10 p-6 sm:p-10 lg:p-14')}>
      <div className="flex min-w-0 flex-[3_1_300px] flex-col items-start gap-5">{children}</div>
      <div className="min-w-0 flex-[2_1_240px]">{art}</div>
    </section>
  )
}

export function Door({ href, art, title, note, tone }: { href: string; art: ReactNode; title: ReactNode; note?: ReactNode; tone?: 'warn' }) {
  return (
    <Link href={href} className={join(cardClass, 'flex min-w-0 flex-col gap-2.5 p-6 outline-offset-4 transition-colors hover:border-white/25 focus-visible:outline-2 focus-visible:outline-[#7D9CCB] motion-reduce:transition-none sm:p-9')}>
      {art}
      <span className="mt-auto pt-5 font-heading text-[28px] font-semibold leading-tight">{title}</span>
      {note && <span className={join('text-[17px] leading-normal', tone === 'warn' ? 'text-[#E3A84A]' : 'text-[#D4D4D4]')}>{note}</span>}
    </Link>
  )
}

export function Grid({ children, min = 300 }: { children: ReactNode; min?: number }) {
  return <div className="grid gap-6" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${min}px), 1fr))` }}>{children}</div>
}

export function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>
}

export function Field({ label, hint, error, id, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; hint?: string; error?: string }) {
  const note = error ?? hint
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-semibold">{label}</label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        className={join('min-h-[72px] w-full rounded-[20px] border border-white/20 bg-[#0D1320] px-6 text-xl text-[#FAFAFA] placeholder:text-[#8B93A3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D9CCB]', className)}
        {...rest}
      />
      {note && <p id={`${id}-note`} className={error ? 'text-[#F87171]' : 'text-[#A3A3A3]'}>{note}</p>}
    </div>
  )
}

const FACES = ['bg-[#7D9CCB] text-[#0A0A0A]', 'bg-[#B9CBE6] text-[#0A0A0A]', 'bg-[#4F6F9F] text-[#FAFAFA]', 'bg-[#2D4A73] text-[#FAFAFA]', 'bg-[#22395A] text-[#FAFAFA]']

export function initials(name: string) {
  const words = name.trim().split(/\s+/)
  return ((words[0]?.[0] ?? '') + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase()
}

export function Face({ name, owner, size = 40 }: { name: string; owner?: boolean; size?: number }) {
  const pick = [...name].reduce((n, c) => n + c.charCodeAt(0), 0) % FACES.length
  return (
    <span aria-hidden="true" className={join('inline-flex shrink-0 items-center justify-center rounded-full font-semibold', owner ? 'bg-[#FAFAFA] text-[#0A0A0A]' : FACES[pick])} style={{ width: size, height: size, fontSize: Math.max(11, size * 0.36) }}>
      {initials(name)}
    </span>
  )
}
