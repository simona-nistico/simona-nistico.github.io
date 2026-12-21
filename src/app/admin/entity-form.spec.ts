import { ComponentFixture, TestBed } from '@angular/core/testing'
import { AuthGateway } from '../core/auth.service'
import { FakeAuth, provideContent, type } from '../core/testing'
import { EntityForm } from './entity-form'
import { Field } from './fields'
import { saveErrorMessage } from './save-task'

const FIELDS: Field[] = [
  { name: 'title', label: 'Title', kind: 'text', required: true },
  { name: 'links.home', label: 'Home', kind: 'url' },
  { name: 'authors', label: 'Authors', kind: 'lines' },
  { name: 'years', label: 'Years', kind: 'years' },
  { name: 'count', label: 'Count', kind: 'number' },
  { name: 'visible', label: 'Visible', kind: 'checkbox' },
  { name: 'topic', label: 'Topic', kind: 'select', options: 'topics' },
]
const VALUE = { title: 'Old', links: { home: '', other: 'kept' }, authors: ['A'], years: [2024], count: null, visible: true, topic: 'fl', extra: 'kept' }

interface Page {
  f: ComponentFixture<EntityForm>
  el: HTMLElement
  saved: object[]
  field: (label: string) => HTMLInputElement
  submit: () => Promise<void>
}

async function form(save?: () => Promise<void>): Promise<Page> {
  TestBed.configureTestingModule({ providers: provideContent({ topics: [{ id: 'fl', label: 'Federated', order: 1 }] }) })
  const f = TestBed.createComponent(EntityForm)
  const saved: object[] = []
  f.componentRef.setInput('fields', FIELDS)
  f.componentRef.setInput('value', VALUE)
  f.componentRef.setInput('save', save ?? (async (v: object) => { saved.push(v) }))
  await f.whenStable()
  const el: HTMLElement = f.nativeElement
  return {
    f,
    el,
    saved,
    field: (label) => {
      const l = [...el.querySelectorAll('label')].find(x => x.textContent?.trim().startsWith(label))
      return el.querySelector(`[id="${l?.htmlFor}"]`) as HTMLInputElement
    },
    submit: async () => {
      el.querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }))
      await f.whenStable()
    },
  }
}

describe('entityForm', () => {
  it('saves typed values and keeps what it does not show', async () => {
    const p = await form()
    type(p.field('Title'), ' New ')
    type(p.field('Home'), 'https://example.org')
    type(p.field('Authors'), 'A. One\n\n  B. Two \n')
    type(p.field('Years'), '2024, 2025')
    type(p.field('Count'), '7')
    p.field('Visible').click()
    type(p.field('Topic'), '')
    await p.submit()
    expect(p.saved).toEqual([{
      title: 'New',
      links: { home: 'https://example.org', other: 'kept' },
      authors: ['A. One', 'B. Two'],
      years: [2024, 2025],
      count: 7,
      visible: false,
      topic: '',
      extra: 'kept',
    }])
    expect(p.el.querySelector('[role=status]')?.textContent?.trim()).toBe('Saved')
  })
  it.each([
    ['Title', '  ', 'Fill in this field.'],
    ['Years', '2024, abc', 'Write the years separated by commas, for example 2024, 2025.'],
    ['Count', '1.5', 'Write a whole number.'],
    ['Home', 'javascript:alert(1)', 'Write a full address starting with https://, or a path of this site starting with /.'],
    ['Home', '//example.org', 'Write a full address starting with https://, or a path of this site starting with /.'],
  ])('does not save when %s is "%s"', async (label, value, message) => {
    const p = await form()
    type(p.field(label), value)
    await p.submit()
    expect(p.saved).toEqual([])
    const input = p.field(label)
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(p.el.querySelector(`[id="${input.getAttribute('aria-describedby')?.split(' ')[0]}"]`)?.textContent?.trim()).toBe(message)
  })
  it('accepts a path of the site and an empty address', async () => {
    const p = await form()
    type(p.field('Home'), '/teaching/')
    await p.submit()
    type(p.field('Home'), '')
    await p.submit()
    expect(p.saved.map(v => (v as typeof VALUE).links.home)).toEqual(['/teaching/', ''])
  })
  it('keeps what was typed when saving fails', async () => {
    const p = await form(() => Promise.reject(Object.assign(new Error('no'), { code: 'permission-denied' })))
    type(p.field('Title'), 'Precious text')
    await p.submit()
    expect(p.el.querySelector('[role=alert]')?.textContent?.trim()).toBe('This account cannot edit the site. Sign in with the admin account.')
    expect(p.field('Title').value).toBe('Precious text')
  })
  it('offers to sign in again when the session has expired, without losing the text', async () => {
    const p = await form(() => Promise.reject(Object.assign(new Error('no'), { code: 'permission-denied' })))
    const auth = TestBed.inject(AuthGateway) as FakeAuth
    auth.user.set(null)
    type(p.field('Title'), 'Precious text')
    await p.submit()
    expect(p.el.textContent).toContain('Your session has expired. Sign in again: your text stays here.')
    expect(p.el.querySelector('input[type=password]')).not.toBeNull()
    await auth.signIn('me@example.org')
    await p.f.whenStable()
    expect(p.el.querySelector('input[type=password]')).toBeNull()
    expect(p.field('Title').value).toBe('Precious text')
  })
  it('follows the database only while nothing is being typed', async () => {
    const p = await form()
    p.f.componentRef.setInput('value', { ...VALUE, title: 'From elsewhere' })
    await p.f.whenStable()
    expect(p.field('Title').value).toBe('From elsewhere')
    type(p.field('Title'), 'Mine')
    p.f.componentRef.setInput('value', { ...VALUE, title: 'Again' })
    await p.f.whenStable()
    expect(p.field('Title').value).toBe('Mine')
  })
  it('does not save twice while a save is in progress', async () => {
    let calls = 0
    let finish = (): void => {}
    const p = await form(() => new Promise((r) => {
      calls++
      finish = r
    }))
    void p.submit()
    void p.submit()
    finish()
    await p.f.whenStable()
    expect(calls).toBe(1)
  })
})

describe('saveErrorMessage', () => {
  it.each([
    ['unauthenticated', 'Your session has expired. Sign in again: your text stays here.'],
    ['unavailable', 'No connection. Check the network and try again.'],
    ['resource-exhausted', 'The free daily limit of Firebase has been reached. Try again tomorrow: nothing was saved.'],
    ['internal', 'The change was not saved. Try again in a moment.'],
  ])('explains %s', (code, message) => {
    expect(saveErrorMessage({ code })).toBe(message)
  })
})
