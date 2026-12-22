import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildSeed, newsFromMdx } from '../scripts/seed'
import { normalizeContent } from '../src/lib/content'
import { splitResearch, topicTabs } from '../src/lib/view'

const s = buildSeed()

describe('buildSeed', () => {
  it('carries over every publication with its topic', () => {
    expect(s.publications).toHaveLength(20)
    expect(topicTabs(s.publications, s.topics).map(t => t.count)).toEqual([20, 6, 6, 3, 5])
    expect(s.publications.filter(p => p.featured)).toHaveLength(3)
    expect(new Set(s.publications.map(p => p.id)).size).toBe(20)
    expect(s.publications.every(p => p.bibtex.startsWith('@'))).toBe(true)
  })
  it('carries over news, workshops, courses and supervision', () => {
    expect(s.news).toHaveLength(5)
    expect(s.workshops.map(w => w.title)).toEqual(['Green-Aware 2025', 'CAIMA 2025', 'FAIR Spoke 9 workshop'])
    expect(s.courses).toHaveLength(5)
    expect(s.supervision).toMatchObject({ bachelor: '10+', master: '8' })
    expect(s.supervision.phd[0].name).toBe('Jamsher Bhanbhro')
  })
  it('has four research lines, each with its sketch', () => {
    expect(splitResearch(s.research).main?.title).toBe('Explaining model decisions')
    expect(s.research.map(r => r.illustration)).toEqual(['explain-models', 'anomalies', 'federated', 'audio'])
  })
  it('leaves unknown data empty instead of inventing it', () => {
    expect(s.metrics).toMatchObject({ citations: null, hIndex: null })
    expect([s.committees, s.reviewing, s.theses]).toEqual([[], [], []])
    expect(s.profile.links.researchgate).toBe('')
    expect(s.workshops[2].role).toBe('')
    expect(JSON.stringify({ ...s, publications: [] })).not.toMatch(/\[(?:N|H|Your|Conference|Journal)/)
  })
  it('highlights keywords that are in the introduction', () => {
    for (const h of s.profile.highlights) { expect(s.profile.intro).toContain(h) }
  })
  it('is what seed.json holds, and survives normalisation unchanged', () => {
    const file = JSON.parse(readFileSync('src/data/seed.json', 'utf8'))
    expect(file).toEqual(s)
    expect(normalizeContent(file)).toEqual(s)
  })
})

describe('newsFromMdx', () => {
  it('keeps the text and turns the first link into the note link', () => {
    expect(newsFromMdx('---\ndate: 2025-09-23\n---\n\nCo-organised [CAIMA 2025](https://x.it/), at ADBIS.'))
      .toEqual({ date: '2025-09-23', text: 'Co-organised CAIMA 2025, at ADBIS.', url: 'https://x.it/' })
  })
})
