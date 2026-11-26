'use client'

import { type ReactNode, useEffect, useRef } from 'react'

export function HomeMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const page = root.current
    if (!page || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        entry.target.toggleAttribute('data-motion-visible', entry.isIntersecting)
      }
    })
    const syncVisibility = () => {
      page.toggleAttribute('data-motion-hidden', document.hidden)
    }

    for (const zone of page.querySelectorAll('[data-motion-zone]')) observer.observe(zone)
    page.setAttribute('data-motion-ready', '')
    syncVisibility()
    document.addEventListener('visibilitychange', syncVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  }, [])

  return <div ref={root} className="home-motion">{children}</div>
}
