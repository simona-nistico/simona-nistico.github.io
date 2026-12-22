import { TestBed } from '@angular/core/testing'
import seed from '../../../data/seed.json'
import { provideContent } from '../../core/testing'
import { Teaching } from './teaching'

async function page(change: object = {}): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: provideContent({ ...seed, ...change }) })
  const f = TestBed.createComponent(Teaching)
  await f.whenStable()
  return f.nativeElement
}

describe('teaching', () => {
  it('starts from the course held as teacher', async () => {
    const el = await page()
    const rows = el.querySelectorAll('.course')
    expect(rows).toHaveLength(5)
    expect(rows[0].querySelector('h3')?.textContent).toContain('Elements of Computational Mathematics')
    expect(rows[0].querySelector('.role')?.textContent?.trim()).toBe('Teacher')
    expect(rows[1].querySelector('.role')?.textContent?.trim()).toBe('Teaching assistant')
  })
  it('sums up the supervised theses', async () => {
    const el = await page()
    expect([...el.querySelectorAll('.metrics strong')].map(s => s.textContent)).toEqual(['10+', '8'])
    expect(el.querySelector('.sticky')?.textContent).toContain('Jamsher Bhanbhro')
  })
  it('hides supervision when there is nothing to say', async () => {
    const el = await page({ supervision: { bachelor: '', master: '', phd: [] } })
    expect(el.textContent).not.toContain('Thesis supervision')
    expect(el.textContent).not.toContain('PhD co-supervision')
  })
  it('lists the available thesis topics', async () => {
    const topic = { id: 'a', title: 'First topic', description: 'What it is about.', level: 'Master', visible: true, order: 2 }
    const el = await page({ theses: [topic, { ...topic, id: 'b', title: 'Second topic', description: '', level: '', order: 1 }] })
    const box = el.querySelector('[aria-labelledby="topics-title"]')
    expect(box?.querySelector('h2')?.textContent).toBe('Available thesis topics')
    expect([...box?.querySelectorAll('h3') ?? []].map(h => h.textContent?.trim())).toEqual(['Second topic', 'First topic'])
    expect([...box?.querySelectorAll('.role') ?? []].map(r => r.textContent?.trim())).toEqual(['Bachelor\'s or master\'s', 'Master\'s'])
    expect(box?.textContent).toContain('What it is about.')
    expect(el.textContent).toContain('Interested in a thesis on these topics? Write to me.')
  })
  it('has no box while there are no thesis topics', async () => {
    const el = await page({ theses: [] })
    expect(el.textContent).not.toContain('Available thesis topics')
    expect(el.textContent).toContain('Interested in a thesis? Write to me.')
  })
  const theses = [{ id: 'a', title: 'A topic', visible: true, order: 1 }]
  it('goes from PhD students to theses, courses and available topics', async () => {
    const el = await page({ theses })
    expect([...el.querySelectorAll('.section h2')].map(h => h.textContent)).toEqual(
      ['PhD co-supervision', 'Thesis supervision', 'Courses', 'Available thesis topics'],
    )
  })
  it('points from the supervised theses to the available topics', async () => {
    const el = await page({ theses })
    const section = el.querySelector('[aria-labelledby="theses-title"]')
    expect(section?.textContent).toContain('Interested in being supervised? Take a look at the available topics.')
    const href = section?.querySelector('a')?.getAttribute('href') ?? ''
    expect(el.querySelector(href.slice(href.indexOf('#')))?.textContent).toBe('Available thesis topics')
  })
  it('does not point to topics that are not there', async () => {
    const el = await page({ theses: [] })
    expect(el.textContent).not.toContain('Interested in being supervised?')
  })
})
