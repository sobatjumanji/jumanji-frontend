'use client'

import { site } from '@/lib/site'
import { motion } from 'motion/react'
import { useRef, useState } from 'react'
import { Sparkle } from '@/components/ui/stickers'
import { cn } from '@/lib/utils'

const faqs = [
  {
    q: 'Apa itu Jumanji?',
    a: 'Campus expo tahunan MAN 1 Jember yang mempertemukan siswa dengan delegasi alumni dari berbagai kampus.',
  },
  {
    q: 'Kapan dan di mana?',
    a: 'Sabtu, 16 Januari 2027 di Lapangan Basket MAN 1 Jember, 07.00–13.00 WIB.',
  },
  {
    q: 'Perlu daftar untuk datang ke expo?',
    a: 'Tidak. Seluruh siswa kelas XII wajib hadir; daftar hadir disiapkan per kelas.',
  },
  {
    q: 'Ada biaya?',
    a: 'Gratis. Tidak ada tiket atau pungutan saat acara.',
  },
  {
    q: 'Kampus apa saja?',
    a: `${site.campusCount} kampus dari Surabaya, Malang, Jember, Bandung, Yogyakarta, dan lainnya. Daftar lengkap ada di halaman Jelajahi Kampus.`,
  },
  {
    q: 'Boleh datang selain kelas XII?',
    a: 'Prioritas untuk kelas XII. Tamu lain mengikuti kebijakan panitia.',
  },
]

function Burst() {
  return (
    <span className="pointer-events-none absolute top-5 right-7 z-20" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => {
        const angle = (Math.PI * 2 * index) / 6
        return (
          <motion.span
            key={index}
            className="absolute"
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos(angle) * 26,
              y: Math.sin(angle) * 26,
              opacity: 0,
              scale: 0.35,
            }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <Sparkle
              className="h-3 w-3"
              color={index % 2 === 0 ? '#FF3E9D' : '#B48CFF'}
            />
          </motion.span>
        )
      })}
    </span>
  )
}

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const buttons = useRef<Array<HTMLButtonElement | null>>([])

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
            <div
              className={cn(
                'paper-sm overflow-hidden transition-shadow duration-200',
                isOpen && 'shadow-[5px_6px_0_var(--ink)]',
              )}
            >
              <h3>
                <button
                  ref={(element) => {
                    buttons.current[index] = element
                  }}
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${index}`}
                  id={`faq-trigger-${index}`}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left"
                >
                  <span className="flex items-start gap-3">
                    <span className="mt-0.5 font-display text-[0.58rem] font-extrabold tracking-[0.14em] text-violet">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[0.9rem] leading-snug font-extrabold text-ink">
                      {faq.q}
                    </span>
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className="grid h-7 w-7 flex-none place-items-center rounded-full border-2 border-ink bg-pearl"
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
                  </motion.span>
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
            {isOpen ? <Burst /> : null}
          </li>
        )
      })}
    </ul>
  )
}
