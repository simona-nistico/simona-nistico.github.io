import { describe, expect, it } from 'vitest'
import { docIdFromKey, normalizeContent, publicContent } from '../src/lib/content'

describe('docIdFromKey', () => {
  it('replaces the slashes of DBLP keys, which Firestore ids cannot hold', () => {
    expect(docIdFromKey('DBLP:journals/ml/AngiulliFFN25')).toBe('DBLP:journals_ml_AngiulliFFN25')
  })
  it('avoids the other ids Firestore refuses', () => {
    expect(docIdFromKey('..')).toBe('key_..')
    expect(docIdFromKey('__x__')).toBe('key___x__')
    expect(docIdFromKey('')).toBe('key_')
  })
})

describe('normalizeContent', () => {
  it('gives empty collections and a default theme for empty input', () => {
    const c = normalizeContent({})
    expect(c.publications).toEqual([])
    expect(c.profile.collab).toEqual({ title: '', text: '' })
    expect(c.metrics).toEqual({ citations: null, hIndex: null, source: '', updatedAt: '' })
    expect(c.theme.palette).toBe('quaderno')
    expect(normalizeContent(null)).toEqual(c)
  })
  it('keeps an entry whose field has the wrong type, dropping only that field', () => {
    const [p] = normalizeContent({ publications: [{ id: 'x', title: 'T', year: '2025', authors: 'oops', doi: 5 }] }).publications
    expect(p).toMatchObject({ id: 'x', title: 'T', year: 2025, authors: [], doi: '', visible: true, featured: false })
  })
  it('drops non-text items from lists', () => {
    expect(normalizeContent({ profile: { highlights: ['a', 3, null] } }).profile.highlights).toEqual(['a'])
    expect(normalizeContent({ committees: [{ id: 'c', venue: 'V', years: [2024, 'x', '2025'] }] }).committees[0].years).toEqual([2024, 2025])
  })
  it('refuses colours that are not hex and unknown palettes', () => {
    const { theme } = normalizeContent({ theme: { palette: 'nope', tokens: { pen: 'red;}' } } })
    expect(theme.palette).toBe('quaderno')
    expect(theme.tokens.pen).toBe('#4B2FC0')
  })
  it('sorts ordered collections by order', () => {
    expect(normalizeContent({ topics: [{ id: 'b', order: 2 }, { id: 'a', order: 1 }] }).topics.map(t => t.id)).toEqual(['a', 'b'])
  })
})

describe('publicContent', () => {
  it('removes hidden publications and news', () => {
    const c = normalizeContent({
      publications: [{ id: 'a' }, { id: 'b', visible: false }],
      news: [{ id: 'n', visible: false }, { id: 'm', visible: true }],
    })
    expect(publicContent(c).publications.map(p => p.id)).toEqual(['a'])
    expect(publicContent(c).news.map(n => n.id)).toEqual(['m'])
  })
  it('removes hidden thesis topics', () => {
    const c = normalizeContent({ theses: [{ id: 'a', level: 'Master' }, { id: 'b', level: 'PhD', visible: false }] })
    expect(c.theses.map(t => t.level)).toEqual(['Master', ''])
    expect(publicContent(c).theses.map(t => t.id)).toEqual(['a'])
  })
})
