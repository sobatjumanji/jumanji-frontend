import { Suspense, type ReactNode } from 'react'
import { SiteFooter } from './site-footer'
import { SiteHeader } from './site-header'

export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}><SiteHeader /></Suspense>
      <main id="konten">{children}</main>
      <SiteFooter />
    </>
  )
}
