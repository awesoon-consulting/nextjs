import type { Metadata, Viewport } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { Inter, Sora } from 'next/font/google'
import { connection } from 'next/server'
import '@/app/globals.css'
import { teamMessages } from '@/src/lib/team/copy'
import { TEAM_TIME_ZONE } from '@/src/lib/team/env'
import { currentMember, doorLanguage } from '@/src/lib/team/session'

const sora = Sora({ subsets: ['latin'], variable: '--font-heading', display: 'swap', weight: ['600', '700'] })
const inter = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap', weight: ['400', '500', '600', '700'] })

export const metadata: Metadata = {
  title: 'Awesoon team',
  robots: { index: false, follow: false, noarchive: true },
}

export const viewport: Viewport = { themeColor: '#0A0A0A', colorScheme: 'dark' }

export default async function TeamLayout({ children }: { children: React.ReactNode }) {
  await connection()
  const member = await currentMember().then((s) => s.member, () => null)
  const language = member?.language ?? (await doorLanguage())
  return (
    <html lang={language} className={`dark ${sora.variable} ${inter.variable}`} style={{ colorScheme: 'dark' }}>
      <body className="font-body bg-primary text-base text-[#FAFAFA] antialiased">
        <NextIntlClientProvider locale={language} messages={teamMessages(language)} timeZone={member?.timeZone ?? TEAM_TIME_ZONE} now={new Date()} formats={{}}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
