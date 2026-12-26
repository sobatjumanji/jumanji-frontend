'use client'

import { type CSSProperties, useRef, useState } from 'react'
import { Sparkle } from '@/components/ui/stickers'
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion'

const faqs = [
  {
    q: 'Apa itu Jumanji 3.0?',
    a: 'Jumanji 3.0 adalah acara campus expo tahunan yang diselenggarakan oleh alumni MAN 1 Jember. Acara ini menjadi wadah informasi dan konsultasi bagi siswa-siswi MAN 1 Jember untuk mengenal lebih dekat berbagai perguruan tinggi negeri, swasta, maupun sekolah kedinasan, lengkap dengan gambaran kehidupan perkuliahan langsung dari para alumni.',
  },
  {
    q: 'Kapan dan di mana Jumanji 3.0 akan dilaksanakan?',
    a: 'Jumanji 3.0 akan diselenggarakan pada 16 Januari 2027 bertempat di lapangan basket MAN 1 Jember.',
  },
  {
    q: 'Siapa saja yang boleh mengikuti acara ini?',
    a: 'Acara ini ditujukan bagi seluruh siswa-siswi aktif MAN 1 Jember (kelas XII) yang ingin mempersiapkan rencana studi lanjut sejak dini, mulai dari pemilihan jurusan, jalur masuk perguruan tinggi (SNBP, SNBT, Mandiri, maupun Kedinasan), hingga informasi beasiswa.',
  },
  {
    q: 'Kampus apa saja yang akan hadir di Jumanji 3.0?',
    a: 'Jumanji 3.0 menghadirkan puluhan perguruan tinggi favorit dari berbagai kota, mulai dari Perguruan Tinggi Negeri (PTN) dan Perguruan Tinggi Swasta (PTS) yang diisi langsung oleh alumni MAN 1 Jember. Daftar lengkap kampus peserta bisa kamu cek secara berkala di halaman Line Up Kampus pada website ini.',
  },
  {
    q: 'Kegiatan apa saja yang ada di Jumanji 3.0?',
    a: 'Selama acara berlangsung, peserta dapat mengunjungi booth pameran dari puluhan perguruan tinggi, mengikuti sesi talkshow interaktif mengenai tips lolos seleksi masuk kampus dan kiat memilih jurusan, serta melakukan konsultasi tatap muka (sharing session) langsung dengan alumni mengenai biaya kuliah, jalur prestasi, dan prospek kerja.',
  },
]

const sparks = Array.from({ length: 6 }, (_, index) => {
  const angle = (Math.PI * 2 * index) / 6
  return {
    tx: `${(Math.cos(angle) * 26).toFixed(1)}px`,
    ty: `${(Math.sin(angle) * 26).toFixed(1)}px`,
    color: index % 2 === 0 ? '#FF3E9D' : '#B48CFF',
  }
})

function Burst({ onDone }: { onDone: () => void }) {
  return (
    <span className="pointer-events-none absolute top-5 right-7 z-20" aria-hidden="true">
      {sparks.map((spark, index) => (
        <span
          key={index}
          className="faq-spark"
          style={{ '--tx': spark.tx, '--ty': spark.ty } as CSSProperties}
          onAnimationEnd={index === 0 ? onDone : undefined}
        >
          <Sparkle className="h-3 w-3" color={spark.color} />
        </span>
      ))}
    </span>
  )
}

export function Faq() {
  const reduce = usePrefersReducedMotion()
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const [burst, setBurst] = useState<{ index: number; nonce: number } | null>(null)
  const buttons = useRef<Array<HTMLButtonElement | null>>([])

  const toggle = (index: number) => {
    const opening = openIndex !== index
    setOpenIndex(opening ? index : null)
    if (opening && !reduce) {
      setBurst((prev) => ({ index, nonce: (prev?.nonce ?? 0) + 1 }))
    }
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const target = (event.target as HTMLElement).closest('button')
    if (!target) return
    const index = buttons.current.indexOf(target as HTMLButtonElement)
    if (index < 0) return
    let next = index
    if (event.key === 'ArrowDown') next = (index + 1) % faqs.length
    else if (event.key === 'ArrowUp') next = (index - 1 + faqs.length) % faqs.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = faqs.length - 1
    else return
    event.preventDefault()
    buttons.current[next]?.focus()
  }

  return (
    <ul className="mt-7 space-y-3" onKeyDown={onKeyDown}>
      {faqs.map((faq, index) => {
        const isOpen = openIndex === index
        return (
          <li key={faq.q} className="relative">
            <div className="faq-card overflow-hidden" data-open={isOpen}>
              <h3>
                <button
                  ref={(element) => {
                    buttons.current[index] = element
                  }}
                  type="button"
                  onClick={() => toggle(index)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${index}`}
                  id={`faq-trigger-${index}`}
                  className="group flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors duration-150 [@media(hover:hover)]:hover:bg-pearl-soft/45"
                >
                  <span className="flex items-start gap-3">
                    <span className="mt-0.5 font-display text-[0.58rem] font-extrabold tracking-[0.14em] text-violet">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[0.9rem] leading-snug font-extrabold text-ink">
                      {faq.q}
                    </span>
                  </span>
                  <span
                    data-open={isOpen}
                    className="faq-chevron grid h-7 w-7 flex-none place-items-center rounded-full border-2 border-ink bg-pearl group-active:scale-90"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5">
                      <path
                        d="M5 9l7 7 7-7"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </button>
              </h3>
              <div
                id={`faq-panel-${index}`}
                role="region"
                aria-labelledby={`faq-trigger-${index}`}
                className="acc-panel"
                data-open={isOpen}
                inert={!isOpen}
              >
                <div>
                  <p className="px-4 pb-4 pl-[3.15rem] text-[0.82rem] leading-relaxed font-medium text-muted">
                    {faq.a}
                  </p>
                </div>
              </div>
            </div>
            {burst && burst.index === index ? (
              <Burst
                key={burst.nonce}
                onDone={() => setBurst((prev) => (prev?.nonce === burst.nonce ? null : prev))}
              />
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
