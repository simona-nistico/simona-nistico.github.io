import type { PublicationItem } from './content'
import { parsePublications } from './bibtex'
import { docIdFromKey } from './content'
import { abbreviate } from './view'

export interface ImportEntry { item: PublicationItem, status: 'new' | 'duplicate' }

const sameTitle = (t: string): string => t.normalize('NFD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
const PARTICLES = new Set('al bin da dal dalla de degli dei del della delle dello den der di dos du el la le li lo san ten van von'.split(' '))

/** "Francesco De Luca 0002" → "F. De Luca": DBLP adds a number to tell apart people with the same name. */
function author(name: string): string {
  const parts = name.replace(/\s+\d{4}$/, '').split(/\s+/)
  const surname = parts.findIndex((p, i) => i > 0 && i < parts.length - 1 && PARTICLES.has(p.toLowerCase()))
  if (surname < 0) { return abbreviate(parts.join(' ')) }
  return [...parts.slice(0, surname).map(p => `${p[0]}.`), ...parts.slice(surname)].join(' ')
}

/** Reads pasted BibTeX and tells which entries the site already has. Nothing is written. */
export function previewImport(text: string, existing: PublicationItem[]): { entries: ImportEntry[], error: string | null } {
  const failed = (error: string): { entries: ImportEntry[], error: string } => ({ entries: [], error })
  if (!text.trim()) { return failed('Paste at least one BibTeX entry.') }
  let parsed: ReturnType<typeof parsePublications>
  try {
    parsed = parsePublications(text)
  }
  catch (e) {
    return failed((e as Error).message.replace('publications.bib could not be parsed', 'This BibTeX could not be read'))
  }
  if (!parsed.length) { return failed('No BibTeX entry found. An entry starts with @article{…} or @inproceedings{…}.') }

  const ids = new Set(existing.flatMap(p => [p.id, docIdFromKey(p.key)]))
  const titles = new Set(existing.map(p => sameTitle(p.title)))
  const entries = parsed.map((p): ImportEntry => {
    const id = docIdFromKey(p.key)
    const title = sameTitle(p.title)
    const status = ids.has(id) || titles.has(title) ? 'duplicate' : 'new'
    ids.add(id)
    titles.add(title)
    return {
      status,
      item: {
        id,
        key: p.key,
        year: p.year,
        title: p.title,
        authors: p.authors.map(author),
        venue: p.venue,
        type: p.type,
        topic: '',
        doi: p.doi ?? '',
        url: p.url ?? '',
        pdf: p.pdf ?? '',
        code: p.code ?? '',
        bibtex: p.bibtex,
        featured: p.featured,
        visible: true,
      },
    }
  })
  return { entries, error: null }
}
