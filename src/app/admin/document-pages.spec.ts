import { ApplicationRef } from '@angular/core'
import { ComponentFixture, TestBed } from '@angular/core/testing'
import seed from '../../data/seed.json'
import { ContentGateway } from '../core/content-gateway'
import { button, FakeGateway, provideContent, type } from '../core/testing'
import { MetricsView, ProfileView, TeachingView } from './document-pages'

async function open<T>(page: new () => T): Promise<{ el: HTMLElement, db: FakeGateway, submit: () => Promise<void> }> {
  TestBed.configureTestingModule({ providers: provideContent(seed) })
  const f: ComponentFixture<T> = TestBed.createComponent(page)
  await f.whenStable()
  const el: HTMLElement = f.nativeElement
  return {
    el,
    db: TestBed.inject(ContentGateway) as FakeGateway,
    submit: async () => {
      el.querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }))
      await f.whenStable()
    },
  }
}
const field = (el: HTMLElement, name: string): Element | null => el.querySelector(`[data-field="${name}"]`)

describe('single documents', () => {
  it('saves the profile whole, changing only what was edited', async () => {
    const { el, db, submit } = await open(ProfileView)
    type(field(el, 'headline'), 'A new headline')
    type(field(el, 'links.researchgate'), 'https://www.researchgate.net/profile/x')
    await submit()
    expect(db.writes).toEqual([{ path: 'site/profile', data: {
      ...seed.profile,
      headline: 'A new headline',
      links: { ...seed.profile.links, researchgate: 'https://www.researchgate.net/profile/x' },
    } }])
  })
  it('explains how to replace the photo and the CV', async () => {
    const { el } = await open(ProfileView)
    const links = [...el.querySelectorAll('a')].map(a => a.getAttribute('href'))
    expect(links).toContain('https://github.com/simona-nistico/simona-nistico.github.io/tree/main/public/images')
    expect(links).toContain('https://github.com/simona-nistico/simona-nistico.github.io/tree/main/public/cv')
    expect(el.textContent).toContain('upload a file with the same name on GitHub')
  })
  it('dates the metrics when they are saved', async () => {
    const { el, db, submit } = await open(MetricsView)
    type(field(el, 'hIndex'), '7')
    await submit()
    expect(db.writes[0].data).toMatchObject({ hIndex: 7, citations: null })
    expect((db.writes[0].data as { updatedAt: string }).updatedAt).toMatch(/^\d{4}-\d\d-\d\d$/)
  })
  it('edits PhD students one per line', async () => {
    const { el, db, submit } = await open(TeachingView)
    const phd = field(el, 'phd') as HTMLTextAreaElement
    expect(phd.value).toBe('Jamsher Bhanbhro | Federated Learning')
    type(phd, 'Jamsher Bhanbhro | Federated Learning | 2023–26\nAda Rossi')
    await submit()
    expect(db.writes).toEqual([{ path: 'site/supervision', data: { bachelor: '10+', master: '8', phd: [
      { name: 'Jamsher Bhanbhro', topic: 'Federated Learning', years: '2023–26' },
      { name: 'Ada Rossi', topic: '', years: '' },
    ] } }])
  })
  it('adds a thesis topic', async () => {
    const { el, db } = await open(TeachingView)
    const section = el.querySelector('section[aria-label="Available thesis topics"]') as HTMLElement
    button(section, 'New thesis topic').click()
    await TestBed.inject(ApplicationRef).whenStable()
    type(field(section, 'title'), 'A topic')
    type(field(section, 'description'), 'What it is about.')
    type(field(section, 'level'), 'Master')
    section.querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }))
    await TestBed.inject(ApplicationRef).whenStable()
    expect(db.writes).toEqual([{ path: 'theses/new-id', data: { title: 'A topic', description: 'What it is about.', level: 'Master', visible: true, order: 1 } }])
  })
})
