import { ComponentFixture, TestBed } from '@angular/core/testing'
import seed from '../../../data/seed.json'
import { ContentGateway } from '../../core/content-gateway'
import { ContentStore } from '../../core/content-store'
import { FakeGateway, provideContent } from '../../core/testing'
import { Publications } from './publications'

async function page(change: object = {}): Promise<{ el: HTMLElement, f: ComponentFixture<Publications> }> {
  TestBed.configureTestingModule({ providers: provideContent({ ...seed, ...change }) })
  const f = TestBed.createComponent(Publications)
  await f.whenStable()
  return { el: f.nativeElement, f }
}
const tabs = (el: HTMLElement) => [...el.querySelectorAll<HTMLButtonElement>('[role="group"] button')]

describe('publications', () => {
  it('counts the works of every topic', async () => {
    const { el } = await page()
    expect(tabs(el).map(t => t.textContent?.trim())).toEqual([
      'All (20)',
      'Explaining models (6)',
      'Explaining anomalies (6)',
      'Reliable FL (3)',
      'Applied (5)',
    ])
    expect(el.querySelectorAll('[data-pub]')).toHaveLength(20)
    expect(el.querySelectorAll('h1')).toHaveLength(1)
  })
  it('filters by topic', async () => {
    const { el, f } = await page()
    tabs(el)[3].click()
    await f.whenStable()
    expect(el.querySelectorAll('[data-pub]')).toHaveLength(3)
    expect(tabs(el).map(t => t.getAttribute('aria-pressed'))).toEqual(['false', 'false', 'false', 'true', 'false'])
  })
  it('shows only the metrics that are known, circling the h-index', async () => {
    const { el } = await page()
    expect(el.querySelector('.metrics')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('20 works')
    expect(el.querySelector('.circled')).toBeNull()
    TestBed.resetTestingModule()
    const known = (await page({ metrics: { citations: 0, hIndex: 7, source: 'Google Scholar' } })).el
    expect(known.querySelector('.circled')?.textContent).toBe('7')
    expect(known.querySelector('.metrics')?.textContent).toContain('citations')
    expect(known.textContent).toContain('Google Scholar')
  })
  it('goes back to all works when the chosen topic disappears', async () => {
    const { el, f } = await page()
    tabs(el)[3].click()
    await TestBed.inject(ContentStore).start();
    (TestBed.inject(ContentGateway) as FakeGateway).push({ ...seed, publications: seed.publications.filter(p => p.topic !== 'fl') })
    await f.whenStable()
    expect(el.querySelectorAll('[data-pub]')).toHaveLength(17)
    expect(tabs(el)[0].getAttribute('aria-pressed')).toBe('true')
  })
})
