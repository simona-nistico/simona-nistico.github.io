import { ComponentFixture, TestBed } from '@angular/core/testing'
import seed from '../../data/seed.json'
import { ContentGateway } from '../core/content-gateway'
import { button, FakeGateway, provideContent, type } from '../core/testing'
import { PublicationsView } from './publications-view'

async function view(): Promise<{ f: ComponentFixture<PublicationsView>, el: HTMLElement, db: FakeGateway }> {
  TestBed.configureTestingModule({ providers: provideContent(seed) })
  const f = TestBed.createComponent(PublicationsView)
  await f.whenStable()
  return { f, el: f.nativeElement, db: TestBed.inject(ContentGateway) as FakeGateway }
}
const TEXT = `@article{new1, title = {First new}, author = {Ada Rossi}, year = 2026}
@article{new2, title = {Second new}, author = {Ada Rossi}, year = 2026}
@article{${seed.publications[0].key}, title = {Known}, year = 2020}`

describe('publicationsView', () => {
  it('finds works by title, author and year', async () => {
    const { f, el } = await view()
    const count = async (q: string): Promise<number> => {
      type(el.querySelector('input[type=search]'), q)
      await f.whenStable()
      return el.querySelectorAll('[data-entry]').length
    }
    expect(await count('')).toBe(20)
    expect(await count('llime')).toBe(1)
    expect(await count('Nistico')).toBe(20)
    expect(await count('bhanbhro 2025')).toBe(1)
    expect(await count('zzz')).toBe(0)
  })
  it('imports new entries once each has a topic, and never the known ones', async () => {
    const { f, el, db } = await view()
    type(el.querySelector('textarea'), TEXT)
    button(el, 'Read the entries').click()
    await f.whenStable()
    const save = button(el, 'Save 2 publications')
    expect(el.textContent).toContain('Already on the site')
    expect(save.disabled).toBe(true)
    const selects = [...el.querySelectorAll('[data-import] select')]
    expect(selects).toHaveLength(2)
    type(selects[0], 'fl')
    await f.whenStable()
    expect(save.disabled).toBe(true)
    type(selects[1], 'models')
    await f.whenStable()
    expect(save.disabled).toBe(false)
    save.click()
    await f.whenStable()
    expect(db.batches).toHaveLength(1)
    expect(db.batches[0].map(w => [w.path, (w.data as { topic: string }).topic])).toEqual([['publications/new1', 'fl'], ['publications/new2', 'models']])
    expect(db.batches[0].every(w => !('id' in w.data))).toBe(true)
    expect(el.querySelector('textarea')?.value).toBe('')
    expect(el.textContent).toContain('Saved')
  })
  it('keeps the pasted text and the topics when saving fails', async () => {
    const { f, el, db } = await view()
    db.failWith = { code: 'unavailable' }
    type(el.querySelector('textarea'), '@article{new1, title = {First new}, year = 2026}')
    button(el, 'Read the entries').click()
    await f.whenStable()
    type(el.querySelector('[data-import] select'), 'fl')
    await f.whenStable()
    button(el, 'Save 1 publication').click()
    await f.whenStable()
    expect(el.textContent).toContain('No connection')
    expect(el.querySelector('textarea')?.value).toContain('First new')
    expect(el.querySelector<HTMLSelectElement>('[data-import] select')?.value).toBe('fl')
  })
  it('explains a text it cannot read', async () => {
    const { f, el } = await view()
    button(el, 'Read the entries').click()
    await f.whenStable()
    expect(el.textContent).toContain('Paste at least one BibTeX entry.')
  })
})
