import { useEffect, useRef, useState } from 'react'
import type { IScannerControls } from '@zxing/browser'

export function PickupScanner({ onCode }: { onCode: (code: string) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [status, setStatus] = useState('Menyiapkan kamera…')

  useEffect(() => {
    const preview = video.current
    let canceled = false
    let stream: MediaStream | undefined
    let controls: IScannerControls | undefined

    function stop() {
      canceled = true
      controls?.stop()
      stream?.getTracks().forEach((track) => track.stop())
    }

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia || !preview) {
        setStatus('Kamera tidak tersedia. Gunakan HTTPS atau masukkan kode secara manual.')
        return
      }
      try {
        const { BrowserQRCodeReader } = await import('@zxing/browser')
        if (canceled) return
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: 'environment' } },
        })
        if (canceled) return stop()
        const reader = new BrowserQRCodeReader()
        controls = await reader.decodeFromStream(stream, preview, (result, _error, active) => {
          if (!result || canceled) return
          controls = active
          stop()
          onCode(result.getText())
        })
        if (canceled) return stop()
        setStatus('Arahkan kamera ke QR pengambilan.')
      } catch {
        if (canceled) return
        stop()
        setStatus('Kamera tidak dapat dibuka. Periksa izin kamera atau masukkan kode secara manual.')
      }
    }

    void start()
    return stop
  }, [onCode])

  return (
    <div className="mt-4 grid gap-2">
      <video ref={video} autoPlay muted playsInline aria-label="Pratinjau kamera pemindai QR"
        className="aspect-video w-full max-w-lg rounded-2xl border-2 border-ink bg-ink object-contain" />
      <p role="status" className="text-sm font-semibold text-muted">{status}</p>
    </div>
  )
}
