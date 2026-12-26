'use client'

import { useEffect, useState } from 'react'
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
  const baseLogo = campus.logo ?? null
  const detailLogo = size === 'lg' && baseLogo ? baseLogo.replace(/\.webp$/, '-detail.webp') : null
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const [detailReadySrc, setDetailReadySrc] = useState<string | null>(null)

  // For the large detail hero, show the already-cached card badge immediately so
  // the ViewTransition snapshot never flashes empty, then swap to the hi-res detail
  // asset asynchronously once decoded.
  useEffect(() => {
    if (!detailLogo) return
    let cancelled = false
    const img = new window.Image()
    img.decoding = 'async'
    const finish = () => {
      if (!cancelled) setDetailReadySrc(detailLogo)
    }
    img.onload = () => {
      void img.decode().then(finish, finish)
    }
    img.src = detailLogo
    if (img.complete && img.naturalWidth > 0) finish()
    return () => {
      cancelled = true
    }
  }, [detailLogo])

  const activeSrc = detailLogo && detailReadySrc === detailLogo ? detailLogo : baseLogo
  const showImage = Boolean(activeSrc) && failedSrc !== activeSrc

  return (
    <span
      className={cn(
        'logo-plate',
        !showImage && 'logo-plate--mono',
        size === 'lg' && 'logo-plate--lg',
        className,
      )}
    >
      {showImage && activeSrc ? (
        <img
          src={activeSrc}
          alt=""
          width={size === 'lg' ? 72 : 44}
          height={size === 'lg' ? 72 : 44}
          loading={size === 'lg' ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-contain"
          onError={() => setFailedSrc(activeSrc)}
        />
      ) : (
        <span aria-hidden="true">{campus.short}</span>
      )}
    </span>
  )
}
