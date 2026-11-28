import { useState, type CSSProperties } from 'react'
import { Info } from '@/components/ui/icons'
import { Sparkle } from '@/components/ui/stickers'
import { CampusLogo } from '@/features/campuses/components/campus-logo'
import { campusToneColor, type Campus } from '@/features/campuses/data'
import { cn } from '@/lib/utils'
import { getCropImageStyle, type PhotoDraft } from './photo-draft'
import type { Role } from './portal-data'
import { PortalIcon } from './portal-icon'
import styles from './photo-portal.module.css'

type PreviewProps = { role: Role; campus: Campus; name?: string; detail?: string; draft: PhotoDraft }

export function PlacementPreview({ role, campus, name, detail, draft }: PreviewProps) {
  const sourceId = draft.source?.image.src ?? null
  const [visibility, setVisibility] = useState<{ sourceId: string | null; open: boolean }>()
  const mobileOpen = visibility?.sourceId === sourceId ? visibility.open : sourceId !== null

  return (
    <aside className={cn('paper', styles.preview, !mobileOpen && styles.previewCollapsed)} aria-label="Pratinjau foto">
      <button
        className={styles.previewToggle} type="button" aria-controls="preview-content"
        aria-expanded={mobileOpen} onClick={() => setVisibility({ sourceId, open: !mobileOpen })}
      >
        <PortalIcon name="photo" />
        <span>Pratinjau foto</span>
        <PortalIcon name={mobileOpen ? 'minimize' : 'expand'} />
      </button>
      <PreviewContent role={role} campus={campus} name={name} detail={detail} draft={draft} />
    </aside>
  )
}

function PreviewContent({ role, campus, name, detail, draft }: PreviewProps) {
  const url = draft.outputUrl
  return (
    <div id="preview-content" className={styles.previewContent}>
      <div className={styles.previewHeader}>
        <span className={styles.eyebrow}><i aria-hidden="true" /> SIMULASI TAMPILAN</span>
        <h2>Pratinjau foto</h2>
        <p>{role.placement} · {role.group === 'kampus' ? 'Halaman kampus' : 'Halaman organisator'}</p>
      </div>
      <div className={styles.previewWindow}>
        <div className={styles.windowBar}>
          <span aria-hidden="true"><i /><i /><i /></span>
          <span>{role.group === 'kampus' ? `/kampus/${campus.slug}` : '/organisator'}</span>
          <PortalIcon name="photo" />
        </div>
        <div className={styles.previewStage} style={{ '--campus-tone': campusToneColor[campus.tone] } as CSSProperties}>
          {role.id === 'soji' ? (
            <div className={cn('paper-sm', styles.sojiPreview)}>
              <div className={styles.sojiHeading}>
                <CampusLogo campus={campus} key={campus.slug} className={styles.sojiLogo} />
                <div><h3>Soji <span>(Sobat Jumanji)</span></h3><p>{campus.short} · Delegasi kampus</p></div>
              </div>
              <div className={styles.sojiRow}>
                <div className={styles.sojiPhoto}>
                  {url ? (
                    <img draggable={false} src={url} alt="Hasil potong foto Soji" />
                  ) : draft.source && draft.sourceUrl ? (
                    <img className={styles.sojiCrop} style={getCropImageStyle(draft.source.image, draft.crop)} draggable={false} src={draft.sourceUrl} alt="Hasil potong foto Soji" />
                  ) : <PortalIcon name="person" />}
                </div>
                <div><strong>{name || 'Nama kamu'}</strong><p>{detail || 'Jurusan kamu'}</p></div>
              </div>
              <div className={styles.ghostRow} aria-hidden="true"><span /><span><i /><i /></span></div>
            </div>
          ) : role.id === 'koji' ? (
            <div className={cn('paper-sm campus-hero', styles.kojiPreview)} style={{ '--tone': campusToneColor[campus.tone] } as CSSProperties}>
              <div className={styles.kojiCampus}>
                <CampusLogo campus={campus} key={campus.slug} size="lg" className={styles.kojiLogo} />
                <div><h3>{campus.short}</h3><p>{campus.name}</p></div>
                <span>{campus.city} <span aria-hidden="true">·</span> Expo kampus</span>
              </div>
              <div className={styles.kojiFigure}>
                <Portrait url={url} />
                <div className={styles.kojiCaption}>
                  <span>KOJI</span><strong>{name || 'Nama kamu'}</strong><p>{detail || 'Jurusan kamu'}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.staffPreview}>
              <Sparkle className={styles.staffStar} color="var(--cyan)" />
              <Sparkle className={styles.staffStarSmall} color="var(--pearl)" />
              <div className={cn('paper-sm', styles.staffCard)}>
                <div className={styles.staffPicture}><Portrait url={url} /></div>
                <div className={styles.staffCaption}>
                  <span className={cn('label label--pearl', styles.staffLabel)}>{role.label}</span>
                  <strong>{name || 'Nama kamu'}</strong><p>{detail || 'Jabatan kamu'}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className={styles.previewFoot}>
        <Info />
        <p>Tampilan akhir bisa berbeda. Ezar akan menyesuaikan posisi dan ukuran foto agar pas di website.</p>
      </div>
    </div>
  )
}

function Portrait({ url }: { url: string | null }) {
  if (url) return <img className={styles.portrait} draggable={false} src={url} alt="Pratinjau potret" />

  return (
    <svg className={styles.silhouette} viewBox="0 0 160 176" fill="none" aria-hidden="true">
      <path d="M81 19a43 43 0 0 0-43 43v13a43 43 0 0 0 86 0V62a43 43 0 0 0-43-43Zm0 98c-40 0-71 22-76 55h150c-5-33-34-55-74-55Z" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="2" strokeDasharray="4 5" strokeLinecap="round" />
      <path d="m65 130 16 18 16-18m-16 18v22" stroke="var(--violet)" strokeOpacity=".5" strokeWidth="2" />
    </svg>
  )
}
