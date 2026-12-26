'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import type { Delegate } from '@/features/campuses/data'
import { photoAdjustStyle } from '@/features/photo-portal/photo-adjust'
import { cn } from '@/lib/utils'

export function KojiPortrait({ koji, sample }: { koji?: Delegate; sample?: boolean }) {
  const imageRef = useRef<HTMLImageElement>(null)
  const [imageState, setImageState] = useState({
    src: koji?.portrait,
    loading: Boolean(koji?.portrait),
    failed: false,
  })
  const imageLoading = imageState.src === koji?.portrait ? imageState.loading : Boolean(koji?.portrait)
  const imageFailed = imageState.src === koji?.portrait ? imageState.failed : false

  useEffect(() => {
    setImageState({ src: koji?.portrait, loading: Boolean(koji?.portrait), failed: false })
    if (imageRef.current?.complete) {
      setImageState({ src: koji?.portrait, loading: false, failed: imageRef.current.naturalWidth === 0 })
    }
  }, [koji?.portrait])

  return (
    <figure
      className="koji-portrait relative col-start-2 row-span-2 row-start-1 flex min-h-40 min-w-0 flex-col justify-end overflow-hidden sm:min-h-48 md:min-h-0"
      data-image-loading={imageLoading && !imageFailed}
    >
      {koji?.portrait && !imageFailed ? (
        <Image
          ref={imageRef}
          src={koji.portrait}
          alt={sample ? 'Foto contoh Koji' : ''}
          fill
          loading="eager"
          fetchPriority="low"
          unoptimized
          className="object-contain object-bottom mix-blend-multiply"
          style={photoAdjustStyle(koji.photoAdjust)}
          onLoad={() => setImageState({ src: koji?.portrait, loading: false, failed: false })}
          onError={() => {
            setImageState({ src: koji?.portrait, loading: false, failed: true })
          }}
        />
      ) : (
        <div className="grid flex-1 place-items-center pt-4" aria-hidden="true">
          <PersonPlaceholder className="size-14 rounded-full border border-ink/15 bg-paper-2/60 text-violet-deep sm:size-20" iconClassName="size-7 sm:size-10" />
        </div>
      )}
      <figcaption className="relative z-10 px-2 pb-2.5 text-center text-ink sm:pb-3">
        {imageLoading && !imageFailed && <span className="sr-only" role="status">Memuat foto Koji…</span>}
        <p className="text-[0.625rem] leading-tight font-extrabold tracking-wider uppercase sm:text-xs">
          Koji
        </p>
        <p className="mt-0.5 font-display text-sm leading-tight font-extrabold break-words sm:text-lg">
          {koji?.name ?? 'Belum diumumkan'}
        </p>
        <p className="mt-0.5 text-[0.6875rem] leading-tight font-bold break-words sm:text-xs">
          {koji?.major ?? (koji ? 'Program studi belum diumumkan' : 'Foto belum tersedia')}
        </p>
        {koji && (!koji.portrait || imageFailed) && (
          <p className="mt-0.5 text-[0.6875rem] leading-tight text-muted">Foto belum tersedia</p>
        )}
      </figcaption>
    </figure>
  )
}

export function SojiList({ members, status = 'Daftar Soji belum diumumkan.' }: {
  members?: readonly (Delegate & { id: string })[]
  status?: string
}) {
  const portraits = [...new Set(members?.flatMap(({ portrait }) => portrait ? [portrait] : []) ?? [])]
  const [loadedPortraits, setLoadedPortraits] = useState<ReadonlySet<string>>(() => new Set())
  const [failedPortraits, setFailedPortraits] = useState<ReadonlySet<string>>(() => new Set())
  const [loading, setLoading] = useState(Boolean(portraits.length))

  useEffect(() => {
    let cancelled = false
    if (!portraits.length) {
      setLoadedPortraits(new Set())
      setFailedPortraits(new Set())
      setLoading(false)
      return
    }

    setLoadedPortraits(new Set())
    setFailedPortraits(new Set())
    setLoading(true)
    let next = 0
    let active = 0
    const loaded = new Set<string>()
    const failed = new Set<string>()

    const loadNext = () => {
      while (!cancelled && active < 3 && next < portraits.length) {
        const src = portraits[next++]
        const image = new window.Image()
        image.decoding = 'async'
        image.fetchPriority = 'low'
        active += 1
        let settled = false
        const settle = (ok: boolean) => {
          if (settled) return
          settled = true
          active -= 1
          if (ok) loaded.add(src)
          else failed.add(src)
          if (next === portraits.length && active === 0) {
            setLoadedPortraits(loaded)
            setFailedPortraits(failed)
            setLoading(false)
          } else {
            loadNext()
          }
        }
        const finish = () => {
          void image.decode().then(() => settle(true)).catch(() => settle(false))
        }
        image.onload = finish
        image.onerror = () => settle(false)
        image.src = src
        if (image.complete) {
          if (image.naturalWidth) finish()
          else settle(false)
        }
      }
    }

    loadNext()

    return () => { cancelled = true }
  }, [portraits.join('\n')])

  const imagesReady = !loading && failedPortraits.size === 0 && portraits.every((src) => loadedPortraits.has(src))
  const waitingForImages = portraits.length > 0 && (loading || (!imagesReady && failedPortraits.size === 0))

  return (
    <section aria-labelledby="soji-heading" className="paper p-5 sm:p-6">
      <h2 id="soji-heading" className="font-display text-xl leading-snug font-extrabold">
        Soji <span className="text-base font-bold text-violet-deep">(Sobat Jumanji)</span>
      </h2>
      {waitingForImages ? (
        <p className="mt-2 flex min-h-10 items-center gap-2 text-sm font-medium text-muted" role="status">
          <span aria-hidden="true" className="campus-image-spinner" />
          Memuat daftar dan foto Soji…
        </p>
      ) : failedPortraits.size ? (
        <p className="mt-2 text-sm font-medium text-muted" role="status">
          Foto Soji belum berhasil dimuat. Muat ulang halaman untuk mencoba lagi.
        </p>
      ) : members?.length && imagesReady ? (
        <div
          role="region"
          aria-label="Anggota Soji"
          tabIndex={0}
          className="mt-3 max-h-48 overflow-y-auto border-t border-ink/15 px-1 [scrollbar-gutter:stable]"
        >
          <ul className="divide-y divide-dashed divide-ink/20">
            {members.map(({ id, name, major, portrait }) => (
              <li key={id} className="flex items-center gap-3 py-3">
                {portrait ? (
                  <Image
                    src={portrait}
                    alt=""
                    width={48}
                    height={48}
                    unoptimized
                    loading="eager"
                    fetchPriority="low"
                    className="size-12 shrink-0 rounded-xl border-2 border-ink object-contain"
                  />
                ) : (
                  <PersonPlaceholder className="size-12 rounded-xl border-2 border-ink bg-violet-soft text-violet-deep shadow-[2px_2px_0_var(--ink)]" />
                )}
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
