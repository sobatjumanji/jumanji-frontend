'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, Info } from '@/components/ui/icons'
import { NovaBurst, Sparkle } from '@/components/ui/stickers'
import { AdminIcon } from './admin-icons'
import { Dashboard } from './dashboard'
import { errorMessage, portalRequest, sessionExpired, type AdminPerson, type CampusScope } from './model'

export function PhotoAdmin({ campuses }: { campuses: CampusScope[] }) {
  const [people, setPeople] = useState<AdminPerson[] | null>(null)
  const [checking, setChecking] = useState(true)
  const [loginBusy, setLoginBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    portalRequest<{ people: AdminPerson[] }>(
      'admin', 'Status sesi tidak dapat diperiksa.', 'GET', undefined, controller.signal,
    ).then(({ people }) => {
      if (!controller.signal.aborted) setPeople(people)
    }).catch((error: unknown) => {
      if (!controller.signal.aborted && !sessionExpired(error)) {
        setMessage(errorMessage(error, 'Status sesi tidak dapat diperiksa.'))
      }
    }).finally(() => {
      if (!controller.signal.aborted) setChecking(false)
    })
    return () => controller.abort()
  }, [])

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loginBusy) return
    setLoginBusy(true)
    setMessage('')
    const form = event.currentTarget
    const values = new FormData(form)
    try {
      const { people } = await portalRequest<{ people: AdminPerson[] }>(
        'admin-access', 'Tidak dapat masuk. Coba lagi.', 'POST',
        { username: String(values.get('username') ?? '').trim(), password: values.get('password') },
      )
      form.reset()
      setPeople(people)
    } catch (error) {
      const password = form.elements.namedItem('password')
      if (password instanceof HTMLInputElement) {
        password.value = ''
        password.focus()
      }
      setMessage(errorMessage(error, 'Tidak dapat masuk. Coba lagi.'))
    } finally {
      setLoginBusy(false)
    }
  }

  function endSession(message: string) {
    setPeople(null)
    setMessage(message)
  }

  if (people) {
    return (
      <Dashboard campuses={campuses} people={people} setPeople={setPeople} onEndSession={endSession} />
    )
  }

  return (
    <div className="photo-admin-shell">
      <section className={`paper photo-admin-login-panel`} aria-labelledby="admin-photo-title">
        <div className="photo-admin-login-art">
          <div className="photo-admin-orbit" aria-hidden="true" />
          <div className="photo-admin-photo-sticker" aria-hidden="true"><AdminIcon name="camera" /></div>
          <NovaBurst className="photo-admin-art-burst" />
          <Sparkle className="photo-admin-art-spark" color="var(--cyan)" />
          <span className="photo-admin-art-caption">JUMANJI <span aria-hidden="true">✦</span> DOKUMENTASI</span>
        </div>
        <div className="photo-admin-login-body">
          <span className={`label label--pearl photo-admin-kicker`}><AdminIcon name="lock" /> Area internal</span>
          <h1 className="photo-admin-login-title" id="admin-photo-title">Admin <span>foto.</span></h1>
          <p className="photo-admin-lead">Masuk untuk memantau foto delegasi kampus dan panitia Jumanji.</p>
          {checking ? (
            <p className="photo-admin-login-loading" role="status">Memeriksa sesi…</p>
          ) : (
            <form className="photo-admin-login-form" method="post" onSubmit={login}>
              <label className="photo-admin-field">Nama pengguna
                <input
                  className="photo-admin-input"
                  name="username"
                  maxLength={120}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                />
              </label>
              <label className="photo-admin-field">Kata sandi
                <input
                  className="photo-admin-input"
                  name="password"
                  maxLength={160}
                  autoComplete="current-password"
                  type="password"
                  required
                />
              </label>
              <button className="btn btn-violet" disabled={loginBusy}>
                {loginBusy ? 'Memeriksa akun…' : 'Masuk'}<ArrowRight className="photo-admin-icon" />
              </button>
            </form>
          )}
          {message && <p className="photo-admin-feedback" role="status"><Info />{message}</p>}
        </div>
      </section>
    </div>
  )
}
