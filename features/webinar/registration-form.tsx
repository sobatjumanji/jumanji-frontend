'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, Instagram } from '@/components/ui/icons'
import { site } from '@/lib/site'
import { registerForWebinar } from './actions'
import { registrationLimits } from './registration-fields'

function ScreenshotPreview({ file }: { file: File }) {
  const [url, setUrl] = useState('')

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [file])

  return url && (
    <img src={url} alt="Pratinjau tangkapan layar" className="size-14 shrink-0 rounded-lg border border-ink/20 bg-paper-2 object-contain" />
  )
}

export function RegistrationForm() {
  const [file, setFile] = useState<File | null>(null)
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<Awaited<ReturnType<typeof registerForWebinar>> | null>(null)
  const picker = useRef<HTMLInputElement>(null)
  const confirmation = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (result?.ok) confirmation.current?.focus()
  }, [result])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || result?.ok) return

    const form = event.currentTarget
    const image = picker.current?.files?.[0]
    if (!image?.type.startsWith('image/') || !image.size) {
      setResult({ ok: false, message: 'Pilih file gambar yang valid.' })
      picker.current?.focus()
      return
    }

    // The picker has no name, so neither the file nor its name is included.
    const data = new FormData(form)
    setPending(true)
    setResult(null)
    try {
      const outcome = await registerForWebinar(data)
      setResult(outcome)
      if (outcome.ok) setFile(null)
    } catch {
      setResult({ ok: false, message: 'Tidak dapat mengirim pendaftaran. Silakan coba lagi.' })
    } finally {
      setPending(false)
    }
  }

  if (result?.ok) {
    return (
      <section className="mt-6 rounded-2xl border-2 border-ink bg-violet-soft p-5">
        <h2 ref={confirmation} tabIndex={-1} className="font-display text-2xl font-extrabold text-ink">
          Pendaftaran berhasil!
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Langkah selanjutnya: gabung ke grup WhatsApp Webinar Jumanji 3.0 untuk mendapatkan informasi acara.
        </p>
        <a href={site.webinarWhatsApp} target="_blank" rel="noopener noreferrer" className="btn btn-violet mt-4">
          Gabung grup WhatsApp <ArrowUpRight className="size-4" />
        </a>
      </section>
    )
  }

  return (
    <form method="post" className="mt-6" onSubmit={submit}>
      <fieldset disabled={pending} className="grid min-w-0 gap-4 sm:grid-cols-2">
        <label className="grid min-w-0 gap-2 text-sm font-bold">
          Nama
          <input className="input-paper" name="nama" autoComplete="name" placeholder="Nama lengkap" maxLength={registrationLimits.nama} required />
        </label>
        <label className="grid min-w-0 gap-2 text-sm font-bold">
          Instansi
          <input className="input-paper" name="instansi" autoComplete="organization" placeholder="Sekolah, kampus, atau instansi" maxLength={registrationLimits.instansi} required />
        </label>
        <div className="grid min-w-0 gap-2 sm:col-span-2">
          <label htmlFor="webinar-proof" className="text-sm font-bold">Bukti follow IG Jumanji</label>
          <p id="webinar-proof-note" className="text-sm leading-relaxed text-muted">
            Pilih tangkapan layar setelah mengikuti{' '}
            <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-2">@jumanji.3.0</a>.
          </p>
          <div className="relative flex min-w-0 items-center gap-3 rounded-2xl border-2 border-dashed border-ink/40 bg-paper-2/70 p-3 text-ink hover:bg-violet-soft focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-violet">
            {file?.type.startsWith('image/') && file.size > 0 ? (
              <ScreenshotPreview key={`${file.name}-${file.lastModified}`} file={file} />
            ) : <Instagram className="size-8 shrink-0 text-violet-deep" />}
            <div className="min-w-0" aria-hidden="true">
              <p className="text-sm font-bold">{file ? 'Ganti gambar' : 'Pilih gambar'}</p>
              <p className="truncate text-sm text-muted">{file?.name || 'Pilih file gambar dari perangkatmu'}</p>
            </div>
            <input
              ref={picker}
              id="webinar-proof"
              type="file"
              accept="image/*"
              aria-describedby="webinar-proof-note"
              className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
              onChange={(event) => setFile(event.currentTarget.files?.[0] ?? null)}
              required
            />
          </div>
        </div>
        <button type="submit" className="btn btn-violet mt-2 justify-self-start disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2">
          {pending ? 'Menyimpan…' : 'Kirim pendaftaran'}
        </button>
      </fieldset>
      <p role="status" className="mt-3 text-sm font-bold text-ink empty:hidden">{result?.message}</p>
    </form>
  )
}
