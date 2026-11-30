import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowDoodle } from '@/components/ui/stickers'
import { CommitteeCard } from '@/features/organizers/committee-card'
import { committee } from '@/features/organizers/data'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Panitia',
  description: `Struktur panitia Jumanji ${site.edition} — ${site.school}. Panitia inti dan divisi yang menyiapkan ${site.theme}.`,
}

export default function CommitteePage() {
  return (
    <div className="pb-16">
      <section className="container-page pt-[calc(var(--nav-height)+3rem)]">
        <h1 className="font-display text-[clamp(2.5rem,8vw,5rem)] leading-[0.98] font-extrabold text-ink">
          Panitia <span className="text-violet">Jumanji 3.0</span>
        </h1>
        <p className="mt-3 max-w-[36rem] text-base leading-relaxed font-semibold text-ink-soft sm:text-lg">
          Nieehh Minji spill semua orang orang keren yang nyatuin acara iniii
        </p>
      </section>

      {committee.map((group) => (
        <section key={group.name} className="container-page mt-12 sm:mt-16">
          <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">{group.name}</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4">
            {group.members.map((member) => (
              <CommitteeCard key={member.name} member={member} group={group.name} />
            ))}
          </ul>
        </section>
      ))}

      <section className="container-page mt-10">
        <div className="panel-violet relative overflow-hidden rounded-[24px] border-[3px] border-ink px-5 py-6 text-paper-2 sm:flex sm:items-center sm:justify-between sm:gap-4">
          <p className="max-w-[30rem] font-display text-lg font-extrabold">
            Penasaran gaa mereka dateng dari univ mana aja? xixixi
          </p>
          <Link href="/kampus" className="btn btn-violet mt-4 sm:mt-0">
            Lihat {site.campusCount} kampus
            <ArrowDoodle className="h-4 w-8" />
          </Link>
        </div>
      </section>
    </div>
  )
}
