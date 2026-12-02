import { useRef, type PointerEvent } from 'react'
import { cn } from '@/lib/utils'
import { type Crop, getCropImageStyle, getCropRect, initialCrop, type PhotoDraft } from './photo-draft'
import { PortalIcon } from './portal-icon'
import type { Role } from './portal-data'
import styles from './photo-portal.module.css'

export function PhotoEditor({ role, profileName, draft, disabled }: {
  role: Role; profileName?: string; draft: PhotoDraft; disabled: boolean
}) {
  const square = role.id === 'soji'
  const picker = useRef<HTMLInputElement>(null)
  const label = draft.source ? 'Pilih foto lain' : 'Pilih foto'
  const formatHint = square
    ? 'Foto dipotong persegi dan diperkecil otomatis hingga maks. 800 × 800 piksel dan 500 KiB.'
    : role.id === 'koji' && profileName?.includes('Oryza')
      ? 'Hay yis! Pilih foto paling cakep paling cantik paling lucu paling imut paling... woppp, janlup hapus background, madep kiri dikit ^-^ Wajib memakai jas.'
      : `Hapus latar belakang sebelum memilih foto. Gunakan potret ${role.id === 'panitia' ? 'sedikit ' : ''}menghadap kiri, maks. 3 MiB. Wajib memakai jas.`

  return (
    <>
      <div className={styles.formatHint}>
        <span>{square ? 'JPEG · 1:1' : 'PNG · TRANSPARAN'}</span>
        <p>{formatHint}</p>
      </div>
      <div className={styles.fileActions}>
        <input
          ref={picker}
          type="file"
          hidden
          aria-label={`Pilih foto ${role.label}`}
          disabled={disabled}
          accept={square ? 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp' : 'image/png,.png'}
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void draft.choose(file)
            event.target.value = ''
          }}
        />
        <button className="btn btn-paper" type="button" disabled={disabled} onClick={() => picker.current?.click()}>
          <PortalIcon name="photo" className="size-5" /> {label}
        </button>
        {draft.source && (
          <button type="button" className={styles.textButton} disabled={disabled} onClick={draft.clear}>Hapus foto</button>
        )}
      </div>
      {square && draft.source && <SquareCrop draft={draft} disabled={disabled} />}
      {draft.error && <p className={styles.error} role="alert">{draft.error}</p>}
      <div role="status" className={styles.fileStatus}>
        {draft.pending ? 'Menyiapkan pratinjau…' : draft.output && draft.outputUrl ? (
          <><PortalIcon name="check" /> {square ? 'JPEG' : 'PNG'} · {draft.output.width} × {draft.output.height} piksel · {Math.ceil(draft.output.blob.size / 1024)} KiB</>
        ) : null}
      </div>
    </>
  )
}

const clamp = (n: number) => Math.max(-1, Math.min(1, n))

function SquareCrop({ draft, disabled }: { draft: PhotoDraft; disabled: boolean }) {
  const drag = useRef<{ id: number; x: number; y: number; crop: Crop; width: number } | null>(null)
  const { source, sourceUrl, crop, setCrop } = draft
  if (!source) return null

  const { naturalWidth: width, naturalHeight: height } = source.image
  const rect = getCropRect(source.image, crop)
  const travelX = width - rect.size
  const travelY = height - rect.size
  const canDrag = !disabled && (travelX > 0 || travelY > 0)

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!canDrag || event.button !== 0 || drag.current) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY, crop,
      width: event.currentTarget.clientWidth,
    }
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const origin = drag.current
    if (!origin || origin.id !== event.pointerId) return
    const scale = rect.size / origin.width
    setCrop({
      zoom: crop.zoom,
      x: travelX ? clamp(origin.crop.x + (2 * scale * (event.clientX - origin.x)) / travelX) : 0,
      y: travelY ? clamp(origin.crop.y + (2 * scale * (event.clientY - origin.y)) / travelY) : 0,
    })
  }

  return (
    <div className={styles.cropEditor}>
      <div className={styles.cropView}>
        <div
          aria-hidden="true"
          className={cn(styles.cropWindow, canDrag && styles.cropDraggable)}
          onPointerDown={start}
          onPointerMove={move}
          onLostPointerCapture={() => { drag.current = null }}
        >
          {sourceUrl && (
            <img
              src={sourceUrl} alt="" draggable={false}
              style={getCropImageStyle(source.image, crop)}
            />
          )}
        </div>
        <span className={styles.cropBadge} aria-hidden="true">1:1</span>
      </div>
      <div className={styles.cropControls}>
        <div><strong>Atur potongan</strong><p>Seret foto atau gunakan penggeser.</p></div>
        <label>
          <span>Perbesaran <b>{Math.round(crop.zoom * 100)}%</b></span>
          <input type="range" min="1" max="4" step="0.01" value={crop.zoom} disabled={disabled}
            onChange={(event) => setCrop({ ...crop, zoom: Number(event.target.value) })} />
        </label>
        <label>
          <span>Posisi kiri–kanan</span>
          <input type="range" min="-1" max="1" step="0.01" value={crop.x} disabled={disabled || !travelX}
            onChange={(event) => setCrop({ ...crop, x: Number(event.target.value) })} />
        </label>
        <label>
          <span>Posisi atas–bawah</span>
          <input type="range" min="-1" max="1" step="0.01" value={crop.y} disabled={disabled || !travelY}
            onChange={(event) => setCrop({ ...crop, y: Number(event.target.value) })} />
        </label>
        <button type="button" className={styles.textButton} disabled={disabled} onClick={() => setCrop(initialCrop)}>Reset potongan</button>
      </div>
    </div>
  )
}
