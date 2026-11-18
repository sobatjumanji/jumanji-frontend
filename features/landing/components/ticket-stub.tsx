'use client'

import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Barcode, Pin, TicketIcon } from '@/components/ui/stickers'
import { showCountdown, site } from '@/lib/site'

type Remaining = {
  days: number
  hours: number
  minutes: number
  seconds: number
  finished: boolean
}

function getRemaining(target: number): Remaining {
  const diff = target - Date.now()
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, finished: true }
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff / 3_600_000) % 24),
    minutes: Math.floor((diff / 60_000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    finished: false,
  }
}

function pad(value: number) {
  return String(value).padStart(2, '0')
}

export function TicketStub() {
  const [remaining, setRemaining] = useState<Remaining | null>(null)

  useEffect(() => {
    if (!showCountdown) return
    const target = new Date(site.eventDateISO).getTime()
    setRemaining(getRemaining(target))
    const timer = window.setInterval(() => setRemaining(getRemaining(target)), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const units = [
    { label: 'Hari', value: remaining ? pad(remaining.days) : '--' },
    { label: 'Jam', value: remaining ? pad(remaining.hours) : '--' },
    { label: 'Menit', value: remaining ? pad(remaining.minutes) : '--' },
    { label: 'Detik', value: remaining ? pad(remaining.seconds) : '--' },
  ]

  return (
    <div className="paper relative w-full max-w-[25rem] overflow-hidden rounded-[22px] px-4 py-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="label label--pearl !min-h-0 !px-2 !py-0.5 !text-[0.5rem]">
            Save the date
          </span>
          <p className="mt-2 font-display text-[1.9rem] leading-none font-extrabold tracking-[-0.04em]">
            16.01.2027
          </p>
          <p className="mt-1 text-[0.7rem] font-bold text-muted">Sabtu · 07.00 WIB</p>
        </div>
        <TicketIcon className="h-9 w-12 -rotate-6" color="#D3C2FF" />
      </div>

      <div className="my-3 border-t-2 border-dashed border-ink/25" />

      {showCountdown ? (
        <div className="grid grid-cols-4 gap-1.5">
          {units.map((unit) => (
            <div
              key={unit.label}
              className="rounded-xl border-2 border-ink bg-paper px-1 py-1.5 text-center shadow-[2px_2px_0_var(--ink)]"
            >
              <motion.span
                key={`${unit.label}-${unit.value}`}
                initial={{ y: -5, opacity: 0.4 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="block font-display text-lg leading-none font-extrabold tabular-nums"
              >
                {unit.value}
              </motion.span>
              <span className="mt-0.5 block text-[0.46rem] font-extrabold tracking-[0.12em] text-muted uppercase">
                {unit.label}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="flex items-center gap-1.5 text-[0.72rem] font-bold text-ink">
          <Pin className="h-3.5 w-3.5" />
          {site.venue}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-[0.56rem] font-extrabold tracking-[0.14em] text-muted uppercase">
          Gratis · wajib kelas XII
        </span>
        <Barcode className="h-4 w-14 opacity-80" />
      </div>

      <span
        aria-hidden="true"
        className="absolute top-1/2 -left-2.5 h-5 w-5 -translate-y-1/2 rounded-full border-[2.5px] border-ink bg-paper"
      />
      <span
        aria-hidden="true"
        className="absolute top-1/2 -right-2.5 h-5 w-5 -translate-y-1/2 rounded-full border-[2.5px] border-ink bg-paper"
      />
    </div>
  )
}
