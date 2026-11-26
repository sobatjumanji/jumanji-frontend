'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { StarBurst } from '@/components/ui/stickers'
import { cn } from '@/lib/utils'
import { navItems, site } from '@/lib/site'

const sectionIds = navItems.flatMap((item) => ('section' in item ? [item.section] : []))

export function SiteHeader() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState<string | null>(null)

  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 16)
      if (pathname !== '/') return

      const marker = (barRef.current?.getBoundingClientRect().bottom ?? 0) + 32
      let active: string | null = null
      for (const id of sectionIds) {
        const section = document.getElementById(id)
        if (section && section.getBoundingClientRect().top <= marker) active = id
      }
      setActiveSection(active)
    }

    const main = document.getElementById('konten')
    const observer = new ResizeObserver(update)
    if (main) observer.observe(main)
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [pathname])

  const currentFor = (item: (typeof navItems)[number]) => {
    if ('section' in item) {
      if (pathname === '/' && activeSection === item.section) return 'location'
      if (item.section === 'webinar' && pathname === '/webinar') return 'location'
      return undefined
    }
    return pathname === item.href ? 'page' : undefined
  }
  const campusActive = pathname === '/kampus' || pathname.startsWith('/kampus/')
  const campusCurrent = pathname === '/kampus' ? 'page' : campusActive ? 'location' : undefined
  const closeMenu = () => dialogRef.current?.close()

  return (
    <header className="fixed inset-x-0 top-3 z-50">
      <div className="container-page">
        <div
          ref={barRef}
          className={cn(
            'paper flex h-[64px] items-center justify-between gap-3 rounded-full px-3 transition-shadow duration-300 sm:h-[70px] sm:px-4',
            scrolled ? 'shadow-[6px_9px_0_var(--ink)]' : 'shadow-[5px_6px_0_var(--ink)]',
          )}
        >
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5"
            aria-label={`${site.name} ${site.edition} — beranda`}
          >
            <span className="grid h-10 w-10 place-items-center rounded-full border-[2.5px] border-ink logo-badge transition-transform duration-200 group-hover:-rotate-6">
              <StarBurst className="h-5 w-5" color="#FFFFFF" />
            </span>
            <span className="font-display text-[0.92rem] font-extrabold tracking-[0.14em] text-ink">
              JUMANJI
            </span>
            <span className="label label--violet !min-h-0 !px-2 !py-0.5 !text-[0.5rem] !tracking-[0.12em]">
              {site.edition}
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
            {navItems.map((item) => {
              const current = currentFor(item)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={current}
                  className={cn(
                    'relative rounded-full px-3.5 py-2 text-[0.82rem] font-bold text-ink/75 transition-colors hover:bg-pearl-soft hover:text-ink',
                    current && 'bg-pearl text-ink shadow-[2px_2px_0_var(--ink)]',
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/kampus"
              aria-current={campusCurrent}
              className={cn('btn btn-sm hidden md:inline-flex', campusActive ? 'btn-paper ring-2 ring-violet' : 'btn-violet')}
            >
              Jelajahi Kampus
            </Link>
            <button
              type="button"
              onClick={() => dialogRef.current?.showModal()}
              className="grid h-10 w-10 place-items-center rounded-full border-[2.5px] border-ink bg-paper-2 shadow-[2px_2px_0_var(--ink)] transition-transform active:translate-y-[2px] lg:hidden"
              aria-label="Buka menu"
              aria-haspopup="dialog"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <dialog ref={dialogRef} className="menu-dialog lg:hidden" aria-label="Menu navigasi">
        <div className="menu-sheet">
          <div className="flex items-center justify-between border-b-[2.5px] border-ink px-4 py-4">
            <span className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-full border-[2.5px] border-ink logo-badge">
                <StarBurst className="h-5 w-5" color="#FFFFFF" />
              </span>
              <span className="font-display text-sm font-extrabold tracking-[0.14em]">
                JUMANJI
              </span>
            </span>
            <button
              type="button"
              onClick={closeMenu}
              className="grid h-10 w-10 place-items-center rounded-full border-[2.5px] border-ink bg-paper-2 shadow-[2px_2px_0_var(--ink)]"
              aria-label="Tutup menu"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path
                  d="m6 6 12 12M18 6 6 18"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          <nav className="flex flex-1 flex-col gap-2 p-4" aria-label="Navigasi seluler">
            {navItems.map((item) => {
              const current = currentFor(item)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={current}
                  onClick={closeMenu}
                  className={cn(
                    'rounded-2xl border-[2.5px] border-ink px-4 py-3.5 font-display text-xl font-bold text-ink shadow-[3px_3px_0_var(--ink)] transition-transform active:translate-y-[2px]',
                    current ? 'bg-pearl' : 'bg-paper',
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="border-t-[2.5px] border-ink p-4">
            <Link
              href="/kampus"
              aria-current={campusCurrent}
              onClick={closeMenu}
              className={cn('btn w-full', campusActive ? 'btn-paper ring-2 ring-violet' : 'btn-violet')}
            >
              Jelajahi Kampus
            </Link>
            <p className="mt-3 text-center text-[0.68rem] font-semibold text-muted">
              {site.eventDateLabel} · {site.venue}
            </p>
          </div>
        </div>
      </dialog>
    </header>
  )
}
