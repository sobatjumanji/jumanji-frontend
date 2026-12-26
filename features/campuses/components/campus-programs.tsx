'use client'

import { useState, type FormEvent } from 'react'
import { ChevronRight, Search } from '@/components/ui/icons'

type ProgramGroup = { faculty: string; programs: readonly string[] }
type Source = { label: string; href: string }

export function CampusPrograms({
  groups,
  sources,
  campusShort,
}: {
  groups: readonly ProgramGroup[]
  sources: readonly Source[]
  campusShort?: string
}) {
  const groupLabel = campusShort ? 'kelompok' : 'fakultas'
  const [query, setQuery] = useState('')
  const words = query.toLocaleLowerCase('id').split(/\s+/).filter(Boolean)
  const matches = groups
    .map(({ faculty, programs }) => ({
      faculty,
      programs: programs.filter((program) => {
        const text = `${program} ${faculty}`.toLocaleLowerCase('id')
        return words.every((word) => text.includes(word))
      }),
    }))
    .filter(({ programs }) => programs.length > 0)
  const total = matches.reduce((count, { programs }) => count + programs.length, 0)

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setQuery(String(data.get('program') ?? '').trim())
  }

  return (
    <>
      <form role="search" aria-label="Program studi" onSubmit={search} className="mt-4 flex gap-2">
        <div className="relative min-w-0 flex-1">
          <label htmlFor="cari-prodi" className="sr-only">
            Cari prodi atau fakultas
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-4 z-10 size-4 -translate-y-1/2 text-muted" />
          <input
            id="cari-prodi"
            name="program"
            type="search"
            placeholder="Cari prodi atau fakultas…"
            className="input-paper"
            onChange={(event) => {
              if (!event.target.value) setQuery('')
            }}
          />
        </div>
        <button type="submit" className="btn btn-violet !px-4 text-sm">
          Cari
        </button>
      </form>

      <p role="status" className="mt-4 text-xs font-semibold break-words text-muted">
        {total} program studi di {matches.length} {groupLabel}{query ? ` untuk “${query}”` : ''}
      </p>
      {total === 0 ? (
        <p className="mt-2 text-sm text-muted">Tidak ada hasil. Coba nama prodi atau fakultas lain.</p>
      ) : (
        <>
          <div
            key={query}
            role="region"
            aria-label={campusShort ? 'Daftar kelompok program studi' : 'Daftar fakultas dan program studi'}
            tabIndex={0}
            className="mt-2 max-h-60 divide-y divide-ink/15 overflow-y-auto border-y border-ink/15 pr-2 [scrollbar-gutter:stable]"
          >
            {matches.map(({ faculty, programs }) => (
              <details
                key={faculty}
                name={campusShort ? 'campus-program-groups' : 'unair-program-faculties'}
                open={words.length > 0 && matches.length === 1}
                className="program-details group"
              >
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg p-2.5 text-sm font-extrabold transition-colors duration-150 focus-visible:outline-offset-[-3px] [@media(hover:hover)]:hover:bg-pearl-soft/55 [&::-webkit-details-marker]:hidden">
                  <ChevronRight className="h-4 w-4 shrink-0 text-violet motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-(--spring) group-open:rotate-90" />
                  <span className="flex-1">{faculty}</span>
                  <span className="shrink-0 text-xs font-bold text-muted">{programs.length} prodi</span>
                </summary>
                <ul className="ml-6 list-disc space-y-1.5 pb-3 pl-4 text-sm text-ink-soft marker:text-violet">
                  {programs.map((program) => <li key={program}>{program}</li>)}
                </ul>
              </details>
            ))}
          </div>
          {matches.length > 5 && (
            <p className="mt-2 text-xs font-medium text-muted">
              Gulir daftar untuk melihat {groupLabel} lainnya.
            </p>
          )}
        </>
      )}

      <details className="mt-3 text-xs text-muted">
        <summary className="min-h-11 cursor-pointer content-center font-bold">
          Sumber resmi {campusShort ?? 'UNAIR'}
        </summary>
        <ul className="list-disc space-y-2 pl-4 leading-relaxed">
          {sources.map(({ label, href }) => (
            <li key={href}><a href={href} className="font-semibold text-violet-deep underline">{label}</a></li>
          ))}
        </ul>
      </details>
    </>
  )
}
