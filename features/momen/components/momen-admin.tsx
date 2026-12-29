'use client'

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowRight, LogOut, Star, Trash } from '@/components/ui/icons'
import { cn } from '@/lib/utils'
import type { AdminMoment } from '../types'

type AdminTab = 'likes' | 'picks' | 'all'

export function MomenAdmin() {
  const [checking, setChecking] = useState(true)
  const [moments, setMoments] = useState<AdminMoment[] | null>(null)
  const [tab, setTab] = useState<AdminTab>('likes')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/momen/admin', { cache: 'no-store', credentials: 'same-origin', signal: controller.signal })
      .then(async (res) => {
        if (res.status === 401) return null
        const data = await res.json().catch(() => null) as { moments?: AdminMoment[]; error?: string } | null
        if (!res.ok) throw new Error(data?.error ?? 'Gagal memuat data.')
        return data?.moments ?? []
      })
      .then((rows) => {
        if (!controller.signal.aborted && rows) setMoments(rows)
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setMessage(error instanceof Error ? error.message : 'Gagal memuat data.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setChecking(false)
      })
    return () => controller.abort()
  }, [])

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setMessage('')
    const form = event.currentTarget
    const values = new FormData(form)
    try {
      const res = await fetch('/api/momen/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          action: 'login',
          username: String(values.get('username') ?? '').trim(),
          password: String(values.get('password') ?? ''),
        }),
      })
      const data = await res.json().catch(() => null) as { moments?: AdminMoment[]; error?: string } | null
      if (!res.ok || !data?.moments) {
        setMessage(data?.error ?? 'Gagal masuk.')
        return
      }
      form.reset()
      setMoments(data.moments)
    } catch {
      setMessage('Koneksi gagal.')
    } finally {
      setBusy(false)
    }
  }

  async function logout() {
    await fetch('/api/momen/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ action: 'logout' }),
    })
    setMoments(null)
  }

  async function patchMoment(id: string, patch: { isHidden?: boolean; isPanitiaPick?: boolean }) {
    try {
      const res = await fetch('/api/momen/admin', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ id, ...patch }),
      })
      const data = await res.json().catch(() => null) as {
        id?: string
        isHidden?: boolean
        isPanitiaPick?: boolean
        error?: string
      } | null
      if (!res.ok || !data?.id) {
        setMessage(data?.error ?? 'Gagal menyimpan.')
        return
      }
      setMoments((prev) => prev?.map((item) => (
        item.id === id
          ? { ...item, isHidden: data.isHidden!, isPanitiaPick: data.isPanitiaPick! }
          : item
      )) ?? null)
    } catch {
      setMessage('Gagal menyimpan.')
    }
  }

  async function deleteMoment(id: string) {
    if (!window.confirm('Hapus momen ini secara permanen?')) return
    try {
      const res = await fetch('/api/momen/admin', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ id }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => null) as { error?: string } | null
        setMessage(data?.error ?? 'Gagal menghapus.')
        return
      }
      setMoments((prev) => prev?.filter((item) => item.id !== id) ?? null)
    } catch {
      setMessage('Gagal menghapus.')
    }
  }

  const totalLikes = useMemo(
    () => moments?.reduce((sum, item) => sum + item.likeCount, 0) ?? 0,
    [moments],
  )
  const picksCount = useMemo(
    () => moments?.filter((item) => item.isPanitiaPick).length ?? 0,
    [moments],
  )
  const visibleRows = useMemo(() => {
    if (!moments) return []
    if (tab === 'picks') return moments.filter((item) => item.isPanitiaPick)
    if (tab === 'likes') return [...moments].sort((a, b) => b.likeCount - a.likeCount)
    return moments
  }, [moments, tab])

  if (!moments) {
    return (
      <div className="container-page flex min-h-dvh items-center justify-center py-24">
        <section className="paper w-full max-w-[400px] p-6">
          <span className="label label--pearl">Internal</span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-ink">Admin Momen</h1>
          {checking ? (
            <p className="mt-4 text-sm font-semibold text-muted" role="status">Memeriksa sesi…</p>
          ) : (
            <form className="mt-5 grid gap-3.5" onSubmit={login}>
              <label className="grid gap-1.5 text-xs font-extrabold uppercase">
                Username
                <input
                  name="username"
                  className="input-paper !px-4"
                  autoComplete="username"
                  autoCapitalize="none"
                  required
                />
              </label>
              <label className="grid gap-1.5 text-xs font-extrabold uppercase">
                Kata sandi
                <input
                  name="password"
                  type="password"
                  className="input-paper !px-4"
                  autoComplete="current-password"
                  required
                />
              </label>
              {message && <p role="alert" className="text-xs font-bold text-red">{message}</p>}
              <button type="submit" className="btn btn-violet mt-1 w-full" disabled={busy}>
                {busy ? 'Memproses…' : 'Masuk'}
                <ArrowRight className="size-4" />
              </button>
            </form>
          )}
        </section>
      </div>
    )
  }

  return (
    <div className="container-page min-h-dvh space-y-6 pb-16 pt-[calc(var(--nav-height)+2rem)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="label label--magenta">Rahasia</span>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-4xl">Admin Momen</h1>
        </div>
        <button type="button" className="btn btn-paper btn-sm" onClick={() => void logout()}>
          <LogOut className="size-4" />
          Keluar
        </button>
      </div>

      <dl className="grid grid-cols-3 gap-3">
        <div className="paper-sm p-4">
          <dt className="text-xs font-bold text-muted">Unggahan</dt>
          <dd className="mt-1 font-display text-2xl font-extrabold tabular-nums">{moments.length}</dd>
        </div>
        <div className="paper-sm p-4">
          <dt className="text-xs font-bold text-muted">Total Like</dt>
          <dd className="mt-1 font-display text-2xl font-extrabold text-violet tabular-nums">{totalLikes}</dd>
        </div>
        <div className="paper-sm p-4">
          <dt className="text-xs font-bold text-muted">Pilihan Panitia</dt>
          <dd className="mt-1 font-display text-2xl font-extrabold text-magenta tabular-nums">{picksCount}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="chip" data-active={tab === 'likes'} onClick={() => setTab('likes')}>
          Peringkat Like
        </button>
        <button type="button" className="chip" data-active={tab === 'picks'} onClick={() => setTab('picks')}>
          Pilihan Panitia
        </button>
        <button type="button" className="chip" data-active={tab === 'all'} onClick={() => setTab('all')}>
          Semua
        </button>
      </div>

      {message && <p role="status" className="paper-sm px-4 py-2 text-xs font-bold">{message}</p>}

      {visibleRows.length === 0 ? (
        <p className="paper-sm p-6 text-center text-sm font-bold text-muted">Belum ada data.</p>
      ) : (
        <div className="grid gap-3">
          {visibleRows.map((item, idx) => (
            <article
              key={item.id}
              className={cn('paper-sm flex flex-wrap items-center justify-between gap-4 p-3.5', item.isHidden && 'opacity-60')}
            >
              <div className="flex min-w-0 items-center gap-3">
                {tab === 'likes' && (
                  <span className="w-7 text-center font-display text-base font-extrabold text-violet">
                    #{idx + 1}
                  </span>
                )}
                <img
                  src={`${item.primaryUrl}?admin=1`}
                  alt=""
                  className="h-16 w-12 shrink-0 rounded-lg border-2 border-ink object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate font-display text-base font-extrabold text-ink">
                    @{item.username} · {item.kelas}
                  </p>
                  <p className="font-mono text-xs font-bold text-muted">
                    NIS {item.nis} · {item.likeCount} like
                  </p>
                  {item.caption && (
                    <p className="mt-0.5 truncate text-xs font-semibold text-ink-soft">{item.caption}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className={cn('chip', item.isPanitiaPick && 'bg-magenta-soft')}
                  aria-pressed={item.isPanitiaPick}
                  onClick={() => void patchMoment(item.id, { isPanitiaPick: !item.isPanitiaPick })}
                >
                  <Star className="size-3.5" />
                  {item.isPanitiaPick ? 'Pilihan' : 'Pilih'}
                </button>
                <button
                  type="button"
                  className="chip"
                  onClick={() => void patchMoment(item.id, { isHidden: !item.isHidden })}
                >
                  {item.isHidden ? 'Tampilkan' : 'Sembunyikan'}
                </button>
                <button
                  type="button"
                  className="chip text-red"
                  aria-label="Hapus momen"
                  onClick={() => void deleteMoment(item.id)}
                >
                  <Trash className="size-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
