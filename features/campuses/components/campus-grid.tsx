'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useDeferredValue, useMemo, useState } from 'react'
import { campusCities, campuses } from '@/features/campuses/data'
import { CampusCard } from './campus-card'

const ALL = 'Semua'

export function CampusGrid() {
  const [query, setQuery] = useState('')
  const [city, setCity] = useState(ALL)
  const deferredQuery = useDeferredValue(query)

  const filtered = useMemo(() => {
    const term = deferredQuery.trim().toLowerCase()
    return campuses.filter((campus) => {
      if (city !== ALL && campus.city !== city) return false
      if (!term) return true
      return [campus.short, campus.name, campus.city, campus.type]
        .join(' ')
        .toLowerCase()
        .includes(term)
    })
  }, [deferredQuery, city])

  const isFiltering = query.trim().length > 0 || city !== ALL

  return (
    <div className="mt-7">
      <div className="flex flex-col gap-3">
        <div className="relative max-w-md">
          <label htmlFor="cari-kampus" className="sr-only">
            Cari kampus
          </label>
          <svg
            viewBox="0 0 24 24"
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-ink/50"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
            <path d="m15.5 15.5 5 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          <input
            id="cari-kampus"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari kampus atau kota…"
            className="input-paper"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCity(ALL)}
            data-active={city === ALL}
            className="chip"
            aria-pressed={city === ALL}
          >
            {ALL}
            <span className="text-[0.58rem] opacity-60">{campuses.length}</span>
          </button>
          {campusCities.map((item) => {
            const count = campuses.filter((campus) => campus.city === item).length
            return (
              <button
                key={item}
                type="button"
                onClick={() => setCity(item)}
                data-active={city === item}
                className="chip"
                aria-pressed={city === item}
              >
                {item}
                <span className="text-[0.58rem] opacity-60">{count}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-muted" aria-live="polite">
          <span className="text-ink">{filtered.length}</span> dari {campuses.length} kampus
        </p>
        {isFiltering ? (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setCity(ALL)
            }}
            className="text-xs font-extrabold text-violet underline decoration-2 underline-offset-4"
          >
            Reset
          </button>
        ) : null}
      </div>

      <AnimatePresence mode="popLayout" initial={false}>
        {filtered.length > 0 ? (
          <motion.ul
            key="grid"
            layout
            className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
          >
            {filtered.map((campus) => (
              <motion.li
                key={campus.slug}
                layout="position"
                initial={{ opacity: 0, scale: 0.94, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <CampusCard campus={campus} />
              </motion.li>
            ))}
          </motion.ul>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="paper mt-4 px-5 py-12 text-center"
          >
            <p className="font-display text-xl font-extrabold">Belum ketemu.</p>
            <p className="mt-1 text-sm font-medium text-muted">
              Coba kata lain, atau lihat semua kampus.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setCity(ALL)
              }}
              className="btn btn-violet btn-sm mt-4"
            >
              Tampilkan semua
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
