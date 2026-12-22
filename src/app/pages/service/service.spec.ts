import { TestBed } from '@angular/core/testing'
import seed from '../../../data/seed.json'
import { provideContent } from '../../core/testing'
import { Service } from './service'

async function page(change: object = {}): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: provideContent({ ...seed, ...change }) })
  const f = TestBed.createComponent(Service)
  await f.whenStable()
  return f.nativeElement
}
const texts = (el: HTMLElement, sel: string) => [...el.querySelectorAll(sel)].map(e => e.textContent?.replace(/\s+/g, ' ').trim())

describe('service', () => {
  it('shows the workshops and hides the sections still empty', async () => {
    const el = await page()
    expect(texts(el, 'h3')).toEqual(['Green-Aware 2025', 'CAIMA 2025', 'FAIR Spoke 9 workshop'])
    expect(texts(el, 'h2')).toEqual(['Workshop organisation', 'Open to collaborations'])
    expect(texts(el, '.about')).toEqual([
      '2nd Workshop on Green-Aware Artificial Intelligence, co-located with ECAI 2025. Co-organiser.',
      '1st Workshop on Cooperative AI Models and Applications, co-located with ADBIS 2025. Co-organiser.',
      '2nd FAIR Spoke Workshop on Green-Aware AI, Rende, 24–25 March 2025.',
    ])
    expect(el.querySelector('nav[aria-label="Professional profiles"]')).toBeNull()
  })
  it('lists committees with their years and journals with their publisher', async () => {
    const el = await page({
      committees: [{ id: 'c', venue: 'ECAI', years: [2025, 2024] }],
      reviewing: [{ id: 'a', journal: 'Journal A', publisher: 'Springer' }, { id: 'b', journal: 'Journal B', publisher: '' }],
    })
    expect(texts(el, 'h2')).toEqual(['Workshop organisation', 'Programme committees', 'Reviewing for journals', 'Open to collaborations'])
    expect(texts(el, '.committee')).toEqual(['ECAI 2024, 2025'])
    expect(texts(el, '.sticky')).toEqual(['Journal A, Springer', 'Journal B'])
  })
})
