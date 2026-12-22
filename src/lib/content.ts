import { isHexColor, PALETTES } from './theme'

export interface Profile {
  name: string
  siteTitle: string
  role: string
  department: string
  university: string
  lab: string
  heroNote: string
  headline: string
  intro: string
  highlights: string[]
  /** Paths of files kept in the repository, under public/. */
  portraitPath: string
  cvPath: string
  collab: { title: string, text: string }
  links: { email: string, scholar: string, researchgate: string, dblp: string, scopus: string, orcid: string, linkedin: string }
}
export type PaletteId = 'quaderno' | 'ocean' | 'garden' | 'berry'
export interface ThemeTokens { pen: string, marker: string, lilac: string, circle: string }
export interface Theme { palette: PaletteId, tokens: ThemeTokens }
export interface Metrics { citations: number | null, hIndex: number | null, source: string, updatedAt: string }
/** Counts are text because they can be approximate, like "10+". */
export interface Supervision { bachelor: string, master: string, phd: { name: string, topic: string, years: string }[] }
export const ILLUSTRATIONS = ['explain-models', 'anomalies', 'federated', 'audio'] as const
export type Illustration = typeof ILLUSTRATIONS[number] | ''
export interface Research {
  id: string
  title: string
  since: number | null
  text: string
  venues: string
  illustration: Illustration
  imagePath: string
  featured: boolean
  order: number
}
export interface PublicationItem {
  id: string
  key: string
  year: number
  title: string
  authors: string[]
  venue: string
  type: string
  topic: string
  doi: string
  url: string
  pdf: string
  code: string
  bibtex: string
  featured: boolean
  visible: boolean
}
export interface Topic { id: string, label: string, order: number }
/** `date` is YYYY-MM-DD; `url` is one optional link for the whole note. */
export interface NewsItem { id: string, date: string, text: string, url: string, visible: boolean }
export interface Workshop { id: string, title: string, description: string, role: string, date: string, url: string, urlLabel: string, order: number }
export interface Committee { id: string, venue: string, years: number[], order: number }
export interface Reviewing { id: string, journal: string, publisher: string, order: number }
export interface Course {
  id: string
  name: string
  degree: string
  institution: string
  role: 'Teacher' | 'Teaching Assistant'
  url: string
  academicYears: string[]
  order: number
}
/** A thesis students can ask for; an empty level means bachelor's or master's. */
export interface ThesisTopic { id: string, title: string, description: string, level: '' | 'Bachelor' | 'Master', visible: boolean, order: number }
export interface SiteContent {
  profile: Profile
  theme: Theme
  metrics: Metrics
  supervision: Supervision
  research: Research[]
  publications: PublicationItem[]
  topics: Topic[]
  news: NewsItem[]
  workshops: Workshop[]
  committees: Committee[]
  reviewing: Reviewing[]
  courses: Course[]
  theses: ThesisTopic[]
}

export const SITE_DOCS = ['profile', 'theme', 'metrics', 'supervision'] as const
export const COLLECTIONS = ['research', 'publications', 'topics', 'news', 'workshops', 'committees', 'reviewing', 'courses', 'theses'] as const
export type CollectionName = typeof COLLECTIONS[number]

type Raw = Record<string, unknown>
const raw = (v: unknown): Raw => (v && typeof v === 'object' && !Array.isArray(v) ? v as Raw : {})
const str = (v: unknown): string => (typeof v === 'string' ? v : '')
function num(v: unknown): number | null {
  const n = typeof v === 'string' && v.trim() ? Number(v) : v
  return typeof n === 'number' && Number.isFinite(n) ? n : null
}
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const strings = (v: unknown): string[] => list(v).filter((x): x is string => typeof x === 'string')
const items = <T>(v: unknown, map: (r: Raw, id: string) => T): T[] => list(v).map(x => map(raw(x), str(raw(x).id)))
const byOrder = <T extends { order: number }>(a: T[]): T[] => a.sort((x, y) => x.order - y.order)
const order = (r: Raw): number => num(r.order) ?? 0

/** Typed content from whatever the database holds: a missing or mistyped field becomes empty, never an error. */
export function normalizeContent(input: unknown): SiteContent {
  const c = raw(input)
  const p = raw(c.profile)
  const links = raw(p.links)
  const collab = raw(p.collab)
  const t = raw(c.theme)
  const tokens = raw(t.tokens)
  const palette = Object.hasOwn(PALETTES, str(t.palette)) ? t.palette as PaletteId : 'quaderno'
  const token = (k: keyof ThemeTokens): string => (isHexColor(tokens[k]) ? tokens[k] : PALETTES[palette].tokens[k])
  const m = raw(c.metrics)
  const s = raw(c.supervision)
  return {
    profile: {
      name: str(p.name),
      siteTitle: str(p.siteTitle),
      role: str(p.role),
      department: str(p.department),
      university: str(p.university),
      lab: str(p.lab),
      heroNote: str(p.heroNote),
      headline: str(p.headline),
      intro: str(p.intro),
      highlights: strings(p.highlights),
      portraitPath: str(p.portraitPath),
      cvPath: str(p.cvPath),
      collab: { title: str(collab.title), text: str(collab.text) },
      links: {
        email: str(links.email),
        scholar: str(links.scholar),
        researchgate: str(links.researchgate),
        dblp: str(links.dblp),
        scopus: str(links.scopus),
        orcid: str(links.orcid),
        linkedin: str(links.linkedin),
      },
    },
    theme: { palette, tokens: { pen: token('pen'), marker: token('marker'), lilac: token('lilac'), circle: token('circle') } },
    metrics: { citations: num(m.citations), hIndex: num(m.hIndex), source: str(m.source), updatedAt: str(m.updatedAt) },
    supervision: {
      bachelor: str(s.bachelor),
      master: str(s.master),
      phd: list(s.phd).map(raw).map(x => ({ name: str(x.name), topic: str(x.topic), years: str(x.years) })),
    },
    research: byOrder(items(c.research, (r, id) => ({
      id,
      title: str(r.title),
      since: num(r.since),
      text: str(r.text),
      venues: str(r.venues),
      illustration: ILLUSTRATIONS.find(i => i === r.illustration) ?? '',
      imagePath: str(r.imagePath),
      featured: r.featured === true,
      order: order(r),
    }))),
    publications: items(c.publications, (r, id) => ({
      id,
      key: str(r.key),
      year: num(r.year) ?? 0,
      title: str(r.title),
      authors: strings(r.authors),
      venue: str(r.venue),
      type: str(r.type),
      topic: str(r.topic),
      doi: str(r.doi),
      url: str(r.url),
      pdf: str(r.pdf),
      code: str(r.code),
      bibtex: str(r.bibtex),
      featured: r.featured === true,
      visible: r.visible !== false,
    })),
    topics: byOrder(items(c.topics, (r, id) => ({ id, label: str(r.label), order: order(r) }))),
    news: items(c.news, (r, id) => ({ id, date: str(r.date), text: str(r.text), url: str(r.url), visible: r.visible !== false })),
    workshops: byOrder(items(c.workshops, (r, id) => ({
      id,
      title: str(r.title),
      description: str(r.description),
      role: str(r.role),
      date: str(r.date),
      url: str(r.url),
      urlLabel: str(r.urlLabel),
      order: order(r),
    }))),
    committees: byOrder(items(c.committees, (r, id) => ({
      id,
      venue: str(r.venue),
      years: list(r.years).map(num).filter(y => y !== null),
      order: order(r),
    }))),
    reviewing: byOrder(items(c.reviewing, (r, id) => ({ id, journal: str(r.journal), publisher: str(r.publisher), order: order(r) }))),
    courses: byOrder(items(c.courses, (r, id) => ({
      id,
      name: str(r.name),
      degree: str(r.degree),
      institution: str(r.institution),
      role: r.role === 'Teacher' ? 'Teacher' as const : 'Teaching Assistant' as const,
      url: str(r.url),
      academicYears: strings(r.academicYears),
      order: order(r),
    }))),
    theses: byOrder(items(c.theses, (r, id) => ({
      id,
      title: str(r.title),
      description: str(r.description),
      level: r.level === 'Bachelor' || r.level === 'Master' ? r.level : '' as const,
      visible: r.visible !== false,
      order: order(r),
    }))),
  }
}

/** What visitors may see: hidden entries never reach the public pages. */
export function publicContent(c: SiteContent): SiteContent {
  return {
    ...c,
    publications: c.publications.filter(p => p.visible),
    news: c.news.filter(n => n.visible),
    theses: c.theses.filter(t => t.visible),
  }
}

/** A Firestore document id for a BibTeX key (DBLP keys contain slashes, which ids cannot hold). */
export function docIdFromKey(key: string): string {
  const id = key.trim().replaceAll('/', '_')
  return !id || /^\.{1,2}$|^__.*__$/.test(id) ? `key_${id}` : id
}
