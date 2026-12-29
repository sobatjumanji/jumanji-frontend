'use client'

import { useState, type FormEvent } from 'react'
import { GRADE_XII_CLASSES, isValidNis, type MomenSessionUser } from '../types'

type LoginFormProps = {
  onSuccess: (user: MomenSessionUser) => void
  initialKelas?: string
}

export function LoginForm({ onSuccess, initialKelas = '' }: LoginFormProps) {
  const [username, setUsername] = useState('')
  const [kelas, setKelas] = useState(initialKelas)
  const [nis, setNis] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const cleanUser = username.trim().replace(/^@+/, '')
    const cleanKelas = kelas.trim()
    const cleanNis = nis.trim()

    if (!cleanUser) {
      setError('Username wajib diisi.')
      return
    }
    if (!cleanKelas) {
      setError('Kelas wajib diisi.')
      return
    }
    if (!isValidNis(cleanNis)) {
      setError('Format NIS harus 6 digit (24XXXX).')
      return
    }

    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/momen/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ username: cleanUser, kelas: cleanKelas, nis: cleanNis }),
      })
      const data = await response.json().catch(() => null) as { user?: MomenSessionUser; error?: string } | null
      if (!response.ok || !data?.user) {
        setError(data?.error ?? 'Gagal masuk.')
        return
      }
      onSuccess(data.user)
    } catch {
      setError('Koneksi gagal. Coba lagi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="grid gap-3.5" onSubmit={handleSubmit} noValidate>
      <label className="grid gap-1.5 text-xs font-extrabold tracking-[0.04em] text-ink uppercase">
        Username
        <input
          type="text"
          className="input-paper !px-4"
          placeholder="username"
          value={username}
          maxLength={24}
          autoComplete="nickname"
          autoCapitalize="none"
          spellCheck={false}
          required
          onChange={(event) => {
            setUsername(event.target.value)
            if (error) setError('')
          }}
        />
      </label>

      <label className="grid gap-1.5 text-xs font-extrabold tracking-[0.04em] text-ink uppercase">
        Kelas
        <input
          type="text"
          className="input-paper !px-4"
          placeholder="XII-1"
          list="momen-kelas-list"
          value={kelas}
          maxLength={24}
          required
          onChange={(event) => {
            setKelas(event.target.value)
            if (error) setError('')
          }}
        />
        <datalist id="momen-kelas-list">
          {GRADE_XII_CLASSES.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
      </label>

      <label className="grid gap-1.5 text-xs font-extrabold tracking-[0.04em] text-ink uppercase">
        NIS
        <input
          type="text"
          inputMode="numeric"
          pattern="24[0-9]{4}"
          className="input-paper !px-4 font-mono tracking-[0.18em]"
          placeholder="24XXXX"
          value={nis}
          maxLength={6}
          autoComplete="off"
          required
          onChange={(event) => {
            const digits = event.target.value.replace(/\D/g, '').slice(0, 6)
            setNis(digits)
            if (error) setError('')
          }}
        />
      </label>

      {error && (
        <p role="alert" className="rounded-xl border-2 border-red bg-magenta-soft px-3 py-2 text-xs font-bold text-ink">
          {error}
        </p>
      )}

      <button type="submit" className="btn btn-violet mt-1 w-full" disabled={busy}>
        {busy ? 'Memproses…' : 'Masuk'}
      </button>
    </form>
  )
}
