import bibtexParse from '@orcid/bibtex-parse-js';

export type PublicationType = 'Journal' | 'Conference' | 'Book Chapter' | 'Preprint';

export type Publication = {
  key: string;
  title: string;
  authors: string[];
  venue: string;
  year: number;
  type: PublicationType;
  doi?: string;
  pdf?: string;
  code?: string;
  slides?: string;
  featured: boolean;
  bibtex: string;
};

const CUSTOM_FIELDS = new Set(['pdf', 'code', 'slides', 'featured']);

const TYPE_MAP: Record<string, PublicationType> = {
  article: 'Journal',
  inproceedings: 'Conference',
  conference: 'Conference',
  incollection: 'Book Chapter',
  inbook: 'Book Chapter',
  misc: 'Preprint',
  unpublished: 'Preprint',
};

const COMBINING: Record<string, string> = {
  '`': '̀',
  "'": '́',
  '^': '̂',
  '~': '̃',
  '"': '̈',
};

/** Turns LaTeX accents and grouping braces into plain Unicode text. */
export function latexToUnicode(s: string): string {
  return s
    .replace(/\{?\\c\s*\{?([cC])\}?\}?/g, (_, c: string) => (c === 'c' ? 'ç' : 'Ç'))
    .replace(/\{?\\([`'^~"])\s*\{?([A-Za-z])\}?\}?/g, (_, acc: string, ch: string) => ch + COMBINING[acc])
    .replace(/[{}]/g, '')
    .replace(/--/g, '–')
    .replace(/\s+/g, ' ')
    .trim()
    .normalize('NFC');
}

function formatName(raw: string): string {
  const name = latexToUnicode(raw);
  const comma = name.indexOf(',');
  if (comma === -1) return name;
  return `${name.slice(comma + 1).trim()} ${name.slice(0, comma).trim()}`.trim();
}

function cleanBibtex(entryType: string, key: string, tags: Record<string, string>): string {
  const lines = Object.entries(tags)
    .filter(([k]) => !CUSTOM_FIELDS.has(k))
    .map(([k, v]) => `  ${k} = {${v}}`);
  return `@${entryType}{${key},\n${lines.join(',\n')}\n}`;
}

export function parsePublications(bib: string): Publication[] {
  const withoutComments = bib.replace(/^[ \t]*%.*$/gm, '');
  const entries = bibtexParse.toJSON(withoutComments);
  const pubs = entries.map((entry): Publication => {
    const key = entry.citationKey;
    const entryType = entry.entryType.toLowerCase();
    const tags: Record<string, string> = {};
    for (const [k, v] of Object.entries(entry.entryTags)) tags[k.toLowerCase()] = String(v).trim();

    const type = TYPE_MAP[entryType];
    if (!type) throw new Error(`BibTeX entry "${key}": unsupported type @${entryType}`);
    if (!tags.title) throw new Error(`BibTeX entry "${key}": missing title`);
    const year = Number.parseInt(tags.year ?? '', 10);
    if (!Number.isFinite(year)) throw new Error(`BibTeX entry "${key}": missing or invalid year`);

    const venueName = tags.journal ?? tags.booktitle ?? tags.howpublished ?? tags.publisher ?? '';
    const volume = tags.volume ? `${tags.volume}${tags.number ? `(${tags.number})` : ''}` : '';
    const venue = [venueName, volume, tags.pages ?? ''].filter(Boolean).join(', ');
    return {
      key,
      title: latexToUnicode(tags.title),
      authors: (tags.author ?? '').split(/\s+and\s+/).filter(Boolean).map(formatName),
      venue: latexToUnicode(venue),
      year,
      type,
      doi: tags.doi || undefined,
      pdf: tags.pdf || undefined,
      code: tags.code || undefined,
      slides: tags.slides || undefined,
      featured: tags.featured?.toLowerCase() === 'true',
      bibtex: cleanBibtex(entryType, key, tags),
    };
  });
  return pubs.sort((a, b) => b.year - a.year);
}
