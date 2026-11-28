import { site } from '@/lib/site'
import { SectionHeading } from '@/components/ui/section-heading'
import { Reveal } from '@/components/ui/reveal'
import { Passport } from './passport'

const facts = [
  { value: String(site.campusCount), label: 'booth' },
  { value: '1', label: 'kartu / kelas' },
  { value: '0', label: 'butuh ponsel' },
]

const steps = [
  'Ambil kartu di meja kelas.',
  'Cap di setiap booth yang dikunjungi.',
  'Serahkan ke wali kelas sebelum penutupan.',
]

export function Activity() {
  return (
    <section id="aktivitas" className="section-pad">
      <div className="container-page">
        <SectionHeading
          index="03"
          eyebrow="Aktivitas"
          title={
            <>
              Kumpulkan
              <br />
              stempelnya.
            </>
          }
          note="Tiap kelas pegang satu paspor bintang. Cap di setiap booth, lalu bawa pulang ke wali kelas."
        />

        <div className="mt-7 grid items-start gap-4 lg:grid-cols-[0.82fr_1.18fr] lg:gap-8">
          <Reveal>
            <div className="paper relative p-5">
              <span className="tape -top-3 left-6" aria-hidden="true" />
              <p className="font-display text-[clamp(1.3rem,2.6vw,1.7rem)] leading-[1.12] font-extrabold text-ink">
                Kelas paling banyak mengumpulkan stempel diumumkan saat penutupan.
              </p>
              <p className="mt-3 text-sm leading-relaxed font-medium text-muted">
                Tidak perlu akun, tidak perlu ponsel. Cukup satu kartu cetak per kelas dan
                satu cap dari tiap delegasi.
              </p>

              <dl className="mt-5 grid grid-cols-3 gap-2 border-t-2 border-dashed border-ink/20 pt-4">
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="sr-only">{fact.label}</dt>
                    <dd>
                      <span className="block font-display text-2xl leading-none font-extrabold text-ink">
                        {fact.value}
                      </span>
                      <span className="mt-1 block text-[0.55rem] font-extrabold tracking-[0.1em] text-muted uppercase">
                        {fact.label}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <ol className="mt-3 space-y-2">
              {steps.map((step, index) => (
                <li key={step} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full border-2 border-ink bg-violet-soft font-display text-[0.6rem] font-extrabold text-ink">
                    {index + 1}
                  </span>
                  <span className="text-[0.78rem] leading-snug font-semibold text-ink-soft">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </Reveal>

          <Reveal delay={0.08}>
            <Passport />
            <p className="mt-2 pl-1 text-[0.6rem] font-semibold text-muted">
              Contoh kartu — klik kotak untuk mencoba cap.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
