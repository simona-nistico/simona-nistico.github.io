'use client'

import type { Publication, PublicationType } from '@/lib/bibtex'
import { useMemo, useState } from 'react'
import { LuCheck, LuCode, LuCopy, LuExternalLink, LuFileText, LuPresentation, LuQuote, LuSearch } from 'react-icons/lu'

const TYPES: { type: PublicationType, label: string }[] = [
  { type: 'Journal', label: 'Journal' },
  { type: 'Conference', label: 'Conference' },
  { type: 'Book Chapter', label: 'Book chapter' },
  { type: 'Preprint', label: 'Preprint' },
]

const isMe = (author: string) => author.includes('Nisticò')

function Authors({ authors }: { authors: string[] }) {
  return (
    <>
      {authors.map((a, i) => (
        <span key={a}>
          {i > 0 && ', '}
          {isMe(a) ? <span className="font-semibold text-foreground underline decoration-primary-400/60 underline-offset-2">{a}</span> : a}
        </span>
      ))}
    </>
  )
}

function CopyBibtex({ bibtex }: { bibtex: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(bibtex)
          setState('copied')
        }
        catch {
          setState('failed')
        }
        setTimeout(setState, 2000, 'idle')
      }}
      className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-medium text-foreground hover:border-primary-400 hover:text-primary cursor-pointer"
    >
      {state === 'copied' ? <LuCheck className="h-3.5 w-3.5" aria-hidden /> : <LuCopy className="h-3.5 w-3.5" aria-hidden />}
      {state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed' : 'Copy'}
    </button>
  )
}

function PublicationCard({ pub }: { pub: Publication }) {
  const links = [
    pub.pdf && { href: pub.pdf, label: 'PDF', icon: <LuFileText className="h-4 w-4" aria-hidden /> },
    pub.doi && { href: `https://doi.org/${pub.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, '')}`, label: 'DOI', icon: <LuExternalLink className="h-4 w-4" aria-hidden /> },
    pub.code && { href: pub.code, label: 'Code', icon: <LuCode className="h-4 w-4" aria-hidden /> },
    pub.slides && { href: pub.slides, label: 'Slides', icon: <LuPresentation className="h-4 w-4" aria-hidden /> },
  ].filter(Boolean) as { href: string, label: string, icon: React.ReactNode }[]

  return (
    <article
      id={pub.key}
      data-pub
      className="relative scroll-mt-28 overflow-hidden rounded-xl border border-border/60 bg-background/70 shadow-sm"
    >
      <div className="pointer-events-none absolute left-0 top-0 h-full w-1 bg-linear-to-b from-accent-300 via-accent-400 to-accent-200 dark:from-accent-200 dark:via-accent-300 dark:to-accent-100" aria-hidden="true" />
      <div className="flex flex-col gap-2 p-4 sm:p-5 pl-5 sm:pl-6">
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-secondary-500">
          {pub.type}
          {pub.featured && <span className="ml-2 rounded-full bg-primary-50 px-2 py-0.5 normal-case tracking-normal text-primary-700 dark:bg-primary-900/40 dark:text-primary-200">Selected</span>}
        </p>
        <h3 className="text-lg font-semibold text-foreground">{pub.title}</h3>
        <p className="text-sm text-muted-foreground">
          <Authors authors={pub.authors} />
        </p>
        {pub.venue && <p className="text-sm italic text-foreground/80">{pub.venue}</p>}
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs sm:text-[13px] text-primary-700 dark:text-primary-200">
          {links.map(l => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full bg-primary-50/70 px-2.5 py-1 hover:bg-primary-100 dark:bg-primary-900/30">
              {l.icon}
              {l.label}
              <span className="sr-only">{`: ${pub.title}`}</span>
            </a>
          ))}
          <details className="group w-full">
            <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-full bg-primary-50/70 px-2.5 py-1 hover:bg-primary-100 dark:bg-primary-900/30">
              <LuQuote className="h-4 w-4" aria-hidden />
              BibTeX
            </summary>
            <div className="mt-2 flex flex-col gap-2 rounded-lg border border-border bg-gray-light/40 p-3 sm:flex-row sm:items-start">
              <pre className="flex-1 overflow-x-auto whitespace-pre-wrap break-all font-mono text-xs text-foreground">{pub.bibtex}</pre>
              <CopyBibtex bibtex={pub.bibtex} />
            </div>
          </details>
        </div>
      </div>
    </article>
  )
}

export default function PublicationList({ items }: { items: Publication[] }) {
  const [type, setType] = useState<PublicationType | ''>('')
  const [year, setYear] = useState('')
  const [query, setQuery] = useState('')

  const years = useMemo(() => [...new Set(items.map(p => p.year))], [items])
  const counts = useMemo(() => TYPES.map(t => ({ ...t, count: items.filter(p => p.type === t.type).length })).filter(t => t.count > 0), [items])

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter(p =>
      (!type || p.type === type)
      && (!year || String(p.year) === year)
      && (!q || [p.title, p.venue, ...p.authors].join(' ').toLowerCase().includes(q)))
  }, [items, type, year, query])

  const shownYears = years.filter(y => shown.some(p => p.year === y))
  const chip = (active: boolean) => `inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium cursor-pointer transition-colors-300 ${
    active ? 'border-primary-400 bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-200' : 'border-border text-foreground/80 hover:border-primary-300'}`

  return (
    <>
      <div className="mb-8 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="flex flex-1 items-center gap-2 rounded-lg border border-border px-3 py-2 focus-within:ring-2 focus-within:ring-primary-300">
            <LuSearch className="h-4 w-4 text-muted-foreground" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search title, author or venue"
              aria-label="Search publications"
              className="w-full bg-transparent text-sm outline-none"
            />
          </label>
          <select
            value={year}
            onChange={e => setYear(e.target.value)}
            aria-label="Year"
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="">All years</option>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
          <button type="button" aria-pressed={type === ''} onClick={() => setType('')} className={chip(type === '')}>
            All
            <span className="opacity-70">{items.length}</span>
          </button>
          {counts.map(t => (
            <button key={t.type} type="button" aria-pressed={type === t.type} onClick={() => setType(t.type)} className={chip(type === t.type)}>
              {t.label}
              <span className="opacity-70">{t.count}</span>
            </button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
          {shown.length === items.length ? '' : `Showing ${shown.length} of ${items.length} publications`}
        </p>
      </div>

      {shown.length === 0 && <p className="text-sm text-muted-foreground">No publications match these filters.</p>}

      <div className="space-y-10">
        {shownYears.map(y => (
          <section key={y} aria-labelledby={`year-${y}`}>
            <h2 id={`year-${y}`} className="mb-3 text-base font-semibold tracking-[0.2em] uppercase text-secondary-500">{y}</h2>
            <div className="space-y-4">
              {shown.filter(p => p.year === y).map(p => <PublicationCard key={p.key} pub={p} />)}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
