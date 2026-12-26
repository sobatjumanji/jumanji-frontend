'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion'

type Phase = 'idle' | 'in' | 'hold' | 'out'

const COVER_MS = 340
const UNVEIL_MS = 380
const HOLD_MIN_MS = 65
const SAFETY_TIMEOUT_MS = 1800

function normalizePath(path: string) {
  return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path
}

function isCampusDetailPath(path: string) {
  return /^\/kampus\/[^/]+$/.test(normalizePath(path))
}

export function PageTransition() {
  const router = useRouter()
  const pathname = usePathname()
  const reduce = usePrefersReducedMotion()

  const [phase, setPhase] = useState<Phase>('idle')
  const phaseRef = useRef<Phase>('idle')
  const timersRef = useRef<number[]>([])
  const rafsRef = useRef<number[]>([])

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id)
    timersRef.current = []
    for (const id of rafsRef.current) window.cancelAnimationFrame(id)
    rafsRef.current = []
  }, [])

  const setPhaseSync = useCallback((next: Phase) => {
    phaseRef.current = next
    setPhase(next)
  }, [])

  const unveil = useCallback(() => {
    clearTimers()
    setPhaseSync('out')
    const doneId = window.setTimeout(() => {
      setPhaseSync('idle')
    }, UNVEIL_MS + 30)
    timersRef.current.push(doneId)
  }, [clearTimers, setPhaseSync])

  // Reveal the new page once Next.js commits the route behind the solid curtain.
  useEffect(() => {
    if (phaseRef.current !== 'hold' && phaseRef.current !== 'in') return
    clearTimers()

    const raf1 = window.requestAnimationFrame(() => {
      const raf2 = window.requestAnimationFrame(() => {
        const settleId = window.setTimeout(() => {
          unveil()
        }, HOLD_MIN_MS)
        timersRef.current.push(settleId)
      })
      rafsRef.current.push(raf2)
    })
    rafsRef.current.push(raf1)
  }, [pathname, clearTimers, unveil])

  useEffect(() => {
    if (reduce) return

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }

      const target = event.target as Element | null
      const anchor = target?.closest<HTMLAnchorElement>('a[href]')
      if (!anchor) return
      if (
        anchor.hasAttribute('download') ||
        (anchor.target && anchor.target !== '_self') ||
        anchor.dataset.noTransition !== undefined
      ) {
        return
      }

      const rawHref = anchor.getAttribute('href')
      if (!rawHref || rawHref.startsWith('#')) return

      let url: URL
      try {
        url = new URL(anchor.href, window.location.href)
      } catch {
        return
      }

      if (url.origin !== window.location.origin) return
      if (url.protocol !== 'http:' && url.protocol !== 'https:') return

      const currentPath = normalizePath(window.location.pathname)
      const targetPath = normalizePath(url.pathname)

      // Same-pathname links (e.g. /#rundown on /) scroll natively without a curtain.
      if (targetPath === currentPath) return

      // Skip the full-page curtain on /kampus/[slug] navigations (entering,
      // stepping between campuses, or returning from a dossier to /kampus).
      if (
        isCampusDetailPath(targetPath) ||
        (isCampusDetailPath(currentPath) && targetPath === '/kampus')
      ) {
        return
      }

      if (phaseRef.current === 'in' || phaseRef.current === 'hold') {
        event.preventDefault()
        return
      }

      event.preventDefault()

      const parentDialog = anchor.closest('dialog')
      if (parentDialog?.open) parentDialog.close()

      const dest = `${url.pathname}${url.search}${url.hash}`

      clearTimers()
      setPhaseSync('in')
      router.prefetch(dest)

      const pushId = window.setTimeout(() => {
        setPhaseSync('hold')
        router.push(dest)

        const safetyId = window.setTimeout(() => {
          if (phaseRef.current === 'hold') unveil()
        }, SAFETY_TIMEOUT_MS)
        timersRef.current.push(safetyId)
      }, COVER_MS)

      timersRef.current.push(pushId)
    }

    document.addEventListener('click', onClick, true)
    return () => {
      document.removeEventListener('click', onClick, true)
    }
  }, [reduce, router, clearTimers, setPhaseSync, unveil])

  useEffect(() => {
    if (reduce && phaseRef.current !== 'idle') {
      clearTimers()
      setPhaseSync('idle')
    }
    return () => clearTimers()
  }, [reduce, clearTimers, setPhaseSync])

  if (reduce) return null

  return (
    <div
      className="page-curtain"
      data-phase={phase}
      aria-hidden="true"
    >
      <div className="page-curtain__sheet">
        <div className="page-curtain__pattern" />
      </div>
    </div>
  )
}
