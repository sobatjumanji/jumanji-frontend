'use client'

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { NovaBurst, Sparkle, StarBurst } from '@/components/ui/stickers'
import { campuses, getCampus } from '@/features/campuses/data'
import { site } from '@/lib/site'
import { cn } from '@/lib/utils'
import { usePhotoDraft } from './photo-draft'
import { PhotoEditor } from './photo-editor'
import { PlacementPreview } from './placement-preview'
import {
  defaultPreviewCampus, emptySession, panitiaScope, type Person, PortalError,
  portalErrorText, portalRequest, type PortalSession, type Role, roles,
} from './portal-data'
import { PortalIcon } from './portal-icon'
import styles from './photo-portal.module.css'

const dates = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta',
})

const replacement = 'Untuk mengganti foto, hapus foto lama terlebih dahulu, lalu unggah foto baru.'

export function PhotoPortal() {
  const [role, setRole] = useState<Role>(roles[0])
  const [campusSlug, setCampusSlug] = useState('')
  const [session, setSession] = useState(emptySession)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<'access' | 'leave' | 'upload' | 'delete' | null>(null)
  const [accessError, setAccessError] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [photoMessage, setPhotoMessage] = useState('')
  const [message, setMessage] = useState('')
  const [secret, setSecret] = useState('')
  const [personId, setPersonId] = useState('')
  const [detail, setDetail] = useState('')
  const [publishSoji, setPublishSoji] = useState(false)
  const roleChanged = useRef(false)
  const campusChanged = useRef(false)
  const draft = usePhotoDraft(role.id === 'soji')

  const campusRole = role.group === 'kampus'
  const scope = campusRole ? campusSlug : panitiaScope
  const campus = getCampus(campusSlug) ?? getCampus(defaultPreviewCampus) ?? campuses[0]
  const scopeLabel = campusRole ? campus.short : 'Panitia'
  const open = Boolean(scope && session.scope === scope)
  const people = open ? session.people.filter((person) => person.scope === scope && person.role === role.id) : []
  const person = people.find((person) => person.id === personId)
  const disabled = busy !== null
  const accessTitle = campusRole ? 'Akses kampus' : 'Akses Panitia'
  const profileDetail = campusRole && !person?.uploadedAt ? detail.trim() : person?.detail
  const savedPhotoUrl = person?.uploadedAt
    ? person.photoUrl ?? `/api/photo-portal/preview?personId=${encodeURIComponent(person.id)}`
    : undefined
  const previewKey = person?.uploadedAt ? `${person.id}:${person.uploadedAt}` : 'draft'
  const uploadReady = Boolean(person && !person.uploadedAt && draft.output && draft.outputUrl && (!campusRole || profileDetail) && !disabled)

  useEffect(() => {
    const controller = new AbortController()
    void portalRequest<PortalSession>('session', { signal: controller.signal }).then((next) => {
      if (controller.signal.aborted) return
      setSession(next)
      if (!campusChanged.current && next.scope && next.scope !== panitiaScope) setCampusSlug(next.scope)
      if (!roleChanged.current) {
        const firstRole = next.people[0]?.role ?? (next.scope === panitiaScope ? 'panitia' : 'soji')
        setRole(roles.find((option) => option.id === firstRole) ?? roles[0])
      }
    }).catch(() => {
      if (!controller.signal.aborted) setAccessError('Sesi belum bisa diperiksa. Kamu tetap dapat membuka akses di bawah.')
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false)
    })
    return () => controller.abort()
  }, [])

  function resetProfile() {
    setPersonId('')
    setDetail('')
    setPublishSoji(false)
    setUploadError('')
    setPhotoMessage('')
  }

  function expireSession() {
    setSession(emptySession)
    resetProfile()
    setAccessError('Sesi akses berakhir. Buka akses lagi untuk melanjutkan.')
  }

  function changeRole(next: Role) {
    if (next === role) return
    roleChanged.current = true
    if (next.group === 'kampus' && session.scope && session.scope !== panitiaScope) setCampusSlug(session.scope)
    setRole(next)
    resetProfile()
    if (person || role.id === 'soji' || next.id === 'soji') draft.clear()
    setSecret('')
    setAccessError('')
    setMessage('')
  }

  function changeCampus(value: string) {
    campusChanged.current = true
    setCampusSlug(value)
    resetProfile()
    if (person) draft.clear()
    setSecret('')
    setAccessError('')
    setMessage('')
  }

  async function enter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading || disabled || !scope || !secret.trim()) return
    setBusy('access')
    setMessage('')
    setAccessError('')
    try {
      const next = await portalRequest<PortalSession>('access', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope, secret: secret.trim() }),
      })
      resetProfile()
      setSession(next)
      setSecret('')
      setMessage(`Akses ${scopeLabel} terbuka. Pilih namamu di bagian profil.`)
    } catch (error) {
      setSecret('')
      setAccessError(portalErrorText(error))
    } finally {
      setBusy(null)
    }
  }

  async function leave() {
    if (disabled) return
    setBusy('leave')
    setAccessError('')
    try {
      await portalRequest<{ ok: true }>('leave', { method: 'POST' })
      setSession(emptySession)
      resetProfile()
      draft.clear()
      setSecret('')
      setMessage('Akses ditutup. Nama dan foto lokal sudah dihapus dari halaman ini.')
    } catch (error) {
      setAccessError(portalErrorText(error))
    } finally {
      setBusy(null)
    }
  }

  function selectPerson(id: string) {
    if (personId && personId !== id) draft.clear()
    setPersonId(id)
    setDetail('')
    setPublishSoji(false)
    setUploadError('')
    setPhotoMessage('')
    setMessage('')
  }

  async function removePhoto() {
    if (disabled || !person?.uploadedAt) return
    const notice = role.id === 'soji' ? ' Jika profil ini tampil di halaman kampus, profilnya juga akan disembunyikan.' : ''
    if (!window.confirm(`Hapus foto yang diunggah untuk ${person.name}?${notice}`)) return

    setBusy('delete')
    setUploadError('')
    setPhotoMessage('')
    try {
      const { person: saved } = await portalRequest<{ person: Person }>('remove-photo', {
        method: 'DELETE', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: person.id, uploadedAt: person.uploadedAt }),
      })
      setSession((current) => ({ ...current, people: current.people.map((entry) => entry.id === saved.id ? saved : entry) }))
      setDetail(saved.detail)
      draft.clear()
      setPublishSoji(false)
      setPhotoMessage('Foto sudah dihapus.')
    } catch (error) {
      if (error instanceof PortalError && error.status === 401) {
        expireSession()
      } else {
        setUploadError(portalErrorText(error))
        if (error instanceof PortalError && error.status === 409) {
          try {
            const next = await portalRequest<PortalSession>('session')
            if (!next.scope) expireSession()
            else setSession(next)
          } catch { /* Keep the deletion error when the status refresh fails. */ }
        }
      }
    } finally {
      setBusy(null)
    }
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!uploadReady || !person || !draft.output) return
    setBusy('upload')
    setUploadError('')
    setPhotoMessage('')
    setMessage('')
    const data = new FormData()
    data.set('personId', person.id)
    if (campusRole) data.set('detail', detail.trim())
    if (role.id === 'soji' && publishSoji) data.set('publishSoji', 'true')
    data.set('photo', draft.output.blob, role.id === 'soji' ? 'foto-soji.jpg' : `foto-${role.id}.png`)
    try {
      const { person: saved } = await portalRequest<{ person: Person }>('upload', { method: 'POST', body: data })
      setSession((current) => ({ ...current, people: current.people.map((entry) => entry.id === saved.id ? saved : entry) }))
      setDetail('')
      draft.clear()
      setPublishSoji(false)
    } catch (error) {
      if (error instanceof PortalError && error.status === 409) {
        setUploadError(`Foto untuk nama ini sudah pernah diunggah. ${replacement}`)
        try {
          const next = await portalRequest<PortalSession>('session')
          setSession(next)
          if (next.people.find((entry) => entry.id === person.id)?.uploadedAt) {
            setDetail('')
            draft.clear()
            setPublishSoji(false)
            setUploadError('')
          }
        } catch { /* Keep the upload error when the status refresh fails. */ }
      } else if (error instanceof PortalError && error.status === 401) {
        expireSession()
      } else {
        setUploadError(portalErrorText(error))
      }
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className={cn('container-page', styles.portal)}>
      <header className={cn('paper', styles.hero)}>
        <div className={styles.heroText}>
          <span className="label label--violet"><PortalIcon name="photo" className="size-3.5" /> Portal foto · Jumanji {site.edition}</span>
          <h1>Unggah <em>foto.</em></h1>
          <p>Siapkan foto profil untuk website Jumanji. Pilih peranmu, cek pratinjau, lalu unggah dengan akses dari Panitia.</p>
        </div>
        <div aria-hidden="true" className={styles.heroArt}>
          <div className={styles.heroOrbit} />
          <div className={styles.heroFrame}><span /><PortalIcon name="photo" /><i>JMNJ / {site.edition}</i></div>
          <NovaBurst className={styles.heroNova} />
          <Sparkle className={styles.heroSparkle} color="var(--cyan)" />
          <StarBurst className={styles.heroStar} color="var(--pearl)" />
        </div>
      </header>

      <div className={styles.workspace}>
        <Step number="01" title="Pilih peran" id="pilih-peran" className={styles.roleStep}>
          <fieldset disabled={disabled} className={styles.roleFieldset}>
            <legend className="sr-only">Peran di Jumanji</legend>
            {(['kampus', 'panitia'] as const).map((group) => (
              <div key={group} className={styles.roleGroup}>
                <span><PortalIcon name={group === 'kampus' ? 'campus' : 'team'} /> {group === 'kampus' ? 'Delegasi kampus' : 'Panitia'}</span>
                <div>
                  {roles.filter((option) => option.group === group).map((option) => (
                    <label key={option.id} className={styles.roleControl}>
                      <input type="radio" name="portal-role" value={option.id} checked={role.id === option.id} onChange={() => changeRole(option)} />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </fieldset>
        </Step>

        <PlacementPreview key={previewKey} role={role} campus={campus} name={person?.name} detail={profileDetail || undefined} draft={draft} savedPhotoUrl={savedPhotoUrl} />

        <div className={styles.workflow}>
          <Step number="02" title={accessTitle} id="akses">
            <p className={styles.copy}>{campusRole ? 'Pilih kampus dan gunakan kata sandi khusus kampusmu.' : 'Semua anggota Panitia menggunakan kata sandi Panitia, bukan kata sandi kampus.'}</p>
            {open ? (
              <div className={styles.accessStatus}>
                <span><PortalIcon name="check" /> Akses {scopeLabel} terbuka</span>
                <button type="button" className={styles.textButton} disabled={disabled} onClick={() => void leave()}><PortalIcon name="exit" /> {busy === 'leave' ? 'Menutup…' : 'Tutup akses'}</button>
              </div>
            ) : (
              <form className={styles.form} onSubmit={enter}>
                {campusRole && (
                  <label>Kampus
                    <select className={cn('input-paper', styles.input)} value={campusSlug} required disabled={disabled} onChange={(event) => changeCampus(event.target.value)}>
                      <option value="">Pilih kampus</option>
                      {campuses.map((option) => <option key={option.slug} value={option.slug}>{option.short} — {option.name}</option>)}
                    </select>
                  </label>
                )}
                <label>Kata sandi {campusRole ? 'kampus' : 'Panitia'}
                  <input type="password" autoComplete="off" className={cn('input-paper', styles.input)} placeholder="Masukkan kata sandi" value={secret} required disabled={disabled} onChange={(event) => setSecret(event.target.value)} />
                </label>
                <button className="btn btn-paper" type="submit" disabled={loading || disabled || !scope || !secret.trim()}><PortalIcon name="lock" className="size-5" /> {busy === 'access' ? 'Memeriksa…' : 'Buka akses'}</button>
              </form>
            )}
            {accessError && <p className={styles.error} role="alert">{accessError}</p>}
            <p className="sr-only" role="status">{message || (loading ? 'Memeriksa sesi…' : '')}</p>
          </Step>

          <form className={styles.workflow} onSubmit={upload}>
            <Step number="03" title="Profil kamu" id="profil">
              {!open ? (
                <p className={styles.locked}><PortalIcon name="lock" /> Buka akses untuk melihat nama yang sudah didaftarkan Panitia.</p>
              ) : people.length === 0 ? (
                <p className={styles.locked}><PortalIcon name="help" /> Belum ada nama terdaftar untuk peran {role.label} di akses ini. Hubungi Panitia lewat WhatsApp jika kamu seharusnya terdaftar.</p>
              ) : (
                <div className={styles.form}>
                  <label>Nama terdaftar
                    <select className={cn('input-paper', styles.input)} value={personId} required disabled={disabled} onChange={(event) => selectPerson(event.target.value)}>
                      <option value="">Pilih namamu</option>
                      {people.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}{entry.uploadedAt ? ' — sudah unggah' : ''}</option>)}
                    </select>
                  </label>
                  {person && campusRole && (person.uploadedAt ? (
                    <p className={styles.copy}><strong>Jurusan:</strong> {person.detail || 'Belum tercatat.'}</p>
                  ) : (
                    <label>Jurusan
                      <input className={cn('input-paper', styles.input)} value={detail} autoComplete="off" required maxLength={120} disabled={disabled} placeholder="Tulis jurusan lengkap" onChange={(event) => setDetail(event.target.value)} />
                    </label>
                  ))}
                  {person && !campusRole && (
                    <p className={styles.copy}><strong>Jabatan:</strong> {person.detail || 'Belum ditetapkan. Hubungi Panitia.'}</p>
                  )}
                  {!person && <p className={styles.copy}>Nama tidak ada di daftar? Hubungi Panitia.</p>}
                </div>
              )}
            </Step>

            <Step number="04" title="Siapkan foto" id="foto">
              <PlacementPreview key={previewKey} inline role={role} campus={campus} name={person?.name} detail={profileDetail || undefined} draft={draft} savedPhotoUrl={savedPhotoUrl} />
              {person?.uploadedAt ? (
                <>
                  <div className={styles.success} role="status">
                    <PortalIcon name="check" />
                    <div><strong>Foto sudah diunggah</strong><p>{dates.format(new Date(person.uploadedAt))} WIB</p><p>{replacement}</p></div>
                  </div>
                  <button type="button" className={cn(styles.textButton, styles.dangerButton)} disabled={disabled} onClick={() => void removePhoto()}>
                    <PortalIcon name="trash" /> {busy === 'delete' ? 'Menghapus…' : 'Hapus foto'}
                  </button>
                </>
              ) : (
                <>
                  <PhotoEditor role={role} profileName={person?.name} draft={draft} disabled={disabled} />
                  {role.id === 'soji' && person && (
                    <label className="mt-3 flex min-h-11 items-start gap-2.5 rounded-xl bg-violet-soft px-3 py-2.5 text-sm font-medium text-ink">
                      <input
                        type="checkbox"
                        className="mt-0.5 size-4 shrink-0 accent-violet"
                        checked={publishSoji}
                        disabled={disabled}
                        onChange={(event) => setPublishSoji(event.target.checked)}
                      />
                      <span>
                        <strong className="block">Tampilkan profil Soji di halaman {campus.short}</strong>
                        Jika dicentang, nama, jurusan, dan foto langsung terlihat oleh pengunjung website setelah diunggah.
                      </span>
                    </label>
                  )}
                  <div className={styles.submitRow}>
                    <p>Jika foto dibagikan lewat tautan publik, siapa pun yang memiliki tautannya bisa membukanya tanpa masuk.</p>
                    <button type="submit" className="btn btn-violet" disabled={!uploadReady}>
                      <PortalIcon name="upload" className="size-5" /> {busy === 'upload' ? 'Mengunggah…' : 'Unggah foto'}
                    </button>
                    {(!open || !person) && <p>{!open ? 'Buka akses untuk mengunggah.' : 'Pilih nama terdaftar untuk mengunggah.'}</p>}
                  </div>
                </>
              )}
              <p className={styles.success} role="status">{photoMessage}</p>
              {uploadError && <p className={styles.error} role="alert">{uploadError}</p>}
            </Step>
          </form>
        </div>
      </div>

      <div className={cn('paper-sm', styles.help)}>
        <span><PortalIcon name="help" /></span>
        <div><h2>Butuh bantuan?</h2><p>Tanyakan kata sandi, nama yang belum terdaftar, atau cara menghubungi Panitia lewat WhatsApp kepada Panitia Jumanji yang membagikan portal ini.</p></div>
      </div>
    </div>
  )
}

function Step({ id, number, title, className, children }: {
  id: string; number: string; title: string; className?: string; children: ReactNode
}) {
  return (
    <section className={cn('paper', styles.step, className)} aria-labelledby={id}>
      <div className={styles.stepHeading}><span aria-hidden="true">{number}</span><h2 id={id}>{title}</h2></div>
      {children}
    </section>
  )
}
