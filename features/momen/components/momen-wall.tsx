'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Camera, Close, Heart, LogOut, RefreshCw } from '@/components/ui/icons'
import { cn } from '@/lib/utils'
import styles from '../momen.module.css'
import type { MomenSessionUser, PublicMoment } from '../types'
import { DualPhoto } from './dual-photo'
import { LoginForm } from './login-form'
import { PolaroidFrame } from './polaroid-frame'

type MomenWallProps = {
  initialMoments: PublicMoment[]
  initialUser: MomenSessionUser | null
}

const tilts = ['-1deg', '0.9deg', '-0.6deg', '1deg', '-0.8deg', '0.7deg']

export function MomenWall({ initialMoments, initialUser }: MomenWallProps) {
  const [moments, setMoments] = useState<PublicMoment[]>(initialMoments)
  const [user, setUser] = useState<MomenSessionUser | null>(initialUser)
  const [sort, setSort] = useState<'popular' | 'newest' | 'random'>('popular')
  const [popularOrder, setPopularOrder] = useState<string[]>(() => initialMoments.map((m) => m.id))
  const [randomOrder, setRandomOrder] = useState<string[]>(() => initialMoments.map((m) => m.id))
  const [swappedIds, setSwappedIds] = useState<Set<string>>(() => new Set())
  const [popId, setPopId] = useState<string | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [pendingLikeId, setPendingLikeId] = useState<string | null>(null)
  const [toast, setToast] = useState('')
  const lightboxRef = useRef<HTMLDialogElement>(null)
  const loginRef = useRef<HTMLDialogElement>(null)
  const toastTimerRef = useRef<number | null>(null)

  useEffect(() => {
    setMoments(initialMoments)
    setPopularOrder(initialMoments.map((m) => m.id))
    setRandomOrder((prev) => {
      const ids = initialMoments.map((m) => m.id)
      const kept = prev.filter((id) => ids.includes(id))
      const added = ids.filter((id) => !kept.includes(id))
      return [...kept, ...added]
    })
  }, [initialMoments])

  useEffect(() => {
    setUser(initialUser)
  }, [initialUser])

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/momen/feed', {
      cache: 'no-store',
      credentials: 'same-origin',
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { moments?: PublicMoment[]; user?: MomenSessionUser | null } | null) => {
        if (controller.signal.aborted || !data) return
        if (Array.isArray(data.moments)) {
          setMoments(data.moments)
          setPopularOrder(data.moments.map((m) => m.id))
        }
        if ('user' in data) setUser(data.user ?? null)
      })
      .catch(() => {
        // Ignore abort or offline errors; keep SSR data.
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  function showToast(message: string) {
    setToast(message)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2400)
  }

  const orderedMoments = useMemo(() => {
    if (sort === 'newest') {
      return [...moments].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    }
    if (sort === 'popular') {
      const orderMap = new Map(popularOrder.map((id, index) => [id, index]))
      return [...moments].sort((a, b) => {
        const ai = orderMap.get(a.id)
        const bi = orderMap.get(b.id)
        if (ai !== undefined && bi !== undefined) return ai - bi
        return b.likeCount - a.likeCount || Date.parse(b.createdAt) - Date.parse(a.createdAt)
      })
    }
    const orderMap = new Map(randomOrder.map((id, index) => [id, index]))
    return [...moments].sort((a, b) => (orderMap.get(a.id) ?? 9999) - (orderMap.get(b.id) ?? 9999))
  }, [moments, sort, popularOrder, randomOrder])

  const activeMoment = useMemo(
    () => moments.find((item) => item.id === activeId) ?? null,
    [moments, activeId],
  )

  function isSwapped(moment: PublicMoment) {
    return swappedIds.has(moment.id) ? !moment.swapped : moment.swapped
  }

  function toggleSwap(id: string) {
    setSwappedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function sortByPopular() {
    setSort('popular')
    setPopularOrder(
      [...moments]
        .sort((a, b) => b.likeCount - a.likeCount || Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .map((m) => m.id),
    )
  }

  function shuffleMoments() {
    setSort('random')
    const ids = moments.map((m) => m.id)
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[ids[i], ids[j]] = [ids[j], ids[i]]
    }
    setRandomOrder(ids)
  }

  function openLightbox(id: string) {
    setActiveId(id)
    lightboxRef.current?.showModal()
  }

  function closeLightbox() {
    lightboxRef.current?.close()
  }

  async function refreshFeed() {
    try {
      const response = await fetch('/api/momen/feed', { cache: 'no-store', credentials: 'same-origin' })
      if (!response.ok) return
      const data = await response.json() as { moments: PublicMoment[]; user: MomenSessionUser | null }
      setMoments(data.moments)
      setUser(data.user)
    } catch {
      // Keep current state.
    }
  }

  async function sendLike(momentId: string) {
    const target = moments.find((item) => item.id === momentId)
    if (!target) return

    const optimisticLiked = !target.likedByMe
    const optimisticCount = Math.max(0, target.likeCount + (optimisticLiked ? 1 : -1))
    setMoments((prev) => prev.map((item) => (
      item.id === momentId ? { ...item, likedByMe: optimisticLiked, likeCount: optimisticCount } : item
    )))
    if (optimisticLiked) {
      setPopId(momentId)
      window.setTimeout(() => setPopId((current) => (current === momentId ? null : current)), 320)
    }

    try {
      const response = await fetch('/api/momen/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ momentId }),
      })
      if (response.status === 401) {
        setMoments((prev) => prev.map((item) => (
          item.id === momentId ? { ...item, likedByMe: target.likedByMe, likeCount: target.likeCount } : item
        )))
        setUser(null)
        setPendingLikeId(momentId)
        loginRef.current?.showModal()
        return
      }
      const data = await response.json().catch(() => null) as {
        liked?: boolean
        likeCount?: number
        error?: string
      } | null
      if (!response.ok || typeof data?.liked !== 'boolean' || typeof data?.likeCount !== 'number') {
        throw new Error(data?.error ?? 'Gagal menyukai foto.')
      }
      setMoments((prev) => prev.map((item) => (
        item.id === momentId ? { ...item, likedByMe: data.liked!, likeCount: data.likeCount! } : item
      )))
    } catch (error) {
      setMoments((prev) => prev.map((item) => (
        item.id === momentId ? { ...item, likedByMe: target.likedByMe, likeCount: target.likeCount } : item
      )))
      showToast(error instanceof Error ? error.message : 'Gagal menyukai foto.')
    }
  }

  function handleLikeClick(momentId: string) {
    if (!user) {
      setPendingLikeId(momentId)
      loginRef.current?.showModal()
      return
    }
    void sendLike(momentId)
  }

  async function handleLoginSuccess(nextUser: MomenSessionUser) {
    setUser(nextUser)
    loginRef.current?.close()
    const pending = pendingLikeId
    setPendingLikeId(null)
    await refreshFeed()
    if (pending) void sendLike(pending)
  }

  async function handleLogout() {
    try {
      await fetch('/api/momen/session', { method: 'DELETE', credentials: 'same-origin' })
      setUser(null)
      setMoments((prev) => prev.map((item) => ({ ...item, likedByMe: false })))
    } catch {
      showToast('Gagal keluar.')
    }
  }

  return (
    <div className="container-page min-h-dvh pb-28 pt-[calc(var(--nav-height)+2rem)] sm:pt-[calc(var(--nav-height)+2.75rem)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-[clamp(2.2rem,7vw,3.6rem)] leading-none font-extrabold text-ink">
          Momen
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="chip"
            data-active={sort === 'popular'}
            onClick={sortByPopular}
          >
            Populer
          </button>
          <button
            type="button"
            className="chip"
            data-active={sort === 'newest'}
            onClick={() => setSort('newest')}
          >
            Terbaru
          </button>
          <button
            type="button"
            className="chip"
            data-active={sort === 'random'}
            onClick={shuffleMoments}
          >
            <RefreshCw className="size-3.5" />
            Acak
          </button>
          {user && (
            <div className="inline-flex items-center gap-1 rounded-full border-[2.5px] border-ink bg-paper-2 py-0.5 pr-1 pl-3 shadow-[2px_2px_0_var(--ink)]">
              <span className="max-w-[8rem] truncate text-xs font-extrabold text-ink">
                @{user.username}
              </span>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="grid size-8 place-items-center rounded-full text-ink-soft hover:bg-violet-soft cursor-pointer"
                aria-label="Keluar"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {orderedMoments.length === 0 ? (
        <div className="paper mx-auto mt-12 flex max-w-sm flex-col items-center gap-3 p-8 text-center">
          <span className="grid size-14 place-items-center rounded-full border-[2.5px] border-ink bg-violet-soft shadow-[3px_3px_0_var(--ink)]">
            <Camera className="size-6 text-violet-deep" />
          </span>
          <p className="font-display text-lg font-extrabold text-ink">Belum ada momen.</p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {orderedMoments.map((moment, index) => (
            <PolaroidFrame
              key={moment.id}
              primarySrc={moment.primaryUrl}
              secondarySrc={moment.secondaryUrl}
              swapped={isSwapped(moment)}
              template={moment.template}
              username={moment.username}
              kelas={moment.kelas}
              caption={moment.caption}
              createdAt={moment.createdAt}
              tilt={tilts[index % tilts.length]}
              onSwap={() => toggleSwap(moment.id)}
              onOpen={() => openLightbox(moment.id)}
              action={
                <button
                  type="button"
                  onClick={() => handleLikeClick(moment.id)}
                  aria-pressed={moment.likedByMe}
                  aria-label={moment.likedByMe ? 'Batal suka' : 'Suka'}
                  className={cn(
                    'inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border-2 border-ink px-3 text-xs font-extrabold transition-colors cursor-pointer',
                    moment.likedByMe
                      ? 'bg-magenta-soft text-ink shadow-[2px_2px_0_var(--ink)]'
                      : 'bg-white text-ink-soft hover:bg-violet-soft',
                  )}
                >
                  <span className={cn('inline-flex', popId === moment.id && styles.heartPop, moment.likedByMe && 'text-magenta')}>
                    <Heart className="size-4" filled={moment.likedByMe} />
                  </span>
                  <span className="tabular-nums">{moment.likeCount}</span>
                </button>
              }
            />
          ))}
        </div>
      )}

      <Link
        href="/momen/kamera"
        data-no-transition
        aria-label="Ambil momen"
        className={styles.fab}
      >
        <Camera className="size-7" strokeWidth={2} />
      </Link>

      <dialog
        ref={lightboxRef}
        className="lightbox"
        aria-label="Detail momen"
        onClick={(event) => {
          if (event.target === lightboxRef.current) closeLightbox()
        }}
      >
        {activeMoment && (
          <div className="lightbox__card max-w-[440px]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-display text-base font-extrabold">@{activeMoment.username}</p>
                <p className="text-xs font-bold text-muted">{activeMoment.kelas}</p>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                className="grid size-10 place-items-center rounded-full border-[2.5px] border-ink bg-paper-2 shadow-[2px_2px_0_var(--ink)] cursor-pointer"
                aria-label="Tutup"
              >
                <Close className="size-4" />
              </button>
            </div>
            <DualPhoto
              primarySrc={activeMoment.primaryUrl}
              secondarySrc={activeMoment.secondaryUrl}
              swapped={isSwapped(activeMoment)}
              alt={`@${activeMoment.username} ${activeMoment.kelas}`}
              onSwap={() => toggleSwap(activeMoment.id)}
              aspectClass="aspect-[3/4]"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="min-w-0 flex-1 text-sm font-semibold text-ink-soft break-words">
                {activeMoment.caption || ''}
              </p>
              <button
                type="button"
                onClick={() => handleLikeClick(activeMoment.id)}
                aria-pressed={activeMoment.likedByMe}
                className={cn(
                  'inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border-2 border-ink px-3.5 text-xs font-extrabold cursor-pointer',
                  activeMoment.likedByMe
                    ? 'bg-magenta-soft text-ink shadow-[2px_2px_0_var(--ink)]'
                    : 'bg-white text-ink-soft',
                )}
              >
                <Heart className={cn('size-4', activeMoment.likedByMe && 'text-magenta')} filled={activeMoment.likedByMe} />
                <span className="tabular-nums">{activeMoment.likeCount}</span>
              </button>
            </div>
          </div>
        )}
      </dialog>

      <dialog
        ref={loginRef}
        className="lightbox"
        aria-label="Masuk"
        onClick={(event) => {
          if (event.target === loginRef.current) loginRef.current?.close()
        }}
      >
        <div className="lightbox__card max-w-[380px] p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-extrabold">Masuk</h2>
            <button
              type="button"
              onClick={() => loginRef.current?.close()}
              className="grid size-10 place-items-center rounded-full border-[2.5px] border-ink bg-paper-2 shadow-[2px_2px_0_var(--ink)] cursor-pointer"
              aria-label="Tutup"
            >
              <Close className="size-4" />
            </button>
          </div>
          <LoginForm onSuccess={(nextUser) => void handleLoginSuccess(nextUser)} />
        </div>
      </dialog>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full border-2 border-ink bg-ink px-4 py-2 text-xs font-bold text-white shadow-[3px_3px_0_var(--magenta)]"
        >
          {toast}
        </div>
      )}
    </div>
  )
}
