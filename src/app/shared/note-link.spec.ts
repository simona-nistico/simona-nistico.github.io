import { TestBed } from '@angular/core/testing'
import { provideRouter } from '@angular/router'
import { NoteLink } from './note-link'

async function link(url: string): Promise<HTMLAnchorElement | null> {
  TestBed.configureTestingModule({ providers: [provideRouter([])] })
  const f = TestBed.createComponent(NoteLink)
  f.componentRef.setInput('url', url)
  f.componentRef.setInput('label', 'Read more')
  await f.whenStable()
  return f.nativeElement.querySelector('a')
}

describe('noteLink', () => {
  it('links to other sites and to pages of this one', async () => {
    expect((await link('https://x.it/'))?.getAttribute('href')).toBe('https://x.it/')
    TestBed.resetTestingModule()
    expect((await link('/teaching/'))?.getAttribute('href')).toMatch(/^\/teaching/)
  })
  it('shows nothing without an address', async () => {
    expect(await link('')).toBeNull()
  })
  it('never runs a script address', async () => {
    expect((await link('javascript:alert(1)'))?.getAttribute('href') ?? '').not.toMatch(/^javascript:/)
  })
})
