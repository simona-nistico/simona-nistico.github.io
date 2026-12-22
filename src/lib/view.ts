import type { Course, NewsItem, PublicationItem, Research, ThesisTopic, Topic } from './content'

const plain = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

/** "Simona Nisticò" → "S. Nisticò", the form used in the author lists. */
export function abbreviate(fullName: string): string {
  const parts = fullName.trim().split(/\s+/)
  const last = parts.pop() ?? ''
  return [...parts.map(p => `${p[0]}.`), last].join(' ')
}

export function isOwner(author: string, fullName: string): boolean {
  return !!author.trim() && [abbreviate(fullName), fullName].some(n => plain(n) === plain(author))
}

export interface Segment { text: string, hl: boolean }

/** Splits a text so the first occurrence of each keyword can be highlighted; longer keywords win overlaps. */
export function highlightSegments(text: string, highlights: string[]): Segment[] {
  const found: { from: number, to: number }[] = []
  for (const word of [...highlights].filter(h => h.trim()).sort((a, b) => b.length - a.length)) {
    const from = text.toLowerCase().indexOf(word.toLowerCase())
    const to = from + word.length
    if (from >= 0 && !found.some(f => from < f.to && to > f.from)) { found.push({ from, to }) }
  }
  const out: Segment[] = []
  let at = 0
  for (const { from, to } of found.sort((a, b) => a.from - b.from)) {
    if (from > at) { out.push({ text: text.slice(at, from), hl: false }) }
    out.push({ text: text.slice(from, to), hl: true })
    at = to
  }
  if (at < text.length) { out.push({ text: text.slice(at), hl: false }) }
  return out
}

/** Newest first; within a year the selected works, then by title. The database returns no useful order. */
export function sortPublications(pubs: PublicationItem[]): PublicationItem[] {
  return [...pubs].sort((a, b) => b.year - a.year || Number(b.featured) - Number(a.featured) || a.title.localeCompare(b.title, 'en'))
}

export interface TopicTab { id: string, label: string, count: number }

export function topicTabs(pubs: PublicationItem[], topics: Topic[]): TopicTab[] {
  const tabs = topics.map(t => ({ id: t.id, label: t.label, count: pubs.filter(p => p.topic === t.id).length }))
  return [{ id: 'all', label: 'All', count: pubs.length }, ...tabs.filter(t => t.count > 0)]
}

export function filterByTopic(pubs: PublicationItem[], topicId: string): PublicationItem[] {
  return topicId === 'all' ? pubs : pubs.filter(p => p.topic === topicId)
}

export function splitResearch(lines: Research[]): { main: Research | null, others: Research[] } {
  const main = lines.find(r => r.featured) ?? lines[0] ?? null
  return { main, others: lines.filter(r => r !== main) }
}

export function latestNews(news: NewsItem[], max = 6): NewsItem[] {
  return news.filter(n => n.visible).sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id)).slice(0, max)
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2025-10-25" → "Oct 2025". Works on the text, so the time zone cannot shift the month. */
export function monthYear(iso: string): string {
  const [, year, month] = /^(\d{4})-(\d{2})/.exec(iso) ?? []
  const name = MONTHS[Number(month) - 1]
  return name ? `${name} ${year}` : ''
}

export function sortCourses(courses: Course[]): Course[] {
  const latest = (c: Course): string => [...c.academicYears].sort().at(-1) ?? ''
  const rank = (c: Course): number => (c.role === 'Teacher' ? 0 : 1)
  return [...courses].sort((a, b) => rank(a) - rank(b) || latest(b).localeCompare(latest(a)) || a.order - b.order)
}

export interface PublicationLink { label: 'DOI' | 'Page' | 'PDF' | 'Code', href: string }

export function publicationLinks(p: PublicationItem): PublicationLink[] {
  const out: PublicationLink[] = []
  if (p.doi) { out.push({ label: 'DOI', href: /^https?:/.test(p.doi) ? p.doi : `https://doi.org/${p.doi}` }) }
  else if (p.url) { out.push({ label: 'Page', href: p.url }) }
  if (p.pdf) { out.push({ label: 'PDF', href: p.pdf }) }
  if (p.code) { out.push({ label: 'Code', href: p.code }) }
  return out
}

/** Text for a link that has none of its own: the site it leads to, or the page of this one. */
export function linkLabel(url: string): string {
  if (url.startsWith('/')) {
    const path = url.split(/[?#]/)[0]
    const file = path.split('/').pop() ?? ''
    if (/\.pdf$/i.test(file)) { return 'Open the PDF' }
    if (file.includes('.')) { return `Open ${file}` }
    const page = path.split('/')[1]
    return page ? `See ${page[0].toUpperCase()}${page.slice(1)}` : 'See the homepage'
  }
  try { return new URL(url).hostname.replace(/^www\./, '') }
  catch { return 'Link' }
}

export function thesisLevel(level: ThesisTopic['level']): string {
  return level ? `${level}'s` : 'Bachelor\'s or master\'s'
}
