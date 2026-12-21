import { TestBed } from '@angular/core/testing'
import seed from '../../../data/seed.json'
import { provideContent } from '../../core/testing'
import { Home } from './home'

async function home(change: object = {}): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: provideContent({ ...seed, ...change }) })
  const f = TestBed.createComponent(Home)
  await f.whenStable()
  return f.nativeElement
}
const text = (e: Element | null) => e?.textContent?.replace(/\s+/g, ' ').trim()

describe('home', () => {
  it('opens with one title and the portrait, shown once', async () => {
    const el = await home()
    expect([...el.querySelectorAll('h1')].map(text)).toEqual(['I make machine learning explain itself.'])
    expect(el.querySelectorAll('img[src*="profile"]')).toHaveLength(1)
    expect([...el.querySelectorAll('.lead .hl')].map(text)).toEqual(['explainable AI', 'anomalous', 'federated learning'])
    expect(text(el.querySelector('.lead'))).toBe(seed.profile.intro)
  })
  it('follows the order of the approved design', async () => {
    const el = await home()
    expect([...el.querySelectorAll('h1, h2')].map(text)).toEqual([
      'I make machine learning explain itself.',
      'Open to collaborations',
      'Work',
      'Selected publications',
      'News',
    ])
    expect(['contact', 'work', 'news'].every(id => el.querySelector(`#${id}`))).toBe(true)
  })
  it('lists the profiles that have an address', async () => {
    const nav = (await home()).querySelector('nav[aria-label="Professional profiles"]')!
    expect([...nav.querySelectorAll('a')].map(text)).toEqual(['Google Scholar', 'DBLP', 'Scopus', 'ORCID', 'LinkedIn'])
  })
  it('puts the main research line first and the others in small cards, sketch before title', async () => {
    const work = (await home()).querySelector('#work')!
    expect(text(work.querySelector('.main'))).toContain('Since 2021')
    const small = [...work.querySelectorAll('.small')]
    expect(small.map(c => text(c.querySelector('h3')))).toEqual(['Explaining anomalies', 'Reliable federated learning', 'Applied deep learning'])
    for (const c of small) {
      expect(c.querySelector('svg')!.compareDocumentPosition(c.querySelector('h3')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    }
  })
  it('shows only the selected publications and leads to the others', async () => {
    const el = await home()
    expect(el.querySelectorAll('[data-pub]')).toHaveLength(3)
    expect(text(el.querySelector('a[href^="/publications"]'))).toBe('All 20 publications')
  })
  it('leaves out the sections that have nothing to show', async () => {
    const el = await home({ news: [], publications: [], research: [] })
    expect([...el.querySelectorAll('h2')].map(text)).toEqual(['Open to collaborations'])
  })
  it('describes the person to search engines', async () => {
    await home()
    const data = JSON.parse(document.head.querySelector('script[type="application/ld+json"]')!.textContent!)
    expect(data).toMatchObject({ '@type': 'Person', 'name': 'Simona Nisticò' })
    expect(data.sameAs).toHaveLength(5)
  })
})
