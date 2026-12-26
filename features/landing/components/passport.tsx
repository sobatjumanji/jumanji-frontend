'use client'

import { useState } from 'react'
import { Sparkle, StarBurst } from '@/components/ui/stickers'
import { campuses } from '@/features/campuses/data'
import { cn } from '@/lib/utils'

const SEED = ['unesa', 'its', 'ugm', 'unair']

export function Passport() {
  const [stamped, setStamped] = useState<Set<string>>(() => new Set(SEED))

  const toggle = (slug: string) => {
    setStamped((current) => {
      const next = new Set(current)
      if (next.has(slug)) next.delete(slug)
      else next.add(slug)
      return next
    })
  }

  const count = stamped.size
  const percent = Math.round((count / campuses.length) * 100)

  return (
    <div className="paper relative overflow-hidden p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="label label--pearl">
            <Sparkle className="h-3 w-3" />
            Paspor bintang
          </span>
          <p className="mt-2 font-display text-lg leading-tight font-extrabold text-ink">
            Satu kartu, {campuses.length} stempel.
          </p>
        </div>
        <div className="text-right">
          <p className="font-display text-2xl leading-none font-extrabold tabular-nums text-ink">
            {count}
            <span className="text-sm font-bold text-muted">/{campuses.length}</span>
          </p>
          <p className="mt-1 text-[0.55rem] font-extrabold tracking-[0.14em] text-muted uppercase">
            Booth dicap
          </p>
        </div>
      </div>

      <div
        className="mt-3 h-2.5 overflow-hidden rounded-full border-2 border-ink bg-paper-3"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={campuses.length}
        aria-valuenow={count}
        aria-label="Booth yang sudah dicap"
      >
        <div
          className="h-full w-full origin-left rounded-full bg-magenta transition-transform duration-300 ease-(--ease)"
          style={{ transform: `scaleX(${percent / 100})` }}
        />
      </div>

      <ul className="mt-3.5 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
        {campuses.map((campus) => {
          const isStamped = stamped.has(campus.slug)
          return (
            <li key={campus.slug}>
              <button
                type="button"
                onClick={() => toggle(campus.slug)}
                aria-pressed={isStamped}
                aria-label={`${isStamped ? 'Hapus' : 'Beri'} stempel ${campus.short}`}
                className={cn(
                  'relative grid h-[52px] w-full place-items-center overflow-hidden rounded-xl border-2 px-1 text-center transition-colors',
                  isStamped
                    ? 'border-ink bg-pearl-soft shadow-[2px_2px_0_var(--ink)]'
                    : 'border-dashed border-ink/35 bg-paper text-ink-soft hover:border-ink/70 hover:bg-paper-3',
                )}
              >
                <span className="text-[0.52rem] leading-tight font-extrabold tracking-[0.04em] uppercase">
                  {campus.short}
                </span>
                {isStamped ? (
                  <StarBurst
                    className="slot-stamp pointer-events-none absolute top-1 right-1 h-4 w-4"
                    color="#FF3E9D"
                  />
                ) : null}
              </button>
            </li>
          )
        })}
      </ul>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-ink/20 pt-2.5">
        <p className="text-[0.58rem] font-extrabold tracking-[0.1em] text-muted uppercase" aria-live="polite">
          {count === 0
            ? 'Belum ada stempel'
            : count === campuses.length
              ? 'Semua booth dicap'
              : `${count} dari ${campuses.length} booth`}
        </p>
        <button
          type="button"
          onClick={() => setStamped(new Set())}
          className="text-[0.62rem] font-extrabold text-violet underline decoration-2 underline-offset-4 disabled:opacity-40"
          disabled={count === 0}
        >
          Kosongkan
        </button>
      </div>
    </div>
  )
}
