import { TestBed } from '@angular/core/testing'
import { Router } from '@angular/router'
import { provideContent } from '../core/testing'
import { NoteLink } from './note-link'

async function click(url: string): Promise<{ text?: string, href: string | null, routed: boolean }> {
  TestBed.configureTestingModule({ providers: provideContent({}) })
  const go = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true)
  const f = TestBed.createComponent(NoteLink)
  f.componentRef.setInput('url', url)
  await f.whenStable()
  const a: HTMLAnchorElement = f.nativeElement.querySelector('a')
  a.addEventListener('click', e => e.preventDefault())
  a.click()
  return { text: a.textContent?.trim(), href: a.getAttribute('href'), routed: go.mock.calls.length > 0 }
}

describe('noteLink', () => {
  it.each(['/teaching', '/teaching/', '/', '/publications'])('opens the page %s without reloading', async (url) => {
    expect((await click(url)).routed).toBe(true)
  })
  it.each([
    ['/cv/Nistico_CV.pdf', 'Open the PDF'],
    ['/images/poster.png', 'Open poster.png'],
  ])('leaves the file %s to the browser', async (url, text) => {
    expect(await click(url)).toEqual({ text, href: url, routed: false })
  })
  it.each([['/#work', 'See the homepage'], ['/teaching#theses-title', 'See Teaching']])('keeps the section of %s', async (url, text) => {
    expect(await click(url)).toMatchObject({ text, href: url })
  })
})
