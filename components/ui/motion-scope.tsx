'use client'

import { type ReactNode, useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

/**
 * Coordinates ambient CSS animations within `[data-motion-zone]` descendants:
 * pauses keyframes and releases promoted GPU layers when a zone leaves the
 * viewport (with a small pre-wake margin) or when the browser tab is hidden.
 */
export function MotionScope({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scope = root.current
    if (!scope || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.toggleAttribute('data-motion-visible', entry.isIntersecting)
        }
      },
      { rootMargin: '80px 0px' },
    )

    const syncVisibility = () => {
      scope.toggleAttribute('data-motion-hidden', document.hidden)
    }

    for (const zone of scope.querySelectorAll('[data-motion-zone]')) {
      observer.observe(zone)
    }

    scope.setAttribute('data-motion-ready', '')
    syncVisibility()
    document.addEventListener('visibilitychange', syncVisibility)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  }, [])

  return (
    <div ref={root} className={cn('motion-scope home-motion', className)}>
      {children}
    </div>
  )
}
