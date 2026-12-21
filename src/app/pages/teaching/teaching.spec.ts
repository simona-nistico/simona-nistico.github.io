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
  it('starts from the course held as instructor', async () => {
    const el = await page()
    const rows = el.querySelectorAll('.course')
    expect(rows).toHaveLength(5)
    expect(rows[0].querySelector('h3')?.textContent).toContain('Elements of Computational Mathematics')
    expect(rows[0].querySelector('.role')?.textContent?.trim()).toBe('Instructor')
    expect(rows[1].querySelector('.role')?.textContent?.trim()).toBe('Teaching assistant')
  })
  it('sums up the supervised theses', async () => {
    const el = await page()
    expect([...el.querySelectorAll('.metrics strong')].map(s => s.textContent)).toEqual(['10+', '8'])
    expect(el.querySelector('.sticky')?.textContent).toContain('Jamsher Bhanbhro')
    expect(el.textContent).toContain('Interested in a thesis on these topics? Write to me.')
  })
  it('hides supervision when there is nothing to say', async () => {
    const el = await page({ supervision: { bachelor: '', master: '', phd: [] } })
    expect(el.textContent).not.toContain('Thesis supervision')
  })
})
