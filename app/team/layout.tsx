import type { Metadata, Viewport } from 'next'
import { Inter, Sora } from 'next/font/google'
import { connection } from 'next/server'
import '@/app/globals.css'

const sora = Sora({ subsets: ['latin'], variable: '--font-heading', display: 'swap', weight: ['600', '700'] })
const inter = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap', weight: ['400', '500', '600', '700'] })

export const metadata: Metadata = {
  title: 'Awesoon team',
  robots: { index: false, follow: false, noarchive: true },
}

export const viewport: Viewport = { themeColor: '#0A0A0A', colorScheme: 'dark' }

export default async function TeamLayout({ children }: { children: React.ReactNode }) {
  await connection()
  return (
    <html lang="en" className={`dark ${sora.variable} ${inter.variable}`} style={{ colorScheme: 'dark' }}>
      <body className="font-body bg-primary text-white antialiased">{children}</body>
    </html>
  )
}
