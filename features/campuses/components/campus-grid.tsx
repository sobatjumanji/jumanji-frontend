'use client'

import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { campusCities, campuses } from '@/features/campuses/data'
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion'
import { CampusCard } from './campus-card'

const ALL = 'Semua'
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

const cityCounts = new Map<string, number>(
  campusCities.map((city) => [city, campuses.filter((campus) => campus.city === city).length]),
)

type Point = { x: number; y: number }

export function CampusGrid() {
  const reduce = usePrefersReducedMotion()
  const [query, setQuery] = useState('')
  const [city, setCity] = useState(ALL)

  const listRef = useRef<HTMLUListElement>(null)
  const itemRefs = useRef(new Map<string, HTMLLIElement>())
  const prevCoordsRef = useRef<Map<string, Point> | null>(null)
  const animsRef = useRef(new Map<string, Animation>())

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return campuses.filter((campus) => {
      if (city !== ALL && campus.city !== city) return false
      if (!term) return true
      return [campus.short, campus.name, campus.city, campus.type]
        .join(' ')
        .toLowerCase()
        .includes(term)
    })
  }, [query, city])

  const filteredKey = filtered.map((campus) => campus.slug).join(',')
  const isFiltering = query.trim().length > 0 || city !== ALL

  const snapshot = () => {
    if (reduce) {
      prevCoordsRef.current = null
      return
    }
    const list = listRef.current
    if (!list) {
      prevCoordsRef.current = new Map()
      return
    }
    const listRect = list.getBoundingClientRect()
    const coords = new Map<string, Point>()
    for (const [slug, node] of itemRefs.current) {
      const rect = node.getBoundingClientRect()
      coords.set(slug, { x: rect.left - listRect.left, y: rect.top - listRect.top })
    }
    prevCoordsRef.current = coords
  }

  useLayoutEffect(() => {
    const prevCoords = prevCoordsRef.current
    prevCoordsRef.current = null
    if (reduce || !prevCoords) return

    const list = listRef.current
    if (!list || typeof HTMLElement.prototype.animate !== 'function') return

    // Cancel any in-flight animations before reading clean final grid coordinates.
    for (const anim of animsRef.current.values()) anim.cancel()
    animsRef.current.clear()

    const listRect = list.getBoundingClientRect()
    let enterIndex = 0

    for (const [slug, node] of itemRefs.current) {
      const prev = prevCoords.get(slug)
      if (prev) {
        const rect = node.getBoundingClientRect()
        const dx = prev.x - (rect.left - listRect.left)
        const dy = prev.y - (rect.top - listRect.top)
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          const anim = node.animate(
            [
              { transform: `translate3d(${dx}px, ${dy}px, 0)` },
              { transform: 'translate3d(0, 0, 0)' },
            ],
            { duration: 280, easing: EASE },
          )
          animsRef.current.set(slug, anim)
          anim.onfinish = () => {
            if (animsRef.current.get(slug) === anim) animsRef.current.delete(slug)
          }
        }
      } else {
        const delay = Math.min(enterIndex * 18, 120)
        enterIndex += 1
        const anim = node.animate(
          [
            { opacity: 0, transform: 'translate3d(0, 12px, 0) scale(0.96)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
          ],
          { duration: 240, delay, easing: EASE, fill: 'backwards' },
        )
        animsRef.current.set(slug, anim)
        anim.onfinish = () => {
          if (animsRef.current.get(slug) === anim) animsRef.current.delete(slug)
        }
      }
    }
  }, [filteredKey, reduce])

  const updateQuery = (next: string) => {
    snapshot()
    setQuery(next)
  }

  const updateCity = (next: string) => {
    if (next === city) return
    snapshot()
    setCity(next)
  }

  const resetFilters = () => {
    snapshot()
    setQuery('')
    setCity(ALL)
  }

  return (
    <div className="mt-7">
      <div className="flex flex-col gap-3">
        <div className="group relative max-w-md">
          <label htmlFor="cari-kampus" className="sr-only">
            Cari kampus
          </label>
          <svg
            viewBox="0 0 24 24"
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-ink/50 transition-[color,transform] duration-200 ease-(--spring) group-focus-within:scale-110 group-focus-within:text-violet"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
            <path d="m15.5 15.5 5 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          <input
            id="cari-kampus"
            type="search"
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            placeholder="Cari kampus atau kota…"
            className="input-paper"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => updateCity(ALL)}
            data-active={city === ALL}
            className="chip cursor-pointer"
            aria-pressed={city === ALL}
          >
            {ALL}
            <span className="text-[0.58rem] opacity-60">{campuses.length}</span>
          </button>
          {campusCities.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => updateCity(item)}
              data-active={city === item}
              className="chip cursor-pointer"
              aria-pressed={city === item}
            >
              {item}
              <span className="text-[0.58rem] opacity-60">{cityCounts.get(item) ?? 0}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-muted" aria-live="polite">
          <span className="text-ink">{filtered.length}</span> dari {campuses.length} kampus
        </p>
        {isFiltering ? (
          <button
            type="button"
            onClick={resetFilters}
            className="cursor-pointer text-xs font-extrabold text-violet underline decoration-2 underline-offset-4"
          >
            Reset
          </button>
        ) : null}
      </div>

      {filtered.length > 0 ? (
        <ul
          ref={listRef}
          className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
        >
          {filtered.map((campus) => (
            <li
              key={campus.slug}
              ref={(node) => {
                if (node) itemRefs.current.set(campus.slug, node)
                else itemRefs.current.delete(campus.slug)
              }}
            >
              <CampusCard campus={campus} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="paper empty-pop mt-4 px-5 py-12 text-center">
          <p className="font-display text-xl font-extrabold">Belum ketemu.</p>
          <p className="mt-1 text-sm font-medium text-muted">
            Coba kata lain, atau lihat semua kampus.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="btn btn-violet btn-sm mt-4"
          >
            Tampilkan semua
          </button>
        </div>
      )}
    </div>
  )
}
