'use client'

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent, type WheelEvent } from 'react'
import { Info } from '@/components/ui/icons'
import { campusToneColor, getCampus } from '@/features/campuses/data'
import { committee } from '@/features/organizers/data'
import { cn } from '@/lib/utils'
import {
  defaultPhotoAdjust,
  isDefaultPhotoAdjust,
  PHOTO_ADJUST_LIMITS,
  photoAdjustStyle,
  type PhotoAdjust,
} from '../photo-adjust'
import { AdminIcon } from './admin-icons'
import type { AdminPerson } from './model'

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const round = (value: number) => Math.round(value * 100) / 100
const normalizeName = (name: string) => name.trim().replace(/\s+/g, ' ').toLocaleLowerCase('id')

function findCommitteeCardMeta(person: AdminPerson) {
  const target = normalizeName(person.name)
  for (const group of committee) {
    const member = group.members.find((entry) => normalizeName(entry.name) === target)
    if (member) {
      return {
        role: member.role ?? group.name,
        badge: member.badge,
      }
    }
  }
  return {
    role: person.detail || 'Panitia',
    badge: undefined,
  }
}

function wrapRotation(deg: number) {
  let next = ((deg + 180) % 360 + 360) % 360 - 180
  if (next === -180 && deg > 0) next = 180
  return round(next)
}

export function PanitiaPhotoAdjustDialog({ person, busy, error, onCancel, onSave, onRestoreFocus }: {
  person: AdminPerson
  busy: boolean
  error: string
  onCancel: () => void
  onSave: (adjust: PhotoAdjust | null) => void
  onRestoreFocus: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const focusFallback = useRef(onRestoreFocus)
  const pictureRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: number; startX: number; startY: number; originX: number; originY: number; width: number; height: number } | null>(null)
  const [draft, setDraft] = useState<PhotoAdjust>(() => ({ ...defaultPhotoAdjust, ...person.photoAdjust }))
  const [dragging, setDragging] = useState(false)
  const [imageError, setImageError] = useState(false)

  const isKoji = person.role === 'koji'
  const campus = isKoji ? getCampus(person.scope) : undefined
  const meta = findCommitteeCardMeta(person)
  const previewSrc = `/api/photo-portal/preview?personId=${encodeURIComponent(person.id)}&admin=1${person.uploadedAt ? `&v=${encodeURIComponent(person.uploadedAt)}` : ''}`
  const isDefault = isDefaultPhotoAdjust(draft)
  const targetPath = isKoji ? `/kampus/${person.scope}` : '/panitia'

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

  function update(patch: Partial<PhotoAdjust>) {
    setDraft((current) => {
      const next = { ...current, ...patch }
      const { maxPair } = PHOTO_ADJUST_LIMITS.crop
      if (patch.cropTop !== undefined && next.cropTop + next.cropBottom > maxPair) {
        next.cropBottom = Math.max(0, round(maxPair - next.cropTop))
      }
      if (patch.cropBottom !== undefined && next.cropTop + next.cropBottom > maxPair) {
        next.cropTop = Math.max(0, round(maxPair - next.cropBottom))
      }
      if (patch.cropLeft !== undefined && next.cropLeft + next.cropRight > maxPair) {
        next.cropRight = Math.max(0, round(maxPair - next.cropLeft))
      }
      if (patch.cropRight !== undefined && next.cropLeft + next.cropRight > maxPair) {
        next.cropLeft = Math.max(0, round(maxPair - next.cropRight))
      }
      return next
    })
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (busy || event.button !== 0 || drag.current) return
    const box = pictureRef.current
    if (!box) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: draft.x,
      originY: draft.y,
      width: Math.max(1, box.clientWidth),
      height: Math.max(1, box.clientHeight),
    }
    setDragging(true)
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const origin = drag.current
    if (!origin || origin.id !== event.pointerId) return
    const dx = ((event.clientX - origin.startX) / origin.width) * 100
    const dy = ((event.clientY - origin.startY) / origin.height) * 100
    update({
      x: round(clamp(origin.originX + dx, PHOTO_ADJUST_LIMITS.x.min, PHOTO_ADJUST_LIMITS.x.max)),
      y: round(clamp(origin.originY + dy, PHOTO_ADJUST_LIMITS.y.min, PHOTO_ADJUST_LIMITS.y.max)),
    })
  }

  function endDrag() {
    drag.current = null
    setDragging(false)
  }

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    if (busy) return
    event.preventDefault()
    const delta = event.deltaY < 0 ? 0.05 : -0.05
    update({
      scale: round(clamp(draft.scale + delta, PHOTO_ADJUST_LIMITS.scale.min, PHOTO_ADJUST_LIMITS.scale.max)),
    })
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    onSave(isDefault ? null : draft)
  }

  return (
    <dialog
      ref={dialog}
      className={cn('paper', 'photo-admin-dialog', 'photo-admin-adjust-dialog')}
      aria-labelledby="adjust-photo-title"
      aria-describedby="adjust-photo-context"
      onCancel={(event) => { event.preventDefault(); if (!busy) onCancel() }}
    >
      <div className="photo-admin-dialog-header">
        <span className="photo-admin-small-medallion"><AdminIcon name="sliders" /></span>
        <div>
          <span className="photo-admin-eyebrow">
            {isKoji ? `Koji ${campus?.short ?? person.scope} · ${targetPath}` : 'Kartu panitia · /panitia'}
          </span>
          <h2 id="adjust-photo-title">Atur foto</h2>
        </div>
      </div>
      <p id="adjust-photo-context" className="photo-admin-dialog-context">
        Sesuaikan posisi, ukuran, rotasi, dan potongan foto <strong>{person.name}</strong> agar pas di halaman publik <code>{targetPath}</code>.
      </p>

      <form className="photo-admin-dialog-form" onSubmit={submit}>
        <div className="photo-admin-adjust-layout">
          <div className="photo-admin-adjust-preview-col">
            <div
              className={cn('photo-admin-adjust-stage', dragging && 'is-dragging')}
              onPointerDown={startDrag}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onLostPointerCapture={endDrag}
              onWheel={handleWheel}
            >
              {isKoji ? (
                <div
                  className="paper-sm campus-hero photo-admin-adjust-koji-card"
                  style={{ '--tone': campus ? campusToneColor[campus.tone] : 'var(--violet)' } as CSSProperties}
                >
                  <figure ref={pictureRef} className="koji-portrait relative flex h-full w-full flex-col justify-end overflow-hidden">
                    {!imageError ? (
                      <img
                        src={previewSrc}
                        alt={`Pratinjau ${person.name}`}
                        draggable={false}
                        className="absolute inset-0 h-full w-full object-contain object-bottom mix-blend-multiply"
                        style={photoAdjustStyle(draft)}
                        onError={() => setImageError(true)}
                      />
                    ) : (
                      <div className="photo-admin-adjust-error">Foto gagal dimuat</div>
                    )}
                    <figcaption className="relative z-10 px-2 pb-2.5 text-center text-ink">
                      <p className="text-[0.625rem] leading-tight font-extrabold tracking-wider uppercase">Koji</p>
                      <p className="mt-0.5 font-display text-sm leading-tight font-extrabold break-words">{person.name}</p>
                      <p className="mt-0.5 text-[0.6875rem] leading-tight font-bold break-words">
                        {person.detail || 'Program studi belum diumumkan'}
                      </p>
                    </figcaption>
                  </figure>
                </div>
              ) : (
                <div className="committee-card photo-admin-adjust-card">
                  <div ref={pictureRef} className="committee-card__picture">
                    {!imageError ? (
                      <img
                        src={previewSrc}
                        alt={`Pratinjau ${person.name}`}
                        draggable={false}
                        style={photoAdjustStyle(draft)}
                        onError={() => setImageError(true)}
                      />
                    ) : (
                      <div className="photo-admin-adjust-error">Foto gagal dimuat</div>
                    )}
                  </div>
                  <div className="committee-card__caption">
                    {meta.badge && (
                      <span className={cn(
                        'label committee-card__badge',
                        meta.badge === 'Koordinator' ? 'committee-card__badge--gold' : 'label--violet',
                      )}>
                        {meta.badge}
                      </span>
                    )}
                    <h3 className="font-display text-lg leading-tight font-extrabold text-ink">{person.name}</h3>
                    <p className="text-sm font-semibold text-ink-soft">{meta.role}</p>
                  </div>
                </div>
              )}
            </div>
            <p className="photo-admin-adjust-hint">Seret pratinjau untuk geser posisi · gulir untuk perbesar/perkecil.</p>
          </div>

          <fieldset className="photo-admin-adjust-controls" disabled={busy}>
            <div className="photo-admin-adjust-group">
              <span className="photo-admin-adjust-group-title">Skala &amp; Posisi</span>
              <label className="photo-admin-slider">
                <span>Perbesaran <b>{Math.round(draft.scale * 100)}%</b></span>
                <input
                  type="range"
                  min={PHOTO_ADJUST_LIMITS.scale.min}
                  max={PHOTO_ADJUST_LIMITS.scale.max}
                  step="0.01"
                  value={draft.scale}
                  data-initial-focus=""
                  onChange={(event) => update({ scale: Number(event.target.value) })}
                />
              </label>
              <div className="photo-admin-adjust-pair">
                <label className="photo-admin-slider">
                  <span>Geser X <b>{draft.x > 0 ? `+${draft.x}` : draft.x}%</b></span>
                  <input
                    type="range"
                    min={PHOTO_ADJUST_LIMITS.x.min}
                    max={PHOTO_ADJUST_LIMITS.x.max}
                    step="0.5"
                    value={draft.x}
                    onChange={(event) => update({ x: Number(event.target.value) })}
                  />
                </label>
                <label className="photo-admin-slider">
                  <span>Geser Y <b>{draft.y > 0 ? `+${draft.y}` : draft.y}%</b></span>
                  <input
                    type="range"
                    min={PHOTO_ADJUST_LIMITS.y.min}
                    max={PHOTO_ADJUST_LIMITS.y.max}
                    step="0.5"
                    value={draft.y}
                    onChange={(event) => update({ y: Number(event.target.value) })}
                  />
                </label>
              </div>
            </div>

            <div className="photo-admin-adjust-group">
              <span className="photo-admin-adjust-group-title">Rotasi &amp; Arah</span>
              <label className="photo-admin-slider">
                <span>Putar <b>{draft.rotate}°</b></span>
                <input
                  type="range"
                  min={PHOTO_ADJUST_LIMITS.rotate.min}
                  max={PHOTO_ADJUST_LIMITS.rotate.max}
                  step="0.5"
                  value={draft.rotate}
                  onChange={(event) => update({ rotate: Number(event.target.value) })}
                />
              </label>
              <div className="photo-admin-adjust-quick">
                <button type="button" className="photo-admin-row-button" onClick={() => update({ rotate: wrapRotation(draft.rotate - 90) })}>-90°</button>
                <button type="button" className="photo-admin-row-button" onClick={() => update({ rotate: 0 })}>0°</button>
                <button type="button" className="photo-admin-row-button" onClick={() => update({ rotate: wrapRotation(draft.rotate + 90) })}>+90°</button>
                <button
                  type="button"
                  className={cn('photo-admin-row-button', draft.flipX && 'photo-admin-row-active')}
                  aria-pressed={draft.flipX}
                  onClick={() => update({ flipX: !draft.flipX })}
                >
                  <AdminIcon name="flip" /> Balik horizontal
                </button>
              </div>
            </div>

            <div className="photo-admin-adjust-group">
              <span className="photo-admin-adjust-group-title">Potong sisi (Crop)</span>
              <div className="photo-admin-adjust-pair">
                <label className="photo-admin-slider">
                  <span>Atas <b>{draft.cropTop}%</b></span>
                  <input
                    type="range"
                    min={PHOTO_ADJUST_LIMITS.crop.min}
                    max={PHOTO_ADJUST_LIMITS.crop.max}
                    step="1"
                    value={draft.cropTop}
                    onChange={(event) => update({ cropTop: Number(event.target.value) })}
                  />
                </label>
                <label className="photo-admin-slider">
                  <span>Bawah <b>{draft.cropBottom}%</b></span>
                  <input
                    type="range"
                    min={PHOTO_ADJUST_LIMITS.crop.min}
                    max={PHOTO_ADJUST_LIMITS.crop.max}
                    step="1"
                    value={draft.cropBottom}
                    onChange={(event) => update({ cropBottom: Number(event.target.value) })}
                  />
                </label>
                <label className="photo-admin-slider">
                  <span>Kiri <b>{draft.cropLeft}%</b></span>
                  <input
                    type="range"
                    min={PHOTO_ADJUST_LIMITS.crop.min}
                    max={PHOTO_ADJUST_LIMITS.crop.max}
                    step="1"
                    value={draft.cropLeft}
                    onChange={(event) => update({ cropLeft: Number(event.target.value) })}
                  />
                </label>
                <label className="photo-admin-slider">
                  <span>Kanan <b>{draft.cropRight}%</b></span>
                  <input
                    type="range"
                    min={PHOTO_ADJUST_LIMITS.crop.min}
                    max={PHOTO_ADJUST_LIMITS.crop.max}
                    step="1"
                    value={draft.cropRight}
                    onChange={(event) => update({ cropRight: Number(event.target.value) })}
                  />
                </label>
              </div>
            </div>
          </fieldset>
        </div>

        {error && <p className="photo-admin-feedback" role="alert"><Info /> {error}</p>}

        <div className="photo-admin-dialog-buttons photo-admin-adjust-footer">
          <button
            type="button"
            className="photo-admin-row-button"
            disabled={busy || isDefault}
            onClick={() => setDraft(defaultPhotoAdjust)}
          >
            Reset default
          </button>
          <div className="photo-admin-dialog-buttons">
            <button type="button" className="btn btn-paper" onClick={onCancel} disabled={busy}>Batal</button>
            <button type="submit" className="btn btn-violet" disabled={busy}>
              {busy ? 'Menyimpan…' : 'Simpan pengaturan'}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  )
}
