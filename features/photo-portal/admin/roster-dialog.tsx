import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Info } from '@/components/ui/icons'
import { cn } from '@/lib/utils'
import { AdminIcon } from './admin-icons'
import {
  campusRoles, roleLabels, scopeName, staffScope,
  type AdminPerson, type CampusScope, type RosterEdit,
} from './model'

export type RosterAction = { kind: 'add'; scope: string } | {
  kind: 'edit' | 'photo' | 'remove'; person: AdminPerson
}

export function ActionDialog({ action, campuses, busy, error, onCancel, onSave, onRestoreFocus }: {
  action: RosterAction; campuses: CampusScope[]; busy: boolean; error: string
  onCancel: () => void; onSave: (fields?: RosterEdit) => void; onRestoreFocus: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const focusFallback = useRef(onRestoreFocus)
  const person = 'person' in action ? action.person : null
  const [scope, setScope] = useState(() => action.kind === 'add' ? (action.scope === 'all' ? '' : action.scope) : action.person.scope)
  const [role, setRole] = useState<AdminPerson['role'] | ''>(() => person?.role ?? '')
  const isStaff = scope === staffScope
  const isForm = action.kind === 'add' || action.kind === 'edit'
  const selectedRole = isStaff ? staffScope : role
  const title = {
    add: 'Tambah peserta', edit: 'Ubah data peserta', photo: 'Hapus foto?', remove: 'Hapus peserta?',
  }[action.kind]

  useEffect(() => {
    const node = dialog.current
    const trigger = document.activeElement
    const fallback = focusFallback.current
    node?.showModal()
    node?.querySelector<HTMLElement>('[data-initial-focus]')?.focus()
    return () => {
      node?.close()
      requestAnimationFrame(() => {
        if (node?.open || document.querySelector('dialog[open]')) return
        if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true })
        else fallback()
      })
    }
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    if (!isForm) return onSave()
    const form = event.currentTarget
    const values = new FormData(form)
    const name = String(values.get('name') ?? '').trim()
    const detail = String(values.get('detail') ?? '').trim()
    const nameField = form.elements.namedItem('name')
    if (!name && nameField instanceof HTMLInputElement) {
      nameField.setCustomValidity('Masukkan nama peserta.')
      nameField.reportValidity()
      return
    }
    if (scope && selectedRole) onSave({ scope, role: selectedRole, name, detail })
  }

  return (
    <dialog
      ref={dialog}
      className={cn('paper', 'photo-admin-dialog')}
      aria-labelledby="roster-action-title"
      aria-describedby="roster-action-context"
      onCancel={(event) => { event.preventDefault(); if (!busy) onCancel() }}
    >
      <div className="photo-admin-dialog-header">
        <span className="photo-admin-small-medallion"><AdminIcon name={isForm ? 'edit' : 'trash'} /></span>
        <div>
          <span className="photo-admin-eyebrow">{action.kind === 'photo' ? 'Unggahan foto' : 'Daftar peserta'}</span>
          <h2 id="roster-action-title">{title}</h2>
        </div>
      </div>
      <p id="roster-action-context" className="photo-admin-dialog-context">
        {action.kind === 'add' && 'Peserta baru akan masuk hitungan unggahan untuk kelompok yang dipilih.'}
        {action.kind === 'edit' && person && <>{scopeName(person.scope, campuses)} · {roleLabels[person.role]}</>}
        {action.kind === 'photo' && <><strong>{action.person.name}</strong> tetap ada di daftar peserta dan bisa mengunggah ulang. Foto yang dihapus tidak bisa dikembalikan dari dasbor.</>}
        {action.kind === 'remove' && <><strong>{action.person.name}</strong> akan dihapus dari daftar {scopeName(action.person.scope, campuses)} dan tidak lagi masuk hitungan unggahan.</>}
      </p>
      <form className="photo-admin-dialog-form" method="post" onSubmit={submit}>
        {isForm && (
          <fieldset className="photo-admin-dialog-fields" disabled={busy}>
            {action.kind === 'add' && (
              <div className="photo-admin-dialog-pair">
                <label className="photo-admin-field">Kampus / Panitia
                  <select className="photo-admin-input" required value={scope} data-initial-focus={!scope ? '' : undefined} onChange={(event) => {
                    const next = event.target.value
                    if (!next || (next === staffScope) !== isStaff) setRole('')
                    setScope(next)
                  }}>
                    <option value="" disabled>Pilih kelompok</option>
                    <option value={staffScope}>Panitia</option>
                    <optgroup label="Kampus">
                      {campuses.map(({ slug, short }) => <option key={slug} value={slug}>{short}</option>)}
                    </optgroup>
                  </select>
                </label>
                {!isStaff && (
                  <label className="photo-admin-field">Peran
                    <select className="photo-admin-input" required disabled={!scope} value={role} onChange={(event) => setRole(event.target.value as typeof role)}>
                      <option value="" disabled>Pilih peran</option>
                      {campusRoles.map((value) => <option key={value} value={value}>{roleLabels[value]}</option>)}
                    </select>
                  </label>
                )}
              </div>
            )}
            <label className="photo-admin-field">Nama lengkap
              <input className="photo-admin-input" name="name" defaultValue={person?.name} maxLength={120} required data-initial-focus={scope ? '' : undefined} onInput={(event) => event.currentTarget.setCustomValidity('')} />
            </label>
            <label className="photo-admin-field">{isStaff ? 'Jabatan' : 'Keterangan'} <span>(opsional)</span>
              <input className="photo-admin-input" name="detail" defaultValue={person?.detail} maxLength={120} placeholder={isStaff ? 'Contoh: Divisi Dokumentasi' : 'Contoh: Teknik Informatika'} />
            </label>
          </fieldset>
        )}
        {error && <p className="photo-admin-feedback" role="alert"><Info /> {error}</p>}
        <div className="photo-admin-dialog-buttons">
          <button type="button" className="btn btn-paper" onClick={onCancel} disabled={busy} data-initial-focus={!isForm ? '' : undefined}>Batal</button>
          <button type="submit" className={cn('btn', isForm ? 'btn-violet' : 'photo-admin-danger')} disabled={busy}>
            {busy ? (isForm ? 'Menyimpan…' : 'Menghapus…') : action.kind === 'photo' ? 'Hapus foto' : action.kind === 'remove' ? 'Hapus peserta' : 'Simpan peserta'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
