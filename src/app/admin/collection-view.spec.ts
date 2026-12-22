import { ComponentFixture, TestBed } from '@angular/core/testing'
import seed from '../../data/seed.json'
import { ContentGateway } from '../core/content-gateway'
import { button, FakeGateway, provideContent, type } from '../core/testing'
import { CollectionView } from './collection-view'
import { CONFIGS } from './configs'

async function view(name: keyof typeof CONFIGS, content: object = seed): Promise<{ f: ComponentFixture<CollectionView>, el: HTMLElement, db: FakeGateway }> {
  TestBed.configureTestingModule({ providers: provideContent(content) })
  const f = TestBed.createComponent(CollectionView)
  f.componentRef.setInput('config', CONFIGS[name])
  await f.whenStable()
  return { f, el: f.nativeElement, db: TestBed.inject(ContentGateway) as FakeGateway }
}
const rows = (el: HTMLElement): HTMLElement[] => [...el.querySelectorAll<HTMLElement>('[data-entry]')]
const field = (el: HTMLElement, name: string): Element | null => el.querySelector(`[data-field="${name}"]`)
async function submit(f: ComponentFixture<unknown>): Promise<void> {
  f.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }))
  await f.whenStable()
}

describe('collectionView', () => {
  it('lists hidden entries too, saying so', async () => {
    const { el } = await view('news', { ...seed, news: [{ id: 'a', date: '2025-01-01', text: 'Secret', visible: false }] })
    expect(rows(el)).toHaveLength(1)
    expect(rows(el)[0].textContent).toContain('Secret')
    expect(rows(el)[0].textContent).toContain('Hidden')
  })
  it('adds an entry after the last one', async () => {
    const { f, el, db } = await view('committees', { ...seed, committees: [{ id: 'a', venue: 'ECAI', years: [2025], order: 4 }] })
    button(el, 'New committee').click()
    await f.whenStable()
    type(field(el, 'venue'), 'IJCAI')
    type(field(el, 'years'), '2026')
    await submit(f)
    expect(db.writes).toEqual([{ path: 'committees/new-id', data: { venue: 'IJCAI', years: [2026], order: 5 } }])
  })
  it('edits an entry in place', async () => {
    const { f, el, db } = await view('topics')
    button(rows(el)[0], 'Edit').click()
    await f.whenStable()
    type(field(el, 'label'), 'Explaining classifiers')
    await submit(f)
    expect(db.writes).toEqual([{ path: 'topics/models', data: { label: 'Explaining classifiers', order: 1 } }])
  })
  it('deletes only after a confirmation', async () => {
    const { f, el, db } = await view('news')
    button(rows(el)[0], 'Delete').click()
    await f.whenStable()
    expect(db.removed).toEqual([])
    expect(el.textContent).toContain('This cannot be undone.')
    button(el, 'Keep it').click()
    await f.whenStable()
    expect(db.removed).toEqual([])
    button(rows(el)[0], 'Delete').click()
    await f.whenStable()
    button(el, 'Yes, delete').click()
    await f.whenStable()
    expect(db.removed).toHaveLength(1)
  })
  it('explains a failed deletion', async () => {
    const { f, el, db } = await view('news')
    db.failWith = { code: 'unavailable' }
    button(rows(el)[0], 'Delete').click()
    await f.whenStable()
    button(el, 'Yes, delete').click()
    await f.whenStable()
    expect(el.querySelector('[role=alert]')?.textContent).toContain('No connection')
  })
  it('does not delete a topic still in use', async () => {
    const { f, el, db } = await view('topics')
    button(rows(el)[0], 'Delete').click()
    await f.whenStable()
    expect(el.textContent).toContain('6 publications use this topic. Give them another topic first.')
    expect([...el.querySelectorAll('button')].some(b => b.textContent?.includes('Yes, delete'))).toBe(false)
    expect(db.removed).toEqual([])
  })
  it('keeps a single main research line', async () => {
    const { f, el, db } = await view('research')
    button(rows(el)[1], 'Edit').click()
    await f.whenStable();
    (field(el, 'featured') as HTMLInputElement).click()
    await submit(f)
    expect(db.writes).toEqual([])
    expect(db.batches).toHaveLength(1)
    expect(db.batches[0].map(w => [w.path, (w.data as { featured: boolean }).featured])).toEqual([
      [`research/${seed.research[1].id}`, true],
      [`research/${seed.research[0].id}`, false],
    ])
    expect(db.batches[0].every(w => !('id' in w.data))).toBe(true)
  })
  it('has a form for every collection, covering every field of its entries', () => {
    for (const [name, config] of Object.entries(CONFIGS)) {
      const entry = (seed as Record<string, unknown>)[name] as object[]
      const covered = [...config.fields.map(x => x.name), 'id']
      for (const key of Object.keys(entry[0] ?? {})) { expect(covered, `${name}.${key}`).toContain(key) }
    }
  })
  it('keeps both entries when two are added in a row', async () => {
    const { f, el, db } = await view('topics')
    let n = 0
    db.newId = () => `id-${++n}`
    for (const label of ['First', 'Second']) {
      button(el, 'New topic').click()
      await f.whenStable()
      expect((field(el, 'label') as HTMLInputElement).value).toBe('')
      type(field(el, 'label'), label)
      await submit(f)
      expect(el.querySelector('form')).toBeNull()
      expect([...el.querySelectorAll('[role=status]')].map(s => s.textContent?.trim())).toContain('Saved')
    }
    expect(db.writes.map(w => [w.path, (w.data as { label: string }).label])).toEqual([['topics/id-1', 'First'], ['topics/id-2', 'Second']])
  })
  it('asks before closing or switching a form with unsaved text', async () => {
    const { f, el } = await view('topics')
    const ask = vi.spyOn(window, 'confirm').mockReturnValue(false)
    button(rows(el)[0], 'Edit').click()
    await f.whenStable()
    button(rows(el)[0], 'Close').click()
    await f.whenStable()
    expect(ask).not.toHaveBeenCalled()
    button(rows(el)[0], 'Edit').click()
    await f.whenStable()
    type(field(el, 'label'), 'Typed')
    button(rows(el)[1], 'Edit').click()
    button(rows(el)[0], 'Close').click()
    await f.whenStable()
    expect(ask).toHaveBeenCalledTimes(2)
    expect((field(el, 'label') as HTMLInputElement).value).toBe('Typed')
    ask.mockReturnValue(true)
    button(rows(el)[1], 'Edit').click()
    await f.whenStable()
    expect((field(el, 'label') as HTMLInputElement).value).toBe('Explaining anomalies')
    ask.mockRestore()
  })
  it('keeps the open entry in view while searching', async () => {
    const { f, el } = await view('publications')
    button(rows(el)[0], 'Edit').click()
    await f.whenStable()
    type(field(el, 'title'), 'Typed')
    type(el.querySelector('input[type=search]'), 'zzz')
    await f.whenStable()
    expect((field(el, 'title') as HTMLInputElement | null)?.value).toBe('Typed')
  })
})
