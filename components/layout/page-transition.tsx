'use client'

import { usePathname, useRouter } from 'next/navigation'
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion'

type Phase = 'idle' | 'in' | 'hold' | 'out'

type Tile = {
  id: number
  origin: 'left center' | 'right center'
  delayIn: number
  delayOut: number
  shade: string
}

type Grid = {
  cols: number
  size: number
  tiles: Tile[]
}

const IN_DURATION_MS = 150
const IN_STAGGER_MS = 210
const COVER_TOTAL_MS = IN_DURATION_MS + IN_STAGGER_MS
const OUT_DURATION_MS = 175
const OUT_STAGGER_MS = 220
const UNVEIL_TOTAL_MS = OUT_DURATION_MS + OUT_STAGGER_MS + 35
const HOLD_MIN_MS = 55
const SAFETY_TIMEOUT_MS = 1800

// Supernova violet mosaic shades from bright core to cosmic edge.
const SHADES = ['#7b4dff', '#7140f8', '#6b3bf0', '#5e2de3', '#5221d6']

function normalizePath(path: string) {
  return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path
}

function buildGrid(vw: number, vh: number): Grid {
  const cols = vw >= 1280 ? 14 : vw >= 768 ? 10 : 7
  const size = Math.ceil((vw / cols) * 1.04)
  const rows = Math.max(6, Math.ceil(vh / size) + 1)
  const centerCol = (cols - 1) / 2
  const centerRow = (rows - 1) / 2
  const halfCols = Math.max(1, cols / 2)
  const halfRows = Math.max(1, rows / 2)
  const maxRow = Math.max(1, rows - 1)

  const tiles: Tile[] = []
  let id = 0

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Curtain IN: top-center outward cascade.
      const distIn = Math.hypot((c - centerCol) / halfCols, r / maxRow) / 1.42
      const delayIn = Math.round(Math.min(1, distIn) * IN_STAGGER_MS)

      // Curtain OUT: radial center-out iris dissolve.
      const distOut = Math.hypot((c - centerCol) / halfCols, (r - centerRow) / halfRows) / 1.42
      const clampedOut = Math.min(1, distOut)
      const delayOut = Math.round(clampedOut * OUT_STAGGER_MS)

      const shadeIndex = Math.min(SHADES.length - 1, Math.floor(clampedOut * SHADES.length))
      tiles.push({
        id: id++,
        origin: c % 2 === 0 ? 'left center' : 'right center',
        delayIn,
        delayOut,
        shade: SHADES[shadeIndex],
      })
    }
  }

  return { cols, size, tiles }
}

export function PageTransition() {
  const router = useRouter()
  const pathname = usePathname()
  const reduce = usePrefersReducedMotion()

  const [phase, setPhase] = useState<Phase>('idle')
  const [grid, setGrid] = useState<Grid | null>(null)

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
    }, UNVEIL_TOTAL_MS)
    timersRef.current.push(doneId)
  }, [clearTimers, setPhaseSync])

  // When Next.js commits the new route behind the solid curtain, give the DOM
  // and lazy above-the-fold assets a brief settle window, then unveil radially.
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

  // Global capture-phase click interceptor for internal route navigations.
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

      // Same-pathname links (e.g. /#rundown while on /) should scroll natively.
      if (normalizePath(url.pathname) === normalizePath(window.location.pathname)) return

      // Ignore duplicate clicks while the curtain is already closing/swapping.
      if (phaseRef.current === 'in' || phaseRef.current === 'hold') {
        event.preventDefault()
        return
      }

      event.preventDefault()

      // Close any open modal dialog (e.g. mobile menu) so it exits the top layer.
      const parentDialog = anchor.closest('dialog')
      if (parentDialog?.open) parentDialog.close()

      const dest = `${url.pathname}${url.search}${url.hash}`

      clearTimers()
      setGrid(buildGrid(window.innerWidth, window.innerHeight))
      setPhaseSync('in')

      // Start warming the destination RSC shell immediately while the curtain closes.
      router.prefetch(dest)

      const pushId = window.setTimeout(() => {
        setPhaseSync('hold')
        router.push(dest)

        // Safety valve so a canceled/failed route never traps the viewport.
        const safetyId = window.setTimeout(() => {
          if (phaseRef.current === 'hold') unveil()
        }, SAFETY_TIMEOUT_MS)
        timersRef.current.push(safetyId)
      }, COVER_TOTAL_MS)

      timersRef.current.push(pushId)
    }

    document.addEventListener('click', onClick, true)
    return () => {
      document.removeEventListener('click', onClick, true)
    }
  }, [reduce, router, clearTimers, setPhaseSync, unveil])

  // Clean up timers on unmount and reset if reduced motion turns on mid-flight.
  useEffect(() => {
    if (reduce && phaseRef.current !== 'idle') {
      clearTimers()
      setPhaseSync('idle')
    }
    return () => clearTimers()
  }, [reduce, clearTimers, setPhaseSync])

  if (reduce || !grid) return null

  return (
    <div
      className="page-curtain"
      data-phase={phase}
      aria-hidden="true"
    >
      <div
        className="page-curtain__grid"
        style={{
          gridTemplateColumns: `repeat(${grid.cols}, ${grid.size}px)`,
          gridAutoRows: `${grid.size}px`,
        }}
      >
        {grid.tiles.map((tile) => (
          <span
            key={tile.id}
            className="page-curtain__tile"
            style={
              {
                '--tile-bg': tile.shade,
                '--tile-origin': tile.origin,
                '--d-in': `${tile.delayIn}ms`,
                '--d-out': `${tile.delayOut}ms`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  )
}
