'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { navItems, site } from '@/lib/site'

const sectionIds = navItems.flatMap((item) => ('section' in item ? [item.section] : []))

type PillMetrics = {
  x: number
  width: number
  visible: boolean
  animate: boolean
}

export function SiteHeader() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const linkRefs = useRef(new Map<string, HTMLAnchorElement>())
  const wasVisibleRef = useRef(false)
  const scrolledRef = useRef(false)
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const [pill, setPill] = useState<PillMetrics>({
    x: 0,
    width: 0,
    visible: false,
    animate: false,
  })

  useEffect(() => {
    const syncScroll = () => {
      const next = window.scrollY > 16
      if (next !== scrolledRef.current) {
        scrolledRef.current = next
        setScrolled(next)
      }
    }

    syncScroll()
    window.addEventListener('scroll', syncScroll, { passive: true })
    return () => window.removeEventListener('scroll', syncScroll)
  }, [])

  useEffect(() => {
    if (pathname !== '/') {
      setActiveSection(null)
      return
    }

    const targets = sectionIds
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => Boolean(element))

    if (!targets.length || !('IntersectionObserver' in window)) return

    const visible = new Set<string>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        }
        let active: string | null = null
        for (const id of sectionIds) {
          if (visible.has(id)) active = id
        }
        setActiveSection(active)
      },
      { rootMargin: '-110px 0px -55% 0px', threshold: 0 },
    )

    for (const target of targets) observer.observe(target)
    return () => observer.disconnect()
  }, [pathname])

  const currentFor = (item: (typeof navItems)[number]) => {
    if ('section' in item) {
      if (pathname === '/' && activeSection === item.section) return 'location'
      return undefined
    }
    if (pathname === item.href) return 'page'
    if (pathname.startsWith(`${item.href}/`)) return 'location'
    return undefined
  }

  const activeHref = navItems.find((item) => currentFor(item) !== undefined)?.href ?? null

  useLayoutEffect(() => {
    const syncPill = (allowAnimate: boolean) => {
      const activeEl = activeHref ? linkRefs.current.get(activeHref) : null
      if (!activeEl) {
        wasVisibleRef.current = false
        setPill((prev) => (prev.visible ? { ...prev, visible: false, animate: true } : prev))
        return
      }
      const x = activeEl.offsetLeft
      const width = activeEl.offsetWidth
      const shouldAnimate = allowAnimate && wasVisibleRef.current
      wasVisibleRef.current = true
      setPill((prev) =>
        prev.x === x && prev.width === width && prev.visible
          ? prev
          : { x, width, visible: true, animate: shouldAnimate },
      )
    }

    syncPill(true)
    const nav = navRef.current
    if (!nav || !('ResizeObserver' in window)) return
    const ro = new ResizeObserver(() => syncPill(false))
    ro.observe(nav)
    return () => ro.disconnect()
  }, [activeHref])

  const campusActive = pathname === '/kampus' || pathname.startsWith('/kampus/')
  const campusCurrent = pathname === '/kampus' ? 'page' : campusActive ? 'location' : undefined
  const closeMenu = () => dialogRef.current?.close()

  return (
    <header className="fixed inset-x-0 top-3 z-50" style={{ viewTransitionName: 'site-header' }}>
      <div className="container-page">
        <div
          data-scrolled={scrolled || undefined}
          className="paper nav-bar flex h-[64px] items-center justify-between gap-3 rounded-full px-3 sm:h-[70px] sm:px-4"
        >
          <Link
            href="/"
            className="group grid size-12 shrink-0 place-items-center"
            aria-label={`${site.name} — beranda`}
          >
            <span aria-hidden="true" className="nav-logo size-12 transition-transform duration-200 ease-(--spring) [@media(hover:hover)]:group-hover:-rotate-6" />
          </Link>

          <nav ref={navRef} className="relative hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
            <span
              aria-hidden="true"
              className="nav-pill"
              data-visible={pill.visible}
              data-animate={pill.animate}
              style={{
                width: pill.width ? `${pill.width}px` : undefined,
                transform: `translate3d(${pill.x}px, 0, 0) scale(${pill.visible ? 1 : 0.92})`,
              }}
            />
            {navItems.map((item) => {
              const current = currentFor(item)
              return (
                <Link
                  key={item.href}
                  ref={(node) => {
                    if (node) linkRefs.current.set(item.href, node)
                    else linkRefs.current.delete(item.href)
                  }}
                  href={item.href}
                  aria-current={current}
                  className={cn(
                    'relative z-10 rounded-full px-3.5 py-2 text-[0.82rem] font-bold text-ink/75 transition-colors duration-150 [@media(hover:hover)]:hover:text-ink',
                    !current && '[@media(hover:hover)]:hover:bg-pearl-soft/80',
                    current && 'text-ink',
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
              className="grid h-10 w-10 place-items-center rounded-full border-[2.5px] border-ink bg-paper-2 shadow-[2px_2px_0_var(--ink)] transition-transform duration-150 ease-(--spring) active:translate-y-[2px] lg:hidden"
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

      <dialog
        ref={dialogRef}
        className="menu-dialog lg:hidden"
        aria-label="Menu navigasi"
        onClick={(event) => {
          if (event.target === dialogRef.current) closeMenu()
        }}
      >
        <div className="menu-sheet">
          <div className="flex items-center justify-between border-b-[2.5px] border-ink px-4 py-4">
            <span aria-hidden="true" className="nav-logo size-12" />
            <button
              type="button"
              onClick={closeMenu}
              className="grid h-10 w-10 place-items-center rounded-full border-[2.5px] border-ink bg-paper-2 shadow-[2px_2px_0_var(--ink)] transition-transform duration-150 ease-(--spring) active:translate-y-[2px]"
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
                    'rounded-2xl border-[2.5px] border-ink px-4 py-3.5 font-display text-xl font-bold text-ink shadow-[3px_3px_0_var(--ink)] transition-transform duration-150 ease-(--spring) active:translate-y-[2px]',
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
