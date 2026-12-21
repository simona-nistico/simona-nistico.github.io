import { describe, expect, it } from 'vitest'
import { latexToUnicode, parsePublications } from '../src/lib/bibtex'

const article = `@article{a2024,
  author = {Angiulli, Fabrizio and Nistic{\\\`o}, Simona},
  title = {Explaining Outliers},
  journal = {Machine Learning},
  year = {2024},
  doi = {10.1007/x},
  code = {https://github.com/x/y},
  pdf = {/papers/a2024.pdf},
  featured = {true}
}`
const conf = `@inproceedings{c2025,
  author = {Nistic{\\'o}, S.},
  title = {Towards {Reliable} Learning},
  booktitle = {Proc. ADBIS},
  year = {2025}
}`

describe('parsePublications', () => {
  it('maps @article to Journal and splits authors on "and"', () => {
    const [p] = parsePublications(article)
    expect(p.type).toBe('Journal')
    expect(p.authors).toHaveLength(2)
    expect(p.authors[0]).toBe('Fabrizio Angiulli')
    expect(p.venue).toBe('Machine Learning')
  })

  it('decodes LaTeX accents in author names', () => {
    expect(parsePublications(article)[0].authors).toContain('Simona Nisticò')
    expect(parsePublications(conf)[0].authors).toEqual(['S. Nisticó'])
  })

  it('maps @inproceedings to Conference and strips braces from the title', () => {
    const [p] = parsePublications(conf)
    expect(p.type).toBe('Conference')
    expect(p.title).toBe('Towards Reliable Learning')
    expect(p.venue).toBe('Proc. ADBIS')
  })

  it('maps @incollection to Book Chapter and @misc to Preprint', () => {
    const bib = `@incollection{b1, author={X, Y}, title={T}, booktitle={B}, year={2025}}
@misc{m1, author={X, Y}, title={T}, howpublished={arXiv}, year={2023}}`
    const types = parsePublications(bib).map(p => p.type)
    expect(types).toEqual(['Book Chapter', 'Preprint'])
  })

  it('reads the url field', () => {
    expect(parsePublications('@article{a, title={T}, year={2025}, url={https://x.it/a}}')[0].url).toBe('https://x.it/a')
  })

  it('leaves optional links undefined when missing', () => {
    const [p] = parsePublications(conf)
    expect(p.doi).toBeUndefined()
    expect(p.pdf).toBeUndefined()
    expect(p.code).toBeUndefined()
    expect(p.slides).toBeUndefined()
  })

  it('reads custom fields and featured flag', () => {
    const [p] = parsePublications(article)
    expect(p.doi).toBe('10.1007/x')
    expect(p.code).toBe('https://github.com/x/y')
    expect(p.pdf).toBe('/papers/a2024.pdf')
    expect(p.featured).toBe(true)
    expect(parsePublications(conf)[0].featured).toBe(false)
  })

  it('throws with the entry key when title or year is missing', () => {
    expect(() => parsePublications('@article{notitle, author={X, Y}, journal={J}, year={2020}}')).toThrow(/notitle/)
    expect(() => parsePublications('@article{noyear, author={X, Y}, title={T}, journal={J}}')).toThrow(/noyear/)
  })

  it('appends volume, issue and pages to the venue', () => {
    const [p] = parsePublications('@article{v1, author={X, Y}, title={T}, journal={Machine Learning}, volume={113}, number={10}, pages={7565--7589}, year={2024}}')
    expect(p.venue).toBe('Machine Learning, 113(10), 7565–7589')
  })

  it('ignores % comment lines, even when they mention @types', () => {
    expect(parsePublications(`% @article -> Journal\n${conf}`)).toHaveLength(1)
  })

  it('sorts by year, newest first', () => {
    expect(parsePublications(`${article}\n${conf}`).map(p => p.year)).toEqual([2025, 2024])
  })

  it('exports clean BibTeX without custom fields', () => {
    const { bibtex } = parsePublications(article)[0]
    expect(bibtex).toMatch(/^@article\{a2024,/)
    expect(bibtex).toContain('doi = {10.1007/x}')
    expect(bibtex).not.toMatch(/pdf =|code =|featured =|slides =/)
  })
})

describe('publications.bib', () => {
  it('parses all 20 entries with unique keys and no Workshop type', async () => {
    const fs = await import('node:fs')
    const pubs = parsePublications(fs.readFileSync('src/data/publications.bib', 'utf8'))
    expect(pubs).toHaveLength(20)
    expect(new Set(pubs.map(p => p.key)).size).toBe(20)
    expect(pubs.every(p => p.authors.some(a => a.includes('Nisticò')))).toBe(true)
    expect(pubs.filter(p => p.featured).length).toBeGreaterThanOrEqual(3)
  })
})

describe('latexToUnicode (review finding I2)', () => {
  it.each([
    ['Mart{\\\'{\\i}}n', 'Martín'],
    ['\\v{C}apek', 'Čapek'],
    ['{\\o}ystein', 'øystein'],
    ['Stra{\\ss}e', 'Straße'],
    ['Erd\\H{o}s', 'Erdős'],
    ['\\.Zak', 'Żak'],
    ['{\\L}ukasz', 'Łukasz'],
    ['Machine Learning \\& Knowledge Extraction', 'Machine Learning & Knowledge Extraction'],
    ['a---b', 'a—b'],
    ['1--2', '1–2'],
  ])('%s → %s', (input, expected) => {
    expect(latexToUnicode(input)).toBe(expected)
  })
})

describe('parsePublications robustness (review finding I3)', () => {
  it('ignores @comment and @preamble blocks', () => {
    const bib = `@comment{jabref-meta: databaseType:bibtex;}\n@preamble{"x"}\n${conf}`
    expect(parsePublications(bib)).toHaveLength(1)
  })

  it('explains unparseable files instead of a cryptic error', () => {
    expect(() => parsePublications('@article{broken, title={T, year={2020}}')).toThrow(/publications\.bib could not be parsed/)
    expect(() => parsePublications(`@string{ml = "Machine Learning"}\n${conf}`)).toThrow(/@string/)
  })
})
