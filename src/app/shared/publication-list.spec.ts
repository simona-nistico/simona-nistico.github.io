import { TestBed } from '@angular/core/testing'
import { normalizeContent } from '../../lib/content'
import { PublicationList } from './publication-list'

const { publications } = normalizeContent({ publications: [
  { id: 'a', year: 2025, title: 'LLiMe', authors: ['F. Angiulli', 'S. Nisticò', 'L. Palopoli'], venue: 'Machine Learning', doi: '10.1/x', bibtex: '@article{a}' },
  { id: 'b', year: 2024, title: 'Other', authors: ['S. Nisticò'] },
] })

async function list(showBibtex = true): Promise<HTMLElement> {
  const f = TestBed.createComponent(PublicationList)
  f.componentRef.setInput('items', publications)
  f.componentRef.setInput('ownerName', 'Simona Nisticò')
  f.componentRef.setInput('showBibtex', showBibtex)
  await f.whenStable()
  return f.nativeElement
}
function clipboard(writeText: () => Promise<void>): void {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
}
const button = (el: HTMLElement, name: string) => [...el.querySelectorAll('button')].find(b => b.textContent?.trim() === name)
async function settle(): Promise<void> {
  await new Promise(r => setTimeout(r))
  TestBed.tick()
}

describe('publicationList', () => {
  it('shows each work with the owner in bold and its links', async () => {
    const el = await list()
    const [first] = el.querySelectorAll('[data-pub]')
    expect(el.querySelectorAll('[data-pub]')).toHaveLength(2)
    expect(first.querySelector('.authors')?.textContent?.trim()).toBe('F. Angiulli, S. Nisticò, L. Palopoli')
    expect([...first.querySelectorAll('strong')].map(s => s.textContent)).toEqual(['S. Nisticò'])
    expect(first.querySelector('a')?.getAttribute('href')).toBe('https://doi.org/10.1/x')
  })
  it('offers BibTeX only where asked and where there is one', async () => {
    expect((await list()).querySelectorAll('button')).toHaveLength(1)
    expect((await list(false)).querySelectorAll('button')).toHaveLength(0)
  })
  it('opens the entry and copies it', async () => {
    const copied = vi.fn(async () => {})
    clipboard(copied)
    const el = await list()
    const toggle = button(el, 'BibTeX')!
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    toggle.click()
    await settle()
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(el.querySelector('pre')?.textContent).toBe('@article{a}')
    button(el, 'Copy')!.click()
    await settle()
    expect(copied).toHaveBeenCalledWith('@article{a}')
    expect(button(el, 'Copied')).toBeTruthy()
  })
  it('says what to do when copying is not allowed', async () => {
    clipboard(() => Promise.reject(new Error('denied')))
    const el = await list()
    button(el, 'BibTeX')!.click()
    await settle()
    button(el, 'Copy')!.click()
    await settle()
    expect(button(el, 'Select and copy')).toBeTruthy()
  })
})
