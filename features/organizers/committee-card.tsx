'use client'

import Image from 'next/image'
import { useState } from 'react'
import { photoAdjustStyle, type PhotoAdjust } from '@/features/photo-portal/photo-adjust'
import { cn } from '@/lib/utils'
import type { CommitteeMember } from './data'

function Silhouette() {
  return (
    <svg viewBox="0 0 160 176" fill="none" aria-hidden="true">
      <path
        d="M80 18a39 39 0 0 0-39 39v12a39 39 0 0 0 78 0V57a39 39 0 0 0-39-39Zm0 102c-38 0-68 20-74 52h148c-6-32-36-52-74-52Z"
        fill="var(--violet-soft)"
        stroke="var(--violet)"
        strokeOpacity=".45"
        strokeWidth="2"
      />
    </svg>
  )
}

function CommitteePortrait({ portrait, photoAdjust }: { portrait?: string; photoAdjust?: PhotoAdjust | null }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  if (!portrait || failedSrc === portrait) return <Silhouette />
  const isDynamicPortrait = portrait.startsWith('/api/')
  return (
    <Image
      src={portrait}
      alt=""
      fill
      unoptimized={isDynamicPortrait}
      sizes="(min-width: 1280px) 280px, (min-width: 768px) 33vw, 50vw"
      style={photoAdjustStyle(photoAdjust)}
      onError={() => setFailedSrc(portrait)}
    />
  )
}

export function CommitteeCard({ member, group }: { member: CommitteeMember; group: string }) {
  return (
    <li className="committee-card">
      <div className="committee-card__picture">
        <CommitteePortrait portrait={member.portrait} photoAdjust={member.photoAdjust} />
      </div>
      <div className="committee-card__caption">
        {member.badge && (
          <span className={cn(
            'label committee-card__badge',
            member.badge === 'Koordinator' ? 'committee-card__badge--gold' : 'label--violet',
          )}>
            {member.badge}
          </span>
        )}
        <h3 className="font-display text-lg leading-tight font-extrabold text-ink">{member.name}</h3>
        <p className="text-sm font-semibold text-ink-soft">{member.role ?? group}</p>
      </div>
    </li>
  )
}
