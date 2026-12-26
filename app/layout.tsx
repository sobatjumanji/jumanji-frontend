import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from 'next/font/google'
import { Suspense } from 'react'
import { PageTransition } from '@/components/layout/page-transition'
import { SiteTelemetry } from '@/components/layout/site-telemetry'
import { site } from '@/lib/site'
import './globals.css'

const display = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

const body = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: `Jumanji ${site.edition} — ${site.theme} | ${site.school}`,
    template: `%s · Jumanji ${site.edition}`,
  },
  description: `${site.theme}: ${site.subtitle}. Campus expo tahunan ${site.school} dengan ${site.campusCount} kampus, ${site.eventDateLabel} di ${site.venue}. ${site.tagline}`,
  applicationName: `Jumanji ${site.edition}`,
  keywords: [
    'Jumanji',
    'MAN 1 Jember',
    'campus expo',
    'supernova',
    'kampus',
    'alumni',
    'kelas XII',
  ],
  openGraph: {
    title: `Jumanji ${site.edition} — ${site.theme}`,
    description: `${site.subtitle}. ${site.eventDateLabel} · ${site.venue}.`,
    type: 'website',
    locale: 'id_ID',
    siteName: `Jumanji ${site.edition}`,
  },
}

export const viewport: Viewport = {
  themeColor: '#efe6ff',
  colorScheme: 'light',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-dvh antialiased">
        <a
          href="#konten"
          className="sr-only-focusable fixed top-3 left-3 z-[100] rounded-full border-[3px] border-ink bg-pearl px-4 py-2 text-sm font-extrabold text-ink shadow-[3px_3px_0_var(--ink)]"
        >
          Lewati ke konten
        </a>
        <div className="paper-bg" aria-hidden="true" />
        <div className="nova-sky" aria-hidden="true" />
        {children}
        <Suspense fallback={null}><PageTransition /></Suspense>
        <Suspense fallback={null}><SiteTelemetry /></Suspense>
      </body>
    </html>
  )
}
