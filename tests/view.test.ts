import type { SiteContent } from '../src/lib/content'
import { describe, expect, it } from 'vitest'
import { normalizeContent } from '../src/lib/content'
import * as v from '../src/lib/view'

const c = (raw: unknown): SiteContent => normalizeContent(raw)

describe('author names', () => {
  it('abbreviates the given names', () => {
    expect(v.abbreviate('Simona Nisticò')).toBe('S. Nisticò')
    expect(v.abbreviate('Nisticò')).toBe('Nisticò')
  })
  it('recognises the owner with or without accents', () => {
    expect(v.isOwner('S. Nistico', 'Simona Nisticò')).toBe(true)
    expect(v.isOwner('S. Nisticò', 'Simona Nisticò')).toBe(true)
    expect(v.isOwner('Simona Nisticò', 'Simona Nisticò')).toBe(true)
    expect(v.isOwner('F. Nisticò', 'Simona Nisticò')).toBe(false)
    expect(v.isOwner('', '')).toBe(false)
  })
})

describe('highlightSegments', () => {
  it('splits the text around the keyword', () => {
    expect(v.highlightSegments('I work on explainable AI today', ['explainable AI'])).toEqual([
      { text: 'I work on ', hl: false },
      { text: 'explainable AI', hl: true },
      { text: ' today', hl: false },
    ])
  })
  it('marks only the first occurrence', () => {
    expect(v.highlightSegments('AI and AI', ['AI']).filter(s => s.hl)).toHaveLength(1)
  })
  it('treats keywords as plain text and ignores empty ones', () => {
    expect(v.highlightSegments('a (b)', ['(b)', ''])).toEqual([{ text: 'a ', hl: false }, { text: '(b)', hl: true }])
  })
  it('never loses text when keywords overlap', () => {
    const s = v.highlightSegments('federated learning works', ['learning', 'federated learning'])
    expect(s.map(x => x.text).join('')).toBe('federated learning works')
    expect(s.filter(x => x.hl).map(x => x.text)).toEqual(['federated learning'])
  })
})

describe('dates', () => {
  it('shows month and year whatever the time zone', () => {
    expect(v.monthYear('2025-10-25')).toBe('Oct 2025')
    expect(v.monthYear('2025-01-01')).toBe('Jan 2025')
  })
  it('shows nothing for a missing or broken date', () => {
    expect(v.monthYear('')).toBe('')
    expect(v.monthYear('2025-13-01')).toBe('')
  })
})

describe('publications', () => {
  const site = c({
    publications: [
      { id: 'a', year: 2023, topic: 'm' },
      { id: 'b', year: 2025, topic: 'gone' },
      { id: 'c', year: 2025, topic: 'm' },
    ],
    topics: [{ id: 'm', label: 'Models', order: 1 }, { id: 'e', label: 'Empty', order: 2 }],
  })
  it('sorts by year, then selected works, then title, whatever order the database returns', () => {
    const pubs = c({ publications: [
      { id: 'old', year: 2023, title: 'A' },
      { id: 'z', year: 2025, title: 'Zeta' },
      { id: 'b', year: 2025, title: 'beta' },
      { id: 's', year: 2025, title: 'Zulu', featured: true },
    ] }).publications
    expect(v.sortPublications(pubs).map(p => p.id)).toEqual(['s', 'b', 'z', 'old'])
    expect(v.sortPublications([...pubs].reverse()).map(p => p.id)).toEqual(['s', 'b', 'z', 'old'])
  })
  it('counts topics, leaving out the empty ones', () => {
    expect(v.topicTabs(site.publications, site.topics)).toEqual([
      { id: 'all', label: 'All', count: 3 },
      { id: 'm', label: 'Models', count: 2 },
    ])
  })
  it('filters by topic', () => {
    expect(v.filterByTopic(site.publications, 'm').map(p => p.id)).toEqual(['a', 'c'])
    expect(v.filterByTopic(site.publications, 'all')).toHaveLength(3)
  })
  it('builds the links that exist, accepting a DOI with or without its address', () => {
    const [pub] = site.publications
    expect(v.publicationLinks({ ...pub, doi: '10.1/x' })).toEqual([{ label: 'DOI', href: 'https://doi.org/10.1/x' }])
    expect(v.publicationLinks({ ...pub, doi: 'https://doi.org/10.1/x' })[0].href).toBe('https://doi.org/10.1/x')
    expect(v.publicationLinks({ ...pub, url: 'https://u', pdf: 'https://p', code: 'https://c' }).map(l => l.label)).toEqual(['Page', 'PDF', 'Code'])
    expect(v.publicationLinks({ ...pub, doi: '10.1/x', url: 'https://u' }).map(l => l.label)).toEqual(['DOI'])
  })
})

describe('research, news and courses', () => {
  it('uses the featured line as the main one, else the first', () => {
    const r = c({ research: [{ id: 'a', order: 1 }, { id: 'b', order: 2, featured: true }] }).research
    expect(v.splitResearch(r).main?.id).toBe('b')
    expect(v.splitResearch(r).others.map(x => x.id)).toEqual(['a'])
    expect(v.splitResearch(r.map(x => ({ ...x, featured: false }))).main?.id).toBe('a')
    expect(v.splitResearch([])).toEqual({ main: null, others: [] })
  })
  it('shows the six latest visible news', () => {
    const news = c({ news: [1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ id: `${i}`, date: `2025-0${i}-01`, visible: i !== 8 })) }).news
    expect(v.latestNews(news).map(n => n.id)).toEqual(['7', '6', '5', '4', '3', '2'])
  })
  it('lists the courses held as teacher first, then by latest year', () => {
    const courses = c({ courses: [
      { id: 'old', role: 'Teaching Assistant', academicYears: ['2020–21'] },
      { id: 'new', role: 'Teaching Assistant', academicYears: ['2022–23', '2024–25'] },
      { id: 'mine', role: 'Teacher', academicYears: ['2019–20'] },
    ] }).courses
    expect(v.sortCourses(courses).map(x => x.id)).toEqual(['mine', 'new', 'old'])
  })
})

describe('linkLabel', () => {
  it('says where the link goes', () => {
    expect(v.linkLabel('https://www.example.org/a/b')).toBe('example.org')
    expect(v.linkLabel('/teaching/')).toBe('See Teaching')
    expect(v.linkLabel('/')).toBe('See the homepage')
    expect(v.linkLabel('not a url')).toBe('Link')
  })
})
