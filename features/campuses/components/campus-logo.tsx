'use client'

import { useState } from 'react'
import type { Campus } from '@/features/campuses/data'
import { cn } from '@/lib/utils'

export function CampusLogo({
  campus,
  size = 'md',
  className,
}: {
  campus: Campus
  size?: 'md' | 'lg'
  className?: string
}) {
  const [failed, setFailed] = useState(false)
  const logo = size === 'lg' ? campus.logo?.replace(/\.webp$/, '-detail.webp') : campus.logo
  const showImage = Boolean(logo) && !failed

  return (
    <span
      className={cn(
        'logo-plate',
        !showImage && 'logo-plate--mono',
        size === 'lg' && 'logo-plate--lg',
        className,
      )}
    >
      {showImage ? (
        <img
          src={logo ?? undefined}
          alt=""
          width={size === 'lg' ? 72 : 44}
          height={size === 'lg' ? 72 : 44}
          loading={size === 'lg' ? 'eager' : 'lazy'}
          decoding={size === 'lg' ? 'auto' : 'async'}
          className="h-full w-full object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{campus.short}</span>
      )}
    </span>
  )
}
