import { describe, expect, it } from 'vitest'
import { buildSeed } from '../scripts/seed'
import { previewImport } from '../src/lib/bibtex-import'

const DBLP = `@article{DBLP:journals/ml/AngiulliFFN25,
  author       = {Fabrizio Angiulli and
                  Francesco De Luca 0002 and
                  Simona Nistic{\\\`{o}}},
  title        = {A brand new {LLM} paper},
  journal      = {Mach. Learn.},
  volume       = {114},
  number       = {12},
  year         = {2025},
  url          = {https://doi.org/10.1007/x},
  doi          = {10.1007/X},
  biburl       = {https://dblp.org/rec/journals/ml/AngiulliFFN25.bib}
}`
const { publications } = buildSeed()

describe('previewImport', () => {
  it('reads an entry copied from DBLP', () => {
    const { entries, error } = previewImport(DBLP, publications)
    expect(error).toBeNull()
    expect(entries).toHaveLength(1)
    expect(entries[0].status).toBe('new')
    expect(entries[0].item).toMatchObject({
      id: 'DBLP:journals_ml_AngiulliFFN25',
      key: 'DBLP:journals/ml/AngiulliFFN25',
      title: 'A brand new LLM paper',
      authors: ['F. Angiulli', 'F. De Luca', 'S. Nisticò'],
      venue: 'Mach. Learn., 114(12)',
      year: 2025,
      type: 'Journal',
      topic: '',
      doi: '10.1007/X',
      pdf: '',
      code: '',
      featured: false,
      visible: true,
    })
    expect(entries[0].item.bibtex).toContain('DBLP:journals/ml/AngiulliFFN25')
  })
  it.each([
    ['Rossi, Ada', 'A. Rossi'],
    ['Ada Maria Rossi', 'A. M. Rossi'],
    ['De Luca, Francesco', 'F. De Luca'],
    ['Laurens van der Maaten', 'L. van der Maaten'],
    ['F. Angiulli', 'F. Angiulli'],
    ['Li', 'Li'],
  ])('writes the author %s as %s', (name, short) => {
    expect(previewImport(`@misc{a, title = {T}, author = {${name}}, year = 2024}`, []).entries[0].item.authors).toEqual([short])
  })
  it('removes the LaTeX escapes of DBLP from links and text', () => {
    const [{ item }] = previewImport(String.raw`@inproceedings{DBLP:conf/miccai/R15,
      title = {R\&D at 100\% with x\_y}, booktitle = {A \& B}, year = {2015},
      url = {https://doi.org/10.1007/978-3-319-24574-4\_28}, doi = {10.1007/978-3-319-24574-4\_28}, pdf = {https://example.org/a\_b.pdf}, code = {https://example.org/c\#d}
    }`.replaceAll('\\\\', '\\'), []).entries
    expect(item).toMatchObject({
      title: 'R&D at 100% with x_y',
      venue: 'A & B',
      doi: '10.1007/978-3-319-24574-4_28',
      url: 'https://doi.org/10.1007/978-3-319-24574-4_28',
      pdf: 'https://example.org/a_b.pdf',
      code: 'https://example.org/c#d',
    })
  })
  it('leaves no undefined value, which the database refuses', () => {
    const [{ item }] = previewImport('@misc{a, title = {T}, year = 2024}', []).entries
    expect(Object.values(item)).not.toContain(undefined)
  })
  it('spots a key that is already on the site', () => {
    const { key } = publications[0]
    expect(previewImport(`@article{${key}, title = {Other}, year = 2020}`, publications).entries[0].status).toBe('duplicate')
  })
  it('spots an entry pasted twice', () => {
    expect(previewImport(`${DBLP}\n${DBLP}`, publications).entries.map(e => e.status)).toEqual(['new', 'duplicate'])
  })
  it('spots the same title under another key', () => {
    const title = `${publications[0].title.toUpperCase().replaceAll(':', ' -')}.`
    expect(previewImport(`@article{other, title = {${title}}, year = 2020}`, publications).entries[0].status).toBe('duplicate')
  })
  it('spots two keys that would become the same document', () => {
    const existing = [{ ...publications[0], id: 'a_b', key: 'a/b' }]
    expect(previewImport('@article{a_b, title = {Unrelated}, year = 2020}', existing).entries[0].status).toBe('duplicate')
  })
  it('asks for some text', () => {
    expect(previewImport('  \n', [])).toEqual({ entries: [], error: 'Paste at least one BibTeX entry.' })
  })
  it.each(['hello', '@article{x, title = {T}', '@article{x, title = {T}}', '@phdthesis{x, title = {T}, year = 2020}', '@string{a = "b"} @article{x, title = {T}, year = 2020}'])('explains what is wrong with %s', (text) => {
    const { entries, error } = previewImport(text, [])
    expect(entries).toEqual([])
    expect(error).toMatch(/\w+ \w+/)
    expect(error).not.toContain('publications.bib')
  })
})
