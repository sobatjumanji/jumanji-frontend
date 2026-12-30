'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Camera, ChevronLeft, Close, Download, Images, SwitchCamera, Trash, Upload,
} from '@/components/ui/icons'
import { cn } from '@/lib/utils'
import { compressImageForUpload } from '../compress-image'
import {
  deleteCapture, getPreferredTemplate, listCaptures, markCaptureUploaded,
  saveCapture, setPreferredTemplate, updateCapture,
} from '../local-store'
import styles from '../momen.module.css'
import { downloadBlob, renderPolaroidPng } from '../polaroid-canvas'
import {
  POLAROID_TEMPLATES, type LocalCapture, type MomenSessionUser, type PolaroidTemplateId,
} from '../types'
import { DualPhoto } from './dual-photo'
import { LoginForm } from './login-form'
import { PolaroidFrame } from './polaroid-frame'

type ViewMode = 'camera' | 'album'
type CapturePhase = 'idle' | 'flash-1' | 'switching' | 'flash-2' | 'review'
type FacingMode = 'environment' | 'user'

type ReviewShot = {
  primaryBlob: Blob
  secondaryBlob: Blob
  primaryUrl: string
  secondaryUrl: string
  swapped: boolean
}

type CaptureWithUrls = LocalCapture & {
  primaryUrl: string
  secondaryUrl: string
}

type StartStreamOptions = {
  excludeDeviceId?: string | null
  releaseDelayMs?: number
}

type StartStreamResult = {
  ok: boolean
  actualFacing: FacingMode
  switchedDifferent: boolean
}

const delay = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

function resolveFacing(raw: string | undefined, fallback: FacingMode): FacingMode {
  if (raw === 'user' || raw === 'environment') return raw
  return fallback
}

function pickAlternateVideoDevice(
  devices: MediaDeviceInfo[],
  preferred: FacingMode,
  excludeDeviceId: string | null,
): MediaDeviceInfo | null {
  const candidates = devices.filter(
    (d) => d.kind === 'videoinput' && d.deviceId && d.deviceId !== excludeDeviceId,
  )
  if (!candidates.length) return null

  const pattern = preferred === 'user'
    ? /front|user|selfie|depan/i
    : /back|rear|environment|belakang/i
  const matched = candidates.filter((d) => pattern.test(d.label))
  if (matched.length) {
    if (preferred === 'environment') {
      const mainRear = matched.find((d) => !/ultra|wide|macro|tele|depth|0\.5|0\.6/i.test(d.label))
      return mainRear ?? matched[0]
    }
    return matched[0]
  }
  return candidates[0]
}

async function waitForVideoFrame(video: HTMLVideoElement, settleMs = 0) {
  const deadline = Date.now() + 2500
  while (Date.now() < deadline && (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0)) {
    await delay(40)
  }

  const rvfc = (video as HTMLVideoElement & {
    requestVideoFrameCallback?: (cb: () => void) => number
  }).requestVideoFrameCallback

  if (typeof rvfc === 'function') {
    for (let i = 0; i < 2; i++) {
      await new Promise<void>((resolve) => {
        let settled = false
        const timer = window.setTimeout(() => {
          if (!settled) {
            settled = true
            resolve()
          }
        }, 600)
        rvfc.call(video, () => {
          if (!settled) {
            settled = true
            window.clearTimeout(timer)
            resolve()
          }
        })
      })
    }
  }

  if (settleMs > 0) await delay(settleMs)
}

async function snapVideoFrame(video: HTMLVideoElement, mirror: boolean): Promise<Blob> {
  const vw = video.videoWidth || 720
  const vh = video.videoHeight || 960
  const targetRatio = 3 / 4
  let sx = 0
  let sy = 0
  let sw = vw
  let sh = vh

  if (vw / vh > targetRatio) {
    sw = Math.round(vh * targetRatio)
    sx = Math.round((vw - sw) / 2)
  } else {
    sh = Math.round(vw / targetRatio)
    sy = Math.round((vh - sh) / 2)
  }

  const outW = Math.min(1080, sw)
  const outH = Math.round((outW * 4) / 3)
  const canvas = document.createElement('canvas')
  canvas.width = outW
  canvas.height = outH
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas tidak tersedia.')

  if (mirror) {
    ctx.translate(outW, 0)
    ctx.scale(-1, 1)
  }
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, outW, outH)

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Gagal mengambil gambar.'))),
      'image/jpeg',
      0.86,
    )
  })
}

export function CameraStudio() {
  const [checking, setChecking] = useState(true)
  const [user, setUser] = useState<MomenSessionUser | null>(null)
  const [mode, setMode] = useState<ViewMode>('camera')
  const [facing, setFacing] = useState<FacingMode>('environment')
  const [activeFacing, setActiveFacing] = useState<FacingMode>('environment')
  const [camError, setCamError] = useState('')
  const [camReady, setCamReady] = useState(false)
  const [phase, setPhase] = useState<CapturePhase>('idle')
  const [review, setReview] = useState<ReviewShot | null>(null)

  const [captures, setCaptures] = useState<LocalCapture[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [defaultTemplate, setDefaultTemplate] = useState<PolaroidTemplateId>('classic')
  const [downloading, setDownloading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [toast, setToast] = useState('')

  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const activeDeviceIdRef = useRef<string | null>(null)
  const isCapturingRef = useRef(false)
  const confirmRef = useRef<HTMLDialogElement>(null)
  const toastTimerRef = useRef<number | null>(null)
  const urlCacheRef = useRef(new Map<string, { primaryUrl: string; secondaryUrl: string }>())

  const showToast = useCallback((message: string) => {
    setToast(message)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2400)
  }, [])

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) videoRef.current.srcObject = null
    activeDeviceIdRef.current = null
    setCamReady(false)
  }, [])

  const startStream = useCallback(async (
    preferred: FacingMode,
    options: StartStreamOptions = {},
  ): Promise<StartStreamResult> => {
    const { excludeDeviceId = null, releaseDelayMs = 0 } = options
    stopStream()
    setCamError('')

    if (!navigator.mediaDevices?.getUserMedia) {
      setCamError('Kamera tidak tersedia.')
      return { ok: false, actualFacing: preferred, switchedDifferent: false }
    }

    if (releaseDelayMs > 0) await delay(releaseDelayMs)

    const attach = async (stream: MediaStream, switchedDifferent: boolean): Promise<StartStreamResult> => {
      const track = stream.getVideoTracks()[0]
      const settings = track?.getSettings?.() ?? {}
      const resolvedFacing = resolveFacing(settings.facingMode, preferred)
      streamRef.current = stream
      activeDeviceIdRef.current = settings.deviceId ?? null
      setActiveFacing(resolvedFacing)

      const video = videoRef.current
      if (video) {
        video.srcObject = stream
        await video.play().catch(() => undefined)
      }
      setCamReady(true)
      return { ok: true, actualFacing: resolvedFacing, switchedDifferent }
    }

    const requestExact = () => navigator.mediaDevices.getUserMedia({
      video: { facingMode: { exact: preferred }, width: { ideal: 1080 }, height: { ideal: 1440 } },
      audio: false,
    })

    // 1. Try exact facingMode first (with 1 retry on Android HAL busy errors).
    let exactError: unknown = null
    try {
      const stream = await requestExact()
      const deviceId = stream.getVideoTracks()[0]?.getSettings?.().deviceId ?? null
      if (!excludeDeviceId || !deviceId || deviceId !== excludeDeviceId) {
        return await attach(stream, Boolean(excludeDeviceId))
      }
      stream.getTracks().forEach((t) => t.stop())
    } catch (error) {
      exactError = error
      const name = (error as { name?: string } | null)?.name
      if (excludeDeviceId && (name === 'NotReadableError' || name === 'AbortError')) {
        await delay(350)
        try {
          const retryStream = await requestExact()
          const deviceId = retryStream.getVideoTracks()[0]?.getSettings?.().deviceId ?? null
          if (!deviceId || deviceId !== excludeDeviceId) {
            return await attach(retryStream, true)
          }
          retryStream.getTracks().forEach((t) => t.stop())
        } catch (retryError) {
          exactError = retryError
        }
      }
    }

    // 2. Fallback: explicitly pick a distinct camera via enumerateDevices().
    if (navigator.mediaDevices.enumerateDevices) {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices()
        const alt = pickAlternateVideoDevice(devices, preferred, excludeDeviceId)
        if (alt) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { deviceId: { exact: alt.deviceId }, width: { ideal: 1080 }, height: { ideal: 1440 } },
            audio: false,
          })
          return await attach(stream, true)
        }
      } catch {
        // Continue to relaxed fallback.
      }
    }

    // 3. Relaxed fallbacks for single-camera devices (desktop/laptop) or initial mount.
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: preferred, width: { ideal: 1080 }, height: { ideal: 1440 } },
        audio: false,
      })
      const deviceId = stream.getVideoTracks()[0]?.getSettings?.().deviceId ?? null
      return await attach(stream, Boolean(excludeDeviceId && deviceId && deviceId !== excludeDeviceId))
    } catch {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        const deviceId = stream.getVideoTracks()[0]?.getSettings?.().deviceId ?? null
        return await attach(stream, Boolean(excludeDeviceId && deviceId && deviceId !== excludeDeviceId))
      } catch {
        const name = (exactError as { name?: string } | null)?.name
        setCamError(name === 'NotAllowedError' ? 'Izin kamera ditolak.' : 'Kamera tidak tersedia.')
        return { ok: false, actualFacing: preferred, switchedDifferent: false }
      }
    }
  }, [stopStream])

  useEffect(() => {
    setDefaultTemplate(getPreferredTemplate())
    let active = true
    Promise.all([
      fetch('/api/momen/session', { cache: 'no-store', credentials: 'same-origin' })
        .then((res) => res.json() as Promise<{ user: MomenSessionUser | null }>)
        .catch(() => ({ user: null })),
      listCaptures(),
    ]).then(([session, stored]) => {
      if (!active) return
      setUser(session.user)
      setCaptures(stored)
      if (stored.length) setSelectedId(stored[0].id)
      setChecking(false)
    })
    return () => {
      active = false
    }
  }, [])

  // Never depend on `phase` here — changing phase during handleShutter() would tear down
  // the newly switched camera and re-open the original `facing` lens mid-capture.
  const needsLiveCamera = !checking && Boolean(user) && mode === 'camera' && phase !== 'review'

  useEffect(() => {
    if (!needsLiveCamera) {
      if (!isCapturingRef.current) stopStream()
      return
    }
    if (isCapturingRef.current) return
    const prevDeviceId = activeDeviceIdRef.current
    void startStream(facing, prevDeviceId ? { excludeDeviceId: prevDeviceId, releaseDelayMs: 200 } : undefined)
    return () => {
      if (!isCapturingRef.current) stopStream()
    }
  }, [needsLiveCamera, facing, startStream, stopStream])

  useEffect(() => {
    const cache = urlCacheRef.current
    return () => {
      stopStream()
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
      for (const entry of cache.values()) {
        URL.revokeObjectURL(entry.primaryUrl)
        URL.revokeObjectURL(entry.secondaryUrl)
      }
      cache.clear()
    }
  }, [stopStream])

  const reviewPrimaryUrl = review?.primaryUrl ?? null
  const reviewSecondaryUrl = review?.secondaryUrl ?? null

  useEffect(() => {
    return () => {
      if (reviewPrimaryUrl) URL.revokeObjectURL(reviewPrimaryUrl)
      if (reviewSecondaryUrl) URL.revokeObjectURL(reviewSecondaryUrl)
    }
  }, [reviewPrimaryUrl, reviewSecondaryUrl])

  const capturesWithUrls = useMemo<CaptureWithUrls[]>(() => {
    const cache = urlCacheRef.current
    const activeIds = new Set(captures.map((c) => c.id))
    for (const [id, entry] of cache.entries()) {
      if (!activeIds.has(id)) {
        URL.revokeObjectURL(entry.primaryUrl)
        URL.revokeObjectURL(entry.secondaryUrl)
        cache.delete(id)
      }
    }
    return captures.map((capture) => {
      let urls = cache.get(capture.id)
      if (!urls) {
        urls = {
          primaryUrl: URL.createObjectURL(capture.primaryBlob),
          secondaryUrl: URL.createObjectURL(capture.secondaryBlob),
        }
        cache.set(capture.id, urls)
      }
      return { ...capture, ...urls }
    })
  }, [captures])

  const selected = useMemo(
    () => capturesWithUrls.find((item) => item.id === selectedId) ?? capturesWithUrls[0] ?? null,
    [capturesWithUrls, selectedId],
  )

  async function handleShutter() {
    if (phase !== 'idle' || !videoRef.current || !camReady || isCapturingRef.current) return
    isCapturingRef.current = true
    const firstFacing = activeFacing
    const firstDeviceId = activeDeviceIdRef.current
    const secondFacing: FacingMode = firstFacing === 'environment' ? 'user' : 'environment'

    try {
      setPhase('flash-1')
      const primaryBlob = await snapVideoFrame(videoRef.current, firstFacing === 'user')
      setPhase('switching')

      const res = await startStream(secondFacing, {
        excludeDeviceId: firstDeviceId,
        releaseDelayMs: 250,
      })

      let secondaryFacing = res.actualFacing
      if (!res.ok) {
        const fallback = await startStream(firstFacing, { releaseDelayMs: 200 })
        secondaryFacing = fallback.actualFacing
      }

      if (videoRef.current) {
        await waitForVideoFrame(videoRef.current, 550)
      }

      setPhase('flash-2')
      const secondaryBlob = videoRef.current
        ? await snapVideoFrame(videoRef.current, secondaryFacing === 'user')
        : primaryBlob

      stopStream()
      setReview({
        primaryBlob,
        secondaryBlob,
        primaryUrl: URL.createObjectURL(primaryBlob),
        secondaryUrl: URL.createObjectURL(secondaryBlob),
        swapped: false,
      })
      setPhase('review')
    } catch {
      setPhase('idle')
      void startStream(firstFacing)
      showToast('Gagal mengambil foto.')
    } finally {
      isCapturingRef.current = false
    }
  }

  async function handleSaveReview() {
    if (!review) return
    const id = crypto.randomUUID()
    const item: LocalCapture = {
      id,
      primaryBlob: review.primaryBlob,
      secondaryBlob: review.secondaryBlob,
      swapped: review.swapped,
      template: defaultTemplate,
      caption: '',
      createdAt: new Date().toISOString(),
      uploadedMomentId: null,
    }
    try {
      await saveCapture(item)
      setCaptures((prev) => [item, ...prev])
      setSelectedId(id)
      setReview(null)
      setPhase('idle')
      showToast('Tersimpan.')
    } catch {
      showToast('Gagal menyimpan.')
    }
  }

  function handleRetake() {
    setReview(null)
    setPhase('idle')
  }

  function patchSelected(patch: Partial<Pick<LocalCapture, 'swapped' | 'template' | 'caption'>>) {
    if (!selected) return
    if (patch.template) {
      setDefaultTemplate(patch.template)
      setPreferredTemplate(patch.template)
    }
    setCaptures((prev) => prev.map((item) => (item.id === selected.id ? { ...item, ...patch } : item)))
    void updateCapture(selected.id, patch)
  }

  async function handleDeleteSelected() {
    if (!selected) return
    const id = selected.id
    await deleteCapture(id)
    setCaptures((prev) => {
      const next = prev.filter((item) => item.id !== id)
      setSelectedId(next[0]?.id ?? null)
      return next
    })
    showToast('Dihapus.')
  }

  async function handleDownload() {
    if (!selected || !user || downloading) return
    setDownloading(true)
    try {
      const blob = await renderPolaroidPng({
        primaryBlob: selected.primaryBlob,
        secondaryBlob: selected.secondaryBlob,
        swapped: selected.swapped,
        template: selected.template,
        username: user.username,
        kelas: user.kelas,
        caption: selected.caption,
        createdAt: selected.createdAt,
      })
      downloadBlob(blob, `jumanji-${user.username}-${selected.template}.png`)
      showToast('Diunduh.')
    } catch {
      showToast('Gagal mengunduh.')
    } finally {
      setDownloading(false)
    }
  }

  async function handleUploadConfirmed() {
    if (!selected || !user || uploading || user.hasUploaded) return
    setUploading(true)
    try {
      const [primaryBlob, secondaryBlob] = await Promise.all([
        compressImageForUpload(selected.primaryBlob, {
          maxWidth: 1080,
          maxHeight: 1440,
          maxBytes: 2.5 * 1024 * 1024,
        }),
        compressImageForUpload(selected.secondaryBlob, {
          maxWidth: 600,
          maxHeight: 800,
          maxBytes: 1.5 * 1024 * 1024,
        }),
      ])

      const form = new FormData()
      form.set('primary', new File([primaryBlob], 'primary.jpg', { type: 'image/jpeg' }))
      form.set('secondary', new File([secondaryBlob], 'secondary.jpg', { type: 'image/jpeg' }))
      form.set('swapped', String(selected.swapped))
      form.set('template', selected.template)
      form.set('caption', selected.caption.trim())

      const response = await fetch('/api/momen/upload', {
        method: 'POST',
        credentials: 'same-origin',
        body: form,
      })
      const data = await response.json().catch(() => null) as {
        moment?: { id: string }
        user?: MomenSessionUser
        error?: string
      } | null
      if (!response.ok || !data?.moment || !data.user) {
        if (response.status === 401) setUser(null)
        showToast(data?.error ?? 'Gagal mengunggah.')
        return
      }
      await markCaptureUploaded(selected.id, data.moment.id)
      setCaptures((prev) => prev.map((item) => (
        item.id === selected.id ? { ...item, uploadedMomentId: data.moment!.id } : item
      )))
      setUser(data.user)
      confirmRef.current?.close()
      showToast('Terunggah ke /momen.')
    } catch {
      showToast('Gagal mengunggah.')
    } finally {
      setUploading(false)
    }
  }

  if (checking) {
    return (
      <main id="konten" className="grid min-h-dvh place-items-center p-5">
        <span className="campus-image-spinner" aria-label="Memuat" />
      </main>
    )
  }

  if (!user) {
    return (
      <main id="konten" className="grid min-h-dvh place-items-center p-5">
        <div className="w-full max-w-[380px] space-y-4">
          <Link
            href="/momen"
            data-no-transition
            aria-label="Kembali ke Momen"
            className={styles.iconBtn}
          >
            <ChevronLeft className="size-5" />
          </Link>
          <section className="paper p-6">
            <h1 className="mb-4 font-display text-3xl font-extrabold text-ink">Masuk</h1>
            <LoginForm onSuccess={(nextUser) => setUser(nextUser)} />
          </section>
        </div>
      </main>
    )
  }

  if (mode === 'album') {
    return (
      <main id="konten" className="mx-auto min-h-dvh w-full max-w-[520px] px-4 py-5 pb-12">
        <div className="mb-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setMode('camera')}
            aria-label="Kembali ke kamera"
            className={styles.iconBtn}
          >
            <ChevronLeft className="size-5" />
          </button>

          <span className="label label--pearl">
            {user.hasUploaded ? '1/1' : '0/1'}
          </span>

          <button
            type="button"
            onClick={() => void handleDeleteSelected()}
            disabled={!selected}
            aria-label="Hapus foto"
            className={styles.iconBtn}
          >
            <Trash className="size-5" />
          </button>
        </div>

        {!selected ? (
          <div className="paper mt-10 flex flex-col items-center gap-4 p-8 text-center">
            <Images className="size-10 text-violet-deep" />
            <p className="font-display text-lg font-extrabold">Belum ada foto.</p>
            <button type="button" className="btn btn-violet" onClick={() => setMode('camera')}>
              <Camera className="size-4" />
              Ambil Foto
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex gap-2 overflow-x-auto pb-1.5" role="list" aria-label="Daftar foto lokal">
              {capturesWithUrls.map((item) => {
                const active = item.id === selected.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    aria-current={active ? 'true' : undefined}
                    className={cn(
                      'relative w-16 shrink-0 overflow-hidden rounded-xl border-[2.5px] border-ink bg-paper-2 p-0 cursor-pointer transition-transform',
                      active ? '-translate-y-0.5 shadow-[3px_3px_0_var(--ink)] ring-2 ring-violet' : 'opacity-80',
                    )}
                  >
                    <img
                      src={item.swapped ? item.secondaryUrl : item.primaryUrl}
                      alt=""
                      className="aspect-[3/4] w-full object-cover"
                    />
                    {item.uploadedMomentId && (
                      <span className="absolute top-1 right-1 size-4 rounded-full border border-ink bg-mint text-[0.6rem] leading-[14px] font-black text-ink">
                        ✓
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="mx-auto max-w-[330px]">
              <PolaroidFrame
                primarySrc={selected.primaryUrl}
                secondarySrc={selected.secondaryUrl}
                swapped={selected.swapped}
                template={selected.template}
                username={user.username}
                kelas={user.kelas}
                caption={selected.caption}
                createdAt={selected.createdAt}
                onSwap={() => patchSelected({ swapped: !selected.swapped })}
                badge={selected.uploadedMomentId ? (
                  <span className="label bg-mint text-[0.58rem]">Publik</span>
                ) : undefined}
              />
            </div>

            <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Template Polaroid">
              {POLAROID_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className="chip"
                  data-active={selected.template === tpl.id}
                  onClick={() => patchSelected({ template: tpl.id })}
                >
                  {tpl.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              className="input-paper !px-4"
              placeholder="Caption (opsional)"
              maxLength={80}
              value={selected.caption}
              aria-label="Caption"
              onChange={(event) => patchSelected({ caption: event.target.value.slice(0, 80) })}
            />

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                className="btn btn-paper w-full"
                disabled={downloading}
                onClick={() => void handleDownload()}
              >
                <Download className="size-4" />
                {downloading ? 'Menyiapkan…' : 'Unduh'}
              </button>
              <button
                type="button"
                className="btn btn-violet w-full disabled:opacity-55"
                disabled={uploading || user.hasUploaded}
                onClick={() => confirmRef.current?.showModal()}
              >
                <Upload className="size-4" />
                {selected.uploadedMomentId ? 'Terunggah' : user.hasUploaded ? 'Kuota 1/1' : 'Unggah'}
              </button>
            </div>
          </div>
        )}

        <dialog
          ref={confirmRef}
          className="lightbox"
          aria-label="Konfirmasi unggah"
          onClick={(event) => {
            if (event.target === confirmRef.current) confirmRef.current?.close()
          }}
        >
          <div className="lightbox__card max-w-[360px] p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold">Unggah ke /momen?</h2>
              <button
                type="button"
                onClick={() => confirmRef.current?.close()}
                className="grid size-9 place-items-center rounded-full border-2 border-ink bg-paper-2 cursor-pointer"
                aria-label="Tutup"
              >
                <Close className="size-4" />
              </button>
            </div>
            <p className="mt-2 text-sm font-semibold text-muted">Maks. 1 foto publik per peserta.</p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button type="button" className="btn btn-paper" onClick={() => confirmRef.current?.close()}>
                Batal
              </button>
              <button
                type="button"
                className="btn btn-violet"
                disabled={uploading}
                onClick={() => void handleUploadConfirmed()}
              >
                {uploading ? 'Mengunggah…' : 'Unggah'}
              </button>
            </div>
          </div>
        </dialog>

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border-2 border-ink bg-ink px-4 py-2 text-xs font-bold text-white shadow-[3px_3px_0_var(--magenta)]"
          >
            {toast}
          </div>
        )}
      </main>
    )
  }

  return (
    <main id="konten" className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col justify-between px-4 py-5">
      <div className="flex items-center justify-between">
        <Link
          href="/momen"
          data-no-transition
          aria-label="Kembali ke Momen"
          className={styles.iconBtn}
        >
          <ChevronLeft className="size-5" />
        </Link>

        <button
          type="button"
          onClick={() => setMode('album')}
          aria-label="Galeri lokal"
          className={styles.iconBtn}
        >
          <Images className="size-5" />
          {captures.length > 0 && (
            <span className="absolute -top-1.5 -right-1.5 grid min-w-5 place-items-center rounded-full border-2 border-ink bg-magenta px-1 text-[0.62rem] leading-4 font-extrabold text-ink">
              {captures.length}
            </span>
          )}
        </button>
      </div>

      <div className="my-4">
        {phase === 'review' && review ? (
          <DualPhoto
            primarySrc={review.primaryUrl}
            secondarySrc={review.secondaryUrl}
            swapped={review.swapped}
            alt="Pratinjau momen"
            aspectClass="aspect-[3/4]"
            onSwap={() => setReview((prev) => (prev ? { ...prev, swapped: !prev.swapped } : null))}
          />
        ) : (
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[22px] border-[3px] border-ink bg-ink shadow-[5px_6px_0_var(--ink)]">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={cn('h-full w-full object-cover', activeFacing === 'user' && '-scale-x-100')}
            />

            {camError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-ink/90 p-5 text-center text-white">
                <Camera className="size-10 opacity-80" />
                <button
                  type="button"
                  className="btn btn-paper"
                  onClick={() => void startStream(facing)}
                >
                  Aktifkan kamera
                </button>
              </div>
            )}

            {(phase === 'flash-1' || phase === 'flash-2') && (
              <div className={cn('pointer-events-none absolute inset-0 bg-white', styles.flash)} />
            )}

            {phase === 'switching' && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="grid size-14 place-items-center rounded-full border-[2.5px] border-ink bg-white/85 text-ink shadow-[3px_3px_0_var(--ink)] backdrop-blur-sm">
                  <SwitchCamera className="size-6" />
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {phase === 'review' ? (
        <div className="grid grid-cols-2 gap-3 pb-2">
          <button type="button" className="btn btn-paper w-full" onClick={handleRetake}>
            Ulangi
          </button>
          <button type="button" className="btn btn-violet w-full" onClick={() => void handleSaveReview()}>
            Simpan
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between px-4 pb-2">
          <span className="size-12" aria-hidden="true" />
          <button
            type="button"
            className={styles.shutter}
            disabled={!camReady || phase !== 'idle'}
            aria-label="Ambil foto"
            onClick={() => void handleShutter()}
          >
            <span className={styles.shutterCore} />
          </button>
          <button
            type="button"
            className={styles.iconBtn}
            disabled={phase !== 'idle'}
            aria-label="Tukar kamera"
            onClick={() => setFacing((prev) => (prev === 'environment' ? 'user' : 'environment'))}
          >
            <SwitchCamera className="size-5" />
          </button>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full border-2 border-ink bg-ink px-4 py-2 text-xs font-bold text-white shadow-[3px_3px_0_var(--magenta)]"
        >
          {toast}
        </div>
      )}
    </main>
  )
}
