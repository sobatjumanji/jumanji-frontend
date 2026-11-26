'use client'

import { useState } from 'react'
import { Sparkle } from '@/components/ui/stickers'

const items = [
  '24 Kampus',
  '16 Januari 2027',
  'Raih Bintang',
  'Taklukkan Tantangan',
  'Gratis',
  'MAN 1 Jember',
]

function TickerRow({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul
      aria-hidden={duplicate || undefined}
      className="ticker__row flex items-center justify-center gap-x-5 gap-y-2 px-5"
    >
      {items.map((item) => (
        <li
          key={item}
          className="flex items-center gap-2 font-display text-[0.68rem] font-extrabold tracking-[0.18em] whitespace-nowrap text-ink uppercase sm:text-xs"
        >
          <Sparkle className="h-3 w-3 shrink-0" color="#1A0F38" />
          {item}
        </li>
      ))}
    </ul>
  )
}

export function Ticker() {
  const [paused, setPaused] = useState(false)

  return (
    <div data-motion-zone className="ticker-band relative z-10 my-6 -rotate-[1.1deg] border-y-[3px] border-ink">
      <button
        type="button"
        className="ticker__control"
        aria-label="Jeda pita informasi"
        aria-pressed={paused}
        onClick={() => setPaused((value) => !value)}
      >
        <span aria-hidden="true" className="ticker__pause-icon">❚❚</span>
        <span aria-hidden="true" className="ticker__play-icon">▶</span>
      </button>
      <div className="ticker__viewport">
        <div className="ticker__track">
          <TickerRow />
          <TickerRow duplicate />
        </div>
      </div>
    </div>
  )
}
