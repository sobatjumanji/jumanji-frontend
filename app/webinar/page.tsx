import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Pendaftaran Webinar Jumanji 3.0',
}

export default function WebinarPage() {
  return (
    <div className="container-page pt-[calc(var(--nav-height)+3rem)] pb-16">
      <div className="mx-auto max-w-2xl">
        <Link href="/#webinar" className="btn btn-paper btn-sm">Kembali ke beranda</Link>
        <div className="paper mt-5 rounded-[28px] p-6 sm:p-9">
          <h1 className="font-display text-[clamp(2rem,6vw,3.5rem)] leading-none font-extrabold text-ink">
            Webinar Jumanji 3.0
          </h1>
          <p id="webinar-form-note" className="mt-3 text-sm leading-relaxed font-medium text-muted">
            Ini pratinjau formulir pendaftaran. Data yang diisi tidak akan dikirim atau disimpan.
          </p>
          <form aria-describedby="webinar-form-note" className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold">
              Nama lengkap
              <input className="input-paper" type="text" autoComplete="name" placeholder="Nama lengkap" />
            </label>
            <label className="grid gap-2 text-sm font-bold">
              Email
              <input className="input-paper" type="email" autoComplete="email" placeholder="nama@contoh.com" />
            </label>
            <label className="grid gap-2 text-sm font-bold">
              Asal sekolah
              <input className="input-paper" type="text" placeholder="Nama sekolah" />
            </label>
            <label className="grid gap-2 text-sm font-bold">
              Kelas
              <input className="input-paper" type="text" placeholder="Contoh: XII" />
            </label>
            <button type="submit" disabled className="btn btn-violet mt-2 justify-self-start disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2">
              Kirim pendaftaran
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
