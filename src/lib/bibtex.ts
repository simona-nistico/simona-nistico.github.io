import bibtexParse from '@orcid/bibtex-parse-js'

export type PublicationType = 'Journal' | 'Conference' | 'Book Chapter' | 'Preprint'

export interface Publication {
  key: string
  title: string
  authors: string[]
  venue: string
  year: number
  type: PublicationType
  doi?: string
  url?: string
  pdf?: string
  code?: string
  slides?: string
  featured: boolean
  bibtex: string
}

const CUSTOM_FIELDS = new Set(['pdf', 'code', 'slides', 'featured'])

const TYPE_MAP: Record<string, PublicationType> = {
  article: 'Journal',
  inproceedings: 'Conference',
  conference: 'Conference',
  incollection: 'Book Chapter',
  inbook: 'Book Chapter',
  misc: 'Preprint',
  unpublished: 'Preprint',
}

const COMBINING: Record<string, string> = {
  '`': '\u0300',
  '\'': '\u0301',
  '^': '\u0302',
  '~': '\u0303',
  '"': '\u0308',
  '=': '\u0304',
  '.': '\u0307',
  'u': '\u0306',
  'v': '\u030C',
  'H': '\u030B',
  'c': '\u0327',
}

const SPECIAL: Record<string, string> = {
  ss: 'ß',
  aa: 'å',
  AA: 'Å',
  ae: 'æ',
  AE: 'Æ',
  oe: 'œ',
  OE: 'Œ',
  o: 'ø',
  O: 'Ø',
  l: 'ł',
  L: 'Ł',
  i: 'ı',
  j: 'ȷ',
}

const base = (ch: string) => (ch === '\\i' ? 'i' : ch === '\\j' ? 'j' : ch)

/** Turns LaTeX accents, special letters and grouping braces into plain Unicode text. */
export function latexToUnicode(s: string): string {
  return s
    .replace(/\{?\\([`'^~"=.])\s*\{?(\\[ij]|[A-Za-z])\}{0,2}/g, (_, acc: string, ch: string) => base(ch) + COMBINING[acc])
    .replace(/\{?\\([uvHc])(?:\s+|\s*\{)(\\[ij]|[A-Za-z])\}{0,2}/g, (_, acc: string, ch: string) => base(ch) + COMBINING[acc])
    .replace(/\\(ss|aa|AA|ae|AE|oe|OE|[oOlLij])(?![A-Za-z])/g, (_, name: string) => SPECIAL[name])
    .replace(/\\([&%$#_])/g, '$1')
    .replace(/[{}]/g, '')
    .replace(/---/g, '—')
    .replace(/--/g, '–')
    .replace(/\s+/g, ' ')
    .trim()
    .normalize('NFC')
}

/** Removes @comment{...} and @preamble{...} blocks, which may contain unbalanced text. */
function stripNonEntries(bib: string): string {
  let out = ''
  let i = 0
  const re = /@(?:comment|preamble)\s*[{(]/gi
  for (let m = re.exec(bib); m; m = re.exec(bib)) {
    out += bib.slice(i, m.index)
    let depth = 1
    let j = re.lastIndex
    for (; j < bib.length && depth > 0; j++) {
      if (bib[j] === '{' || bib[j] === '(') { depth++ }
      else if (bib[j] === '}' || bib[j] === ')') { depth-- }
    }
    i = j
    re.lastIndex = j
  }
  return out + bib.slice(i)
}

/** Addresses keep everything but the LaTeX escapes: DBLP writes "10.1007/978-3-319-24574-4\_28". */
const plainLink = (s: string | undefined): string | undefined => s?.replace(/\\([&%$#_])/g, '$1') || undefined

function formatName(raw: string): string {
  const name = latexToUnicode(raw)
  const comma = name.indexOf(',')
  if (comma === -1) { return name }
  return `${name.slice(comma + 1).trim()} ${name.slice(0, comma).trim()}`.trim()
}

function cleanBibtex(entryType: string, key: string, tags: Record<string, string>): string {
  const lines = Object.entries(tags)
    .filter(([k]) => !CUSTOM_FIELDS.has(k))
    .map(([k, v]) => `  ${k} = {${v}}`)
  return `@${entryType}{${key},\n${lines.join(',\n')}\n}`
}

export function parsePublications(bib: string): Publication[] {
  const cleaned = stripNonEntries(bib.replace(/^[ \t]*%.*$/gm, ''))
  if (/@string\s*[{(]/i.test(cleaned)) {
    throw new Error('publications.bib could not be parsed: @string macros are not supported, write the full text in each entry')
  }
  let entries: ReturnType<typeof bibtexParse.toJSON>
  try {
    entries = bibtexParse.toJSON(cleaned)
  }
  catch (err) {
    throw new Error(`publications.bib could not be parsed (check for a missing brace or comma): ${(err as Error).message}`)
  }
  const pubs = entries.map((entry): Publication => {
    const key = entry.citationKey
    const entryType = entry.entryType.toLowerCase()
    const tags: Record<string, string> = {}
    for (const [k, v] of Object.entries(entry.entryTags)) { tags[k.toLowerCase()] = String(v).trim() }

    const type = TYPE_MAP[entryType]
    if (!type) { throw new Error(`BibTeX entry "${key}": unsupported type @${entryType}`) }
    if (!tags.title) { throw new Error(`BibTeX entry "${key}": missing title`) }
    const year = Number.parseInt(tags.year ?? '', 10)
    if (!Number.isFinite(year)) { throw new TypeError(`BibTeX entry "${key}": missing or invalid year`) }

    const venueName = tags.journal ?? tags.booktitle ?? tags.howpublished ?? tags.publisher ?? ''
    const volume = tags.volume ? `${tags.volume}${tags.number ? `(${tags.number})` : ''}` : ''
    const venue = [venueName, volume, tags.pages ?? ''].filter(Boolean).join(', ')
    return {
      key,
      title: latexToUnicode(tags.title),
      authors: (tags.author ?? '').split(/\s+and\s+/).filter(Boolean).map(formatName),
      venue: latexToUnicode(venue),
      year,
      type,
      doi: plainLink(tags.doi),
      url: plainLink(tags.url),
      pdf: plainLink(tags.pdf),
      code: plainLink(tags.code),
      slides: tags.slides || undefined,
      featured: tags.featured?.toLowerCase() === 'true',
      bibtex: cleanBibtex(entryType, key, tags),
    }
  })
  return pubs.sort((a, b) => b.year - a.year)
}
