import type { Metadata } from 'next'
import Link from 'next/link'
import { Instagram, Mail, MapPin } from '@/components/ui/icons'
import { ArrowDoodle, StarBurst } from '@/components/ui/stickers'
import { coreTeam, divisions } from '@/features/organizers/data'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Organisator',
  description: `Struktur panitia Jumanji ${site.edition} — ${site.school}. Panitia inti dan divisi yang menyiapkan ${site.theme}.`,
}

export default function OrganizerPage() {
  return (
    <div className="pb-16">
      <section className="container-page pt-[calc(var(--nav-height)+3rem)]">
        <span className="label label--violet">Organisator</span>
        <h1 className="mt-4 max-w-[14ch] font-display text-[clamp(2.5rem,8vw,5rem)] leading-[0.92] font-extrabold text-ink">
          Di balik <span className="text-violet">ledakan.</span>
        </h1>
        <p className="mt-3 max-w-[34rem] text-sm leading-relaxed font-medium text-muted">
          Panitia {site.school} yang menyiapkan booth, panggung, delegasi, dan detail kecilnya.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="label label--gold">24 delegasi</span>
          <span className="label">7 divisi</span>
          <span className="label label--magenta">1 hari</span>
        </div>
      </section>

      <section className="container-page mt-10">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-display text-2xl font-extrabold">Panitia inti</h2>
          <span className="text-[0.58rem] font-extrabold tracking-[0.14em] text-muted uppercase">
            Nama menyusul
          </span>
        </div>

        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {coreTeam.map((person) => (
            <li
              key={person.role}
              className="paper-sm p-4 transition-transform hover:-translate-y-1 hover:-rotate-1"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="grid h-10 w-10 place-items-center rounded-full border-[2.5px] border-ink bg-gold shadow-[2px_2px_0_var(--ink)]">
                  <StarBurst className="h-4 w-4" color="#FFF8EC" />
                </span>
                <span className="text-[0.5rem] font-extrabold tracking-[0.14em] text-muted uppercase">
                  Slot
                </span>
              </div>
              <h3 className="mt-4 font-display text-sm font-extrabold text-ink">{person.role}</h3>
              <p className="mt-0.5 text-[0.7rem] font-semibold text-muted">Nama menyusul</p>
              <p className="mt-2 border-t-2 border-dashed border-ink/15 pt-2 text-[0.66rem] leading-relaxed font-medium text-muted">
                {person.note}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page mt-10">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-display text-2xl font-extrabold">Divisi</h2>
          <span className="text-[0.58rem] font-extrabold tracking-[0.14em] text-muted uppercase">
            Koordinator menyusul
          </span>
        </div>

        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {divisions.map((division, index) => (
            <li key={division.name} className="paper-sm flex gap-3 p-4">
              <span className="font-display text-[0.62rem] font-extrabold tracking-[0.16em] text-violet">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className="font-display text-sm font-extrabold text-ink">{division.name}</h3>
                <p className="mt-1 text-[0.72rem] leading-relaxed font-medium text-muted">
                  {division.description}
                </p>
                <p className="mt-2 text-[0.55rem] font-extrabold tracking-[0.12em] text-muted/70 uppercase">
                  Koordinator · menyusul
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page mt-10">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: Instagram, label: 'Instagram', value: 'Akun resmi — menyusul' },
            { icon: Mail, label: 'Email', value: 'Kontak resmi — menyusul' },
            { icon: MapPin, label: 'Sekretariat', value: site.school },
          ].map((item) => (
            <div key={item.label} className="paper-sm p-4">
              <item.icon className="h-4 w-4 text-violet" />
              <h2 className="mt-2 font-display text-sm font-extrabold text-ink">{item.label}</h2>
              <p className="mt-0.5 text-[0.7rem] font-medium text-muted">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="relative mt-6 overflow-hidden rounded-[24px] border-[3px] border-ink bg-violet px-5 py-6 text-paper-2 shadow-[6px_7px_0_var(--ink)] sm:flex sm:items-center sm:justify-between sm:gap-4">
          <p className="max-w-[30rem] font-display text-lg font-extrabold">
            Kenali kampusnya dulu, temui panitianya di lapangan.
          </p>
          <Link href="/#kampus" className="btn btn-gold mt-4 sm:mt-0">
            Lihat 24 kampus
            <ArrowDoodle className="h-4 w-8" />
          </Link>
        </div>
      </section>
    </div>
  )
}
