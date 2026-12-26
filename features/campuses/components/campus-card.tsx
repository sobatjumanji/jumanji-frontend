'use client'

import Link from 'next/link'
import { type CSSProperties, useState, ViewTransition } from 'react'
import { warmCampusAssets } from '@/features/campuses/campus-image-cache'
import { campusToneColor, type Campus } from '@/features/campuses/data'
import { CampusLogo } from './campus-logo'

export function CampusCard({ campus }: { campus: Campus }) {
  const [intent, setIntent] = useState(false)
  const warm = () => {
    setIntent(true)
    warmCampusAssets(campus.slug, campus.logo)
  }

  return (
    <ViewTransition
      name={`campus-panel-${campus.slug}`}
      share="campus-panel"
      default="none"
    >
      <Link
        href={`/kampus/${campus.slug}`}
        prefetch={intent ? true : 'auto'}
        transitionTypes={['campus-expand']}
        onPointerEnter={warm}
        onFocus={warm}
        onTouchStart={warm}
        className="campus-card group"
        style={{ '--tone': campusToneColor[campus.tone] } as CSSProperties}
      >
        <div className="flex items-start justify-between gap-2">
          <CampusLogo campus={campus} />
          <span className="campus-card__arrow grid h-7 w-7 flex-none place-items-center rounded-full border-2 border-ink bg-paper-2 shadow-[1.5px_1.5px_0_var(--ink)]">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
              <path
                d="M7 17 17 7M9 7h8v8"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>

        <div>
          <h3 className="font-display text-[1.02rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            {campus.short}
          </h3>
          <p className="mt-1 line-clamp-2 text-[0.68rem] leading-snug font-semibold text-muted">
            {campus.name}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t-2 border-dashed border-ink/20 pt-2 text-[0.62rem] font-bold text-muted">
          <span>{campus.city}</span>
          <span className="rounded-full border-[1.5px] border-ink/25 px-2 py-0.5 text-[0.52rem] font-extrabold tracking-[0.08em] uppercase">
            {campus.type}
          </span>
        </div>
      </Link>
    </ViewTransition>
  )
}
