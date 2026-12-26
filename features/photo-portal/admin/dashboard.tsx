import { useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { ArrowUpRight, ChevronRight, Info, Plus, Search } from '@/components/ui/icons'
import { NovaBurst } from '@/components/ui/stickers'
import { cn } from '@/lib/utils'
import { isDefaultPhotoAdjust, type PhotoAdjust } from '../photo-adjust'
import { AdminIcon } from './admin-icons'
import { PanitiaPhotoAdjustDialog } from './photo-adjust-dialog'
import { ActionDialog, type RosterAction } from './roster-dialog'
import {
  errorMessage, getCoverage, hasPhoto, portalRequest, roleLabels, scopeName, scopeTitle,
  sessionExpired, staffScope, type AdminPerson, type CampusScope, type RosterEdit,
} from './model'

const statuses = [
  { value: 'all', label: 'Semua status' },
  { value: 'uploaded', label: 'Sudah unggah' },
  { value: 'pending', label: 'Belum unggah' },
] as const
const timestamp = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta',
})
const collator = new Intl.Collator('id')
const initial = (name: string) => name.trim().slice(0, 1).toLocaleUpperCase('id') || '·'

type Notice = { tone: 'success' | 'error'; text: string }

type DashboardProps = {
  campuses: CampusScope[]
  people: AdminPerson[]
  setPeople: Dispatch<SetStateAction<AdminPerson[] | null>>
  onEndSession: (message: string) => void
}

export function Dashboard({ campuses, people, setPeople, onEndSession }: DashboardProps) {
  const [scope, setScope] = useState('all')
  const [status, setStatus] = useState<(typeof statuses)[number]['value']>('all')
  const [query, setQuery] = useState('')
  const [working, setWorking] = useState<'refresh' | 'logout' | 'change' | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [action, setAction] = useState<RosterAction | null>(null)
  const [adjusting, setAdjusting] = useState<AdminPerson | null>(null)
  const [dialogError, setDialogError] = useState('')
  const rosterHeading = useRef<HTMLHeadingElement>(null)

  const { coverage, campusCoverage, staffCoverage } = useMemo(() => {
    const groups = new Map<string, AdminPerson[]>()
    for (const person of people) {
      const group = groups.get(person.scope) ?? []
      group.push(person)
      groups.set(person.scope, group)
    }
    return {
      coverage: getCoverage(people),
      campusCoverage: campuses.map((campus) => {
        const progress = getCoverage(groups.get(campus.slug) ?? [])
        const rosterReady = progress.hasKoji && progress.hasSoji
        return { ...campus, ...progress, rosterReady, complete: rosterReady && progress.pending === 0 }
      }),
      staffCoverage: getCoverage(groups.get(staffScope) ?? []),
    }
  }, [campuses, people])
  const campusesRegistered = campusCoverage.filter(({ total }) => total > 0).length
  const campusesComplete = campusCoverage.filter(({ complete }) => complete).length
  const campusesNeedRoster = campusCoverage.filter(({ total, rosterReady }) => total > 0 && !rosterReady).length
  const campusesNeedPhotos = campusesRegistered - campusesNeedRoster - campusesComplete
  const campusMissing = campuses.length - campusesRegistered
  const scopeRoster = people.filter((person) => scope === 'all' || scope === person.scope)
  const search = query.trim().toLocaleLowerCase('id')
  const results = scopeRoster.filter((person) => {
    if (status !== 'all' && hasPhoto(person) !== (status === 'uploaded')) return false
    const label = [person.name, person.detail, roleLabels[person.role], scopeTitle(person.scope, campuses), scopeName(person.scope, campuses)].join(' ')
    return label.toLocaleLowerCase('id').includes(search)
  }).sort((a, b) => collator.compare(a.name, b.name))

  function chooseScope(next: string) {
    setScope(next)
    setStatus('all')
    setQuery('')
    rosterHeading.current?.focus({ preventScroll: true })
    rosterHeading.current?.scrollIntoView({ block: 'start' })
  }

  function openAction(next: RosterAction) {
    setDialogError('')
    setAdjusting(null)
    setAction(next)
  }

  function openAdjust(person: AdminPerson) {
    setDialogError('')
    setAction(null)
    setAdjusting(person)
  }

  function requestFailed(error: unknown, fallback: string) {
    if (sessionExpired(error)) {
      onEndSession('Sesi berakhir. Silakan masuk kembali.')
      return null
    }
    return errorMessage(error, fallback)
  }

  async function refresh() {
    if (working) return
    setWorking('refresh')
    setNotice(null)
    try {
      const { people } = await portalRequest<{ people: AdminPerson[] }>('admin', 'Data gagal dimuat ulang.')
      setPeople(people)
      setNotice({ tone: 'success', text: 'Data sudah diperbarui.' })
    } catch (error) {
      const text = requestFailed(error, 'Data gagal dimuat ulang.')
      if (text) setNotice({ tone: 'error', text })
    } finally {
      setWorking(null)
    }
  }

  async function logout() {
    if (working) return
    setWorking('logout')
    setNotice(null)
    try {
      await portalRequest('admin-leave', 'Belum berhasil keluar. Coba lagi.', 'POST')
      onEndSession('Anda sudah keluar.')
    } catch (error) {
      const text = requestFailed(error, 'Belum berhasil keluar. Coba lagi.')
      if (text) setNotice({ tone: 'error', text })
    } finally {
      setWorking(null)
    }
  }

  async function saveAction(fields?: RosterEdit) {
    if (!action || working) return
    setWorking('change')
    setDialogError('')
    setNotice(null)
    try {
      let text: string
      if (action.kind === 'add' && fields) {
        const { person } = await portalRequest<{ person: AdminPerson }>(
          'roster', 'Peserta gagal ditambahkan.', 'POST', fields,
        )
        setPeople((current) => current ? [...current, person] : null)
        setScope(person.scope)
        setQuery('')
        setStatus('all')
        text = `${person.name} ditambahkan ke daftar ${scopeTitle(person.scope, campuses)}.`
      } else if (action.kind === 'edit' && fields) {
        const { person } = await portalRequest<{ person: AdminPerson }>(
          'roster', 'Perubahan gagal disimpan.', 'PATCH',
          { id: action.person.id, name: fields.name, detail: fields.detail },
        )
        setPeople((current) => current?.map((entry) => entry.id === person.id ? person : entry) ?? null)
        text = `Data ${person.name} berhasil diperbarui.`
      } else if (action.kind === 'photo') {
        const { person } = await portalRequest<{ person: AdminPerson }>(
          'upload', 'Foto gagal dihapus.', 'DELETE', { id: action.person.id },
        )
        setPeople((current) => current?.map((entry) => entry.id === person.id ? person : entry) ?? null)
        text = `Foto ${person.name} dihapus. Statusnya kembali menjadi Belum unggah.`
      } else if (action.kind === 'remove') {
        await portalRequest('roster', 'Peserta gagal dihapus.', 'DELETE', { id: action.person.id })
        setPeople((current) => current?.filter(({ id }) => id !== action.person.id) ?? null)
        text = `${action.person.name} dihapus dari daftar peserta.`
      } else {
        return
      }
      setNotice({ tone: 'success', text })
      setAction(null)
    } catch (error) {
      const text = requestFailed(error, 'Perubahan gagal disimpan. Coba lagi.')
      if (text) setDialogError(text)
    } finally {
      setWorking(null)
    }
  }

  async function saveAdjust(adjust: PhotoAdjust | null) {
    if (!adjusting || working) return
    setWorking('change')
    setDialogError('')
    setNotice(null)
    try {
      const { person } = await portalRequest<{ person: AdminPerson }>(
        'adjust', 'Pengaturan foto gagal disimpan.', 'PATCH', { id: adjusting.id, adjust },
      )
      setPeople((current) => current?.map((entry) => entry.id === person.id ? person : entry) ?? null)
      setNotice({
        tone: 'success',
        text: adjust
          ? `Pengaturan foto ${person.name} berhasil disimpan.`
          : `Pengaturan foto ${person.name} dikembalikan ke default.`,
      })
      setAdjusting(null)
    } catch (error) {
      const text = requestFailed(error, 'Pengaturan foto gagal disimpan. Coba lagi.')
      if (text) setDialogError(text)
    } finally {
      setWorking(null)
    }
  }

  return (
    <div className="photo-admin-shell">
      <section className={cn('panel-violet', 'photo-admin-dash-hero')} aria-labelledby="admin-dash-title">
        <div className="photo-admin-hero-inner">
          <div>
            <span className={cn('label label--pearl', 'photo-admin-kicker')}><AdminIcon name="lock" /> Area internal</span>
            <h1 id="admin-dash-title">Dasbor <span>foto.</span></h1>
            <p>Pantau kelengkapan foto dan kelola daftar peserta Jumanji.</p>
          </div>
          <NovaBurst className="photo-admin-hero-burst" color="var(--magenta)" />
        </div>
        <div className="photo-admin-hero-tools">
          <button type="button" className="photo-admin-hero-button" disabled={!!working} onClick={refresh}>
            <AdminIcon name="refresh" />{working === 'refresh' ? 'Memuat…' : 'Muat ulang'}
          </button>
          <button type="button" className="photo-admin-hero-button" disabled={!!working} onClick={logout}>
            <AdminIcon name="exit" />{working === 'logout' ? 'Keluar…' : 'Keluar'}
          </button>
        </div>
      </section>

      <section className="photo-admin-overview" aria-labelledby="coverage-title">
        <h2 id="coverage-title" className="sr-only">Ringkasan unggahan</h2>
        <div className="photo-admin-metrics">
          <Metric icon="campus" tone="purple" title="Kampus lengkap" value={campusesComplete} of={campusesRegistered}
            description={`${campusesRegistered} dari ${campuses.length} kampus punya peserta terdaftar`} />
          <Metric icon="camera" tone="green" title="Foto masuk" value={coverage.uploaded} of={coverage.total}
            description="Delegasi kampus dan panitia" />
          <Metric icon="clock" tone="pink" title="Belum unggah" value={coverage.pending}
            description={coverage.total ? 'Peserta yang belum mengunggah foto' : 'Belum ada peserta terdaftar'} />
        </div>
        <details className={cn('paper-sm', 'photo-admin-coverage-panel')}>
          <summary className="photo-admin-coverage-summary">
            <span className="photo-admin-coverage-lead">
              <span className="photo-admin-small-medallion"><AdminIcon name="campus" /></span>
              <span><strong>Rincian per kampus &amp; panitia</strong>
                <small>{campusesComplete} lengkap · {campusesNeedPhotos} menunggu foto · {campusesNeedRoster} daftar belum lengkap · {campusMissing} tanpa daftar</small>
              </span>
            </span>
            <ChevronRight className="photo-admin-coverage-chevron" />
          </summary>
          <div className="photo-admin-coverage-body">
            <p className="photo-admin-note"><Info /> Kampus lengkap jika minimal satu Koji dan satu Soji terdaftar, dan semua peserta di kampus itu sudah mengunggah foto. Tambahkan semua peserta yang diharapkan agar angka ini akurat. Unggahan panitia dipantau terpisah.</p>
            <div className="photo-admin-scope-grid">
              <ScopeCard title="Panitia" progress={staffCoverage} onChoose={() => chooseScope(staffScope)} />
              {campusCoverage.map((campus) => (
                <ScopeCard key={campus.slug} title={campus.short} progress={campus} rosterReady={campus.rosterReady} onChoose={() => chooseScope(campus.slug)} />
              ))}
            </div>
          </div>
        </details>
      </section>

      <section className={cn('paper', 'photo-admin-roster')} aria-labelledby="roster-title">
        <div className="photo-admin-roster-top">
          <div>
            <span className="photo-admin-eyebrow">Daftar unggahan</span>
            <h2 id="roster-title" ref={rosterHeading} tabIndex={-1}>Daftar peserta</h2>
            <p>Cari peserta, lihat status foto, atau perbarui daftar.</p>
          </div>
          <button type="button" className="btn btn-violet" onClick={() => openAction({ kind: 'add', scope })} disabled={!!working}>
            <Plus className="photo-admin-icon" /> Tambah peserta
          </button>
        </div>

        <div className="photo-admin-roster-controls">
          <div className="photo-admin-filters">
            <label className="photo-admin-field">Cari peserta
              <span className="photo-admin-search-box"><Search /><input type="search" className="photo-admin-input" placeholder="Nama atau keterangan" value={query} onChange={(event) => setQuery(event.target.value)} /></span>
            </label>
            <label className="photo-admin-field">Kampus / Panitia
              <select className="photo-admin-input" value={scope} onChange={(event) => setScope(event.target.value)}>
                <option value="all">Semua kelompok</option>
                <option value={staffScope}>Panitia</option>
                <optgroup label="Kampus">
                  {campuses.map((campus) => <option key={campus.slug} value={campus.slug}>{campus.short}</option>)}
                </optgroup>
              </select>
            </label>
            <label className="photo-admin-field">Status foto
              <select className="photo-admin-input" value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
                {statuses.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </div>
          <p className="photo-admin-result-count" role="status">{results.length} peserta ditampilkan</p>
        </div>

        <div className="photo-admin-notice-area" aria-live="polite" aria-atomic="true">
          {notice && <p className={cn('photo-admin-feedback', notice.tone === 'success' && 'photo-admin-feedback-success')}><AdminIcon name={notice.tone === 'success' ? 'check' : 'clock'} />{notice.text}</p>}
        </div>
        {results.length ? (
          <ul className="photo-admin-people-list" aria-label="Peserta">
            {results.map((person) => (
              <PersonRow key={person.id} person={person} campuses={campuses} disabled={!!working} onAction={openAction} onAdjust={openAdjust} />
            ))}
          </ul>
        ) : (
          <div className="photo-admin-empty">
            <span className="photo-admin-small-medallion"><AdminIcon name="people" /></span>
            <h3>{search || status !== 'all' ? 'Tidak ada hasil' : 'Belum ada peserta terdaftar'}</h3>
            <p>{search || status !== 'all' ? 'Coba kata kunci lain atau ubah filter status.' : 'Tambahkan peserta yang diharapkan agar kelengkapan unggahan bisa dihitung.'}</p>
          </div>
        )}
      </section>
      {action && (
        <ActionDialog
          action={action} campuses={campuses} busy={working === 'change'} error={dialogError}
          onCancel={() => setAction(null)} onSave={saveAction}
          onRestoreFocus={() => rosterHeading.current?.focus({ preventScroll: true })}
        />
      )}
      {adjusting && (
        <PanitiaPhotoAdjustDialog
          person={adjusting} busy={working === 'change'} error={dialogError}
          onCancel={() => setAdjusting(null)} onSave={saveAdjust}
          onRestoreFocus={() => rosterHeading.current?.focus({ preventScroll: true })}
        />
      )}
    </div>
  )
}

function Metric({ icon, tone, title, value, of, description }: {
  icon: 'campus' | 'camera' | 'clock'; tone: 'purple' | 'green' | 'pink'; title: string
  value: number; of?: number; description: string
}) {
  return (
    <div className={cn('paper-sm', 'photo-admin-metric')} data-tone={tone}>
      <span className="photo-admin-metric-icon"><AdminIcon name={icon} /></span>
      <div className="photo-admin-metric-text">
        <h3>{title}</h3>
        <p className="photo-admin-metric-number">{value}{of !== undefined && <span> / {of}</span>}</p>
        <p className="photo-admin-metric-caption">{description}</p>
      </div>
    </div>
  )
}

function ScopeCard({ title, progress, rosterReady = true, onChoose }: {
  title: string; progress: ReturnType<typeof getCoverage>; rosterReady?: boolean; onChoose: () => void
}) {
  const complete = progress.total > 0 && rosterReady && progress.pending === 0
  const stage = !rosterReady ? 'Daftar belum lengkap' : complete ? 'Lengkap' : 'Menunggu foto'
  return (
    <button type="button" className="photo-admin-scope-card" onClick={onChoose}>
      <span><strong>{title}</strong><ChevronRight /></span>
      <span className={cn('photo-admin-scope-label', complete && 'photo-admin-complete')}>
        {progress.total ? `${progress.uploaded}/${progress.total} · ${stage}` : 'Belum ada peserta terdaftar'}
      </span>
      {progress.total ? <progress max={progress.total} value={progress.uploaded} aria-label={`Unggahan foto ${title}`} /> : <span className="photo-admin-no-progress" />}
    </button>
  )
}

function PersonRow({ person, campuses, disabled, onAction, onAdjust }: {
  person: AdminPerson; campuses: CampusScope[]; disabled: boolean
  onAction: (action: RosterAction) => void
  onAdjust: (person: AdminPerson) => void
}) {
  const uploaded = hasPhoto(person)
  const adjustable = (person.role === 'panitia' || person.role === 'koji') && uploaded
  const adjusted = adjustable && !isDefaultPhotoAdjust(person.photoAdjust)
  const date = person.uploadedAt ? new Date(person.uploadedAt) : null
  return (
    <li className="photo-admin-person">
      <div className="photo-admin-person-name">
        <span className="photo-admin-avatar" aria-hidden="true">{initial(person.name)}</span>
        <div>
          <h3>{person.name}</h3>
          <p>{scopeTitle(person.scope, campuses)} · {roleLabels[person.role]}{person.detail && <> · {person.detail}</>}</p>
        </div>
      </div>
      <div className="photo-admin-person-status">
        <span className={cn('photo-admin-status-badge', uploaded && 'photo-admin-complete')}>
          <AdminIcon name={uploaded ? 'check' : 'clock'} />{uploaded ? 'Sudah unggah' : 'Belum unggah'}
        </span>
        {date && !Number.isNaN(date.getTime()) && <time dateTime={person.uploadedAt!}>{timestamp.format(date)} WIB</time>}
      </div>
      <div className="photo-admin-person-actions">
        {uploaded && (
          <a className="photo-admin-row-button" href={person.photoUrl ?? `/api/photo-portal/preview?personId=${encodeURIComponent(person.id)}&admin=1`} target="_blank" rel="noopener noreferrer" aria-label={`Lihat foto ${person.name} (tab baru)`}>Lihat foto <ArrowUpRight /></a>
        )}
        {adjustable && (
          <button
            type="button"
            className={cn('photo-admin-row-button', adjusted && 'photo-admin-row-active')}
            disabled={disabled}
            aria-label={`Atur foto ${person.name}`}
            onClick={() => onAdjust(person)}
          >
            <AdminIcon name="sliders" /> {adjusted ? 'Atur foto · aktif' : 'Atur foto'}
          </button>
        )}
        <button type="button" className="photo-admin-row-button" disabled={disabled} aria-label={`Ubah data ${person.name}`} onClick={() => onAction({ kind: 'edit', person })}><AdminIcon name="edit" /> Ubah</button>
        {uploaded ? (
          <button type="button" className={cn('photo-admin-row-button', 'photo-admin-row-danger')} disabled={disabled} aria-label={`Hapus foto ${person.name}`} onClick={() => onAction({ kind: 'photo', person })}><AdminIcon name="trash" /> Hapus foto</button>
        ) : (
          <button type="button" className={cn('photo-admin-row-button', 'photo-admin-row-danger')} disabled={disabled} aria-label={`Hapus peserta ${person.name}`} onClick={() => onAction({ kind: 'remove', person })}><AdminIcon name="trash" /> Hapus peserta</button>
        )}
      </div>
    </li>
  )
}
