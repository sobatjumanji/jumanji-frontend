'use client'

import Image from 'next/image'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { isCampusImageLoaded, markCampusImageLoaded } from '@/features/campuses/campus-image-cache'
import type { Delegate } from '@/features/campuses/data'
import { photoAdjustStyle } from '@/features/photo-portal/photo-adjust'
import { cn } from '@/lib/utils'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

export function KojiPortrait({ koji, sample }: { koji?: Delegate; sample?: boolean }) {
  const imageRef = useRef<HTMLImageElement>(null)
  const src = koji?.portrait ?? null
  const initiallyLoaded = isCampusImageLoaded(src)
  const [loadedSrc, setLoadedSrc] = useState<string | null>(() => (initiallyLoaded ? src : null))
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const loaded = Boolean(src) && (loadedSrc === src || initiallyLoaded)
  const failed = Boolean(src) && failedSrc === src

  useIsomorphicLayoutEffect(() => {
    if (!src || loaded) return
    const img = imageRef.current
    if (img?.complete) {
      if (img.naturalWidth > 0) {
        markCampusImageLoaded(src)
        setLoadedSrc(src)
      } else {
        setFailedSrc(src)
      }
    }
  }, [src, loaded])

  return (
    <figure className="koji-portrait relative col-start-2 row-span-2 row-start-1 flex min-h-40 min-w-0 flex-col justify-end overflow-hidden sm:min-h-48 md:min-h-0">
      {(!src || !loaded || failed) && (
        <div
          className={cn(
            'pointer-events-none absolute inset-0 grid place-items-center pb-12 transition-opacity duration-200',
            loaded && !failed ? 'opacity-0' : 'opacity-100',
          )}
          aria-hidden="true"
        >
          <PersonPlaceholder
            className="size-14 rounded-full border border-ink/15 bg-paper-2/60 text-violet-deep sm:size-20"
            iconClassName="size-7 sm:size-10"
          />
        </div>
      )}
      {src && !failed ? (
        <Image
          ref={imageRef}
          src={src}
          alt={sample ? 'Foto contoh Koji' : ''}
          fill
          loading="eager"
          fetchPriority="high"
          decoding="sync"
          unoptimized
          className={cn(
            'object-contain object-bottom mix-blend-multiply',
            !initiallyLoaded && 'transition-opacity duration-200 ease-(--ease)',
            loaded ? 'opacity-100' : 'opacity-0',
          )}
          style={photoAdjustStyle(koji?.photoAdjust)}
          onLoad={() => {
            markCampusImageLoaded(src)
            setLoadedSrc(src)
          }}
          onError={() => setFailedSrc(src)}
        />
      ) : null}
      <figcaption className="relative z-10 px-2 pb-2.5 text-center text-ink sm:pb-3">
        <p className="text-[0.625rem] leading-tight font-extrabold tracking-wider uppercase sm:text-xs">
          Koji
        </p>
        <p className="mt-0.5 font-display text-sm leading-tight font-extrabold break-words sm:text-lg">
          {koji?.name ?? 'Belum diumumkan'}
        </p>
        <p className="mt-0.5 text-[0.6875rem] leading-tight font-bold break-words sm:text-xs">
          {koji?.major ?? (koji ? 'Program studi belum diumumkan' : 'Foto belum tersedia')}
        </p>
        {koji && (!src || failed) && (
          <p className="mt-0.5 text-[0.6875rem] leading-tight text-muted">Foto belum tersedia</p>
        )}
      </figcaption>
    </figure>
  )
}

function SojiAvatar({ portrait, eager }: { portrait?: string; eager: boolean }) {
  const imgRef = useRef<HTMLImageElement>(null)
  const src = portrait ?? null
  const initiallyLoaded = isCampusImageLoaded(src)
  const [loadedSrc, setLoadedSrc] = useState<string | null>(() => (initiallyLoaded ? src : null))
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const loaded = Boolean(src) && (loadedSrc === src || initiallyLoaded)
  const failed = Boolean(src) && failedSrc === src

  useIsomorphicLayoutEffect(() => {
    if (!src || loaded) return
    const img = imgRef.current
    if (img?.complete) {
      if (img.naturalWidth > 0) {
        markCampusImageLoaded(src)
        setLoadedSrc(src)
      } else {
        setFailedSrc(src)
      }
    }
  }, [src, loaded])

  if (!src || failed) {
    return (
      <PersonPlaceholder className="size-12 rounded-xl border-2 border-ink bg-violet-soft text-violet-deep shadow-[2px_2px_0_var(--ink)]" />
    )
  }

  return (
    <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-ink bg-violet-soft/65 shadow-[2px_2px_0_var(--ink)]">
      {!loaded && (
        <span aria-hidden="true" className="text-violet-deep/60">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <circle cx="12" cy="8" r="3" />
            <path d="M5 20v-1a7 7 0 0 1 14 0v1" />
          </svg>
        </span>
      )}
      <Image
        ref={imgRef}
        src={src}
        alt=""
        width={48}
        height={48}
        unoptimized
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        className={cn(
          'absolute inset-0 size-full object-contain',
          !initiallyLoaded && 'transition-opacity duration-180 ease-(--ease)',
          loaded ? 'opacity-100' : 'opacity-0',
        )}
        onLoad={() => {
          markCampusImageLoaded(src)
          setLoadedSrc(src)
        }}
        onError={() => setFailedSrc(src)}
      />
    </span>
  )
}

export function SojiList({ members, status = 'Daftar Soji belum diumumkan.' }: {
  members?: readonly (Delegate & { id: string })[]
  status?: string
}) {
  return (
    <section aria-labelledby="soji-heading" className="paper p-5 sm:p-6">
      <h2 id="soji-heading" className="font-display text-xl leading-snug font-extrabold">
        Soji <span className="text-base font-bold text-violet-deep">(Sobat Jumanji)</span>
      </h2>
      {members?.length ? (
        <div
          role="region"
          aria-label="Anggota Soji"
          tabIndex={0}
          className="mt-3 max-h-48 overflow-y-auto border-t border-ink/15 px-1 [scrollbar-gutter:stable]"
        >
          <ul className="divide-y divide-dashed divide-ink/20">
            {members.map(({ id, name, major, portrait }, index) => (
              <li key={id} className="flex items-center gap-3 py-3">
                <SojiAvatar portrait={portrait} eager={index < 6} />
                <div className="min-w-0 break-words">
                  <p className="text-sm font-extrabold text-ink">{name}</p>
                  <p className="text-xs font-medium text-muted">{major ?? 'Program studi belum diumumkan'}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-2 text-sm font-medium text-muted">{status}</p>
      )}
    </section>
  )
}

function PersonPlaceholder({ className, iconClassName = 'size-6' }: { className: string; iconClassName?: string }) {
  return (
    <span aria-hidden="true" className={cn('grid shrink-0 place-items-center', className)}>
      <svg viewBox="0 0 24 24" className={iconClassName} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <circle cx="12" cy="8" r="3" />
        <path d="M5 20v-1a7 7 0 0 1 14 0v1" />
      </svg>
    </span>
  )
}
