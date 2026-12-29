'use client'

import type { ReactNode } from 'react'
import { NovaBurst, Sparkle } from '@/components/ui/stickers'
import { cn } from '@/lib/utils'
import styles from '../momen.module.css'
import { formatWibTime, type PolaroidTemplateId } from '../types'
import { DualPhoto } from './dual-photo'

type PolaroidFrameProps = {
  primarySrc: string
  secondarySrc: string
  swapped: boolean
  template: PolaroidTemplateId
  username: string
  kelas: string
  caption?: string
  createdAt?: string
  onSwap?: () => void
  onOpen?: () => void
  action?: ReactNode
  badge?: ReactNode
  tilt?: string
  className?: string
}

const templateClass: Record<PolaroidTemplateId, string> = {
  classic: styles.tplClassic,
  night: styles.tplNight,
  sticker: styles.tplSticker,
  passport: styles.tplPassport,
  minimal: styles.tplMinimal,
}

export function PolaroidFrame({
  primarySrc,
  secondarySrc,
  swapped,
  template,
  username,
  kelas,
  caption,
  createdAt,
  onSwap,
  onOpen,
  action,
  badge,
  tilt,
  className,
}: PolaroidFrameProps) {
  const handle = username.startsWith('@') ? username : `@${username}`
  const timeText = createdAt ? formatWibTime(createdAt) : ''
  const isNight = template === 'night'
  const isMinimal = template === 'minimal'

  return (
    <article
      style={tilt ? ({ '--momen-tilt': tilt } as React.CSSProperties) : undefined}
      className={cn(
        styles.polaroid,
        templateClass[template],
        tilt && styles.wallCard,
        className,
      )}
    >
      {template === 'classic' && (
        <span className="tape -top-2.5 left-1/2 z-10 -translate-x-1/2" aria-hidden="true" />
      )}
      {template === 'sticker' && (
        <>
          <span className="tape tape--mint -top-2.5 left-4 z-10" aria-hidden="true" />
          <NovaBurst className="pointer-events-none absolute -top-4 -right-3 z-10 size-11 rotate-12" />
        </>
      )}
      {badge && (
        <div className="pointer-events-none absolute top-4 right-4 z-20">{badge}</div>
      )}

      {isNight && (
        <div className="mb-2 flex items-center justify-between px-0.5 text-[0.68rem] font-extrabold tracking-[0.08em]">
          <span className="inline-flex items-center gap-1 text-mint">
            <Sparkle className="size-3.5" color="var(--mint)" />
            NIGHT NOVA
          </span>
          <span className="text-[#ff8ed0]">13.01.27</span>
        </div>
      )}

      {template === 'passport' && (
        <div className="mb-2 flex items-center justify-between px-0.5 text-[0.68rem] font-extrabold">
          <span className="label bg-cyan px-2 py-0.5 text-[0.58rem]">Paspor Bintang</span>
          <span className="font-display text-xs font-extrabold">#2027</span>
        </div>
      )}

      <DualPhoto
        primarySrc={primarySrc}
        secondarySrc={secondarySrc}
        swapped={swapped}
        alt={`${handle} ${kelas}`}
        onSwap={onSwap}
        onOpen={onOpen}
        minimal={isMinimal}
      />

      {isNight ? (
        <div className="mt-3 rounded-xl border-2 border-ink bg-white/95 p-2.5 text-ink">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-extrabold leading-tight">{handle}</p>
              <p className="text-[0.68rem] font-bold text-muted">
                {kelas}{timeText ? ` · ${timeText}` : ''}
              </p>
            </div>
            {action}
          </div>
          {caption && (
            <p className="mt-1.5 text-xs font-semibold leading-snug text-ink-soft break-words">
              {caption}
            </p>
          )}
        </div>
      ) : template === 'passport' ? (
        <div className="mt-3 space-y-2 border-t-2 border-dashed border-ink/35 pt-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-extrabold leading-tight">{handle}</p>
              <p className="text-[0.68rem] font-bold text-muted">
                {kelas}{timeText ? ` · ${timeText}` : ''}
              </p>
            </div>
            {action}
          </div>
          {caption && (
            <p className="text-xs font-semibold leading-snug text-ink-soft break-words">
              {caption}
            </p>
          )}
          <div className="flex items-center justify-between rounded-lg border border-ink/15 bg-paper px-2.5 py-1 text-[0.62rem] font-extrabold tracking-[0.06em] text-violet-deep">
            <span>13.01.2027</span>
            <span>MAN 1 JEMBER</span>
          </div>
        </div>
      ) : isMinimal ? (
        <div className="mt-2.5 space-y-1.5 px-0.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-extrabold leading-tight">{handle}</p>
              <p className="text-[0.68rem] font-bold text-muted">
                {kelas}{timeText ? ` · ${timeText}` : ''}
              </p>
            </div>
            {action}
          </div>
          {caption && (
            <p className="text-xs font-semibold leading-snug text-ink-soft break-words">
              {caption}
            </p>
          )}
        </div>
      ) : (
        <div className="mt-3 space-y-1.5 px-0.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-extrabold leading-tight">{handle}</p>
              <p className="text-[0.68rem] font-bold text-muted">
                {kelas}{timeText ? ` · ${timeText}` : ''}
              </p>
            </div>
            {action}
          </div>
          {caption && (
            <p className="text-xs font-semibold leading-snug text-ink-soft break-words">
              {caption}
            </p>
          )}
        </div>
      )}
    </article>
  )
}
