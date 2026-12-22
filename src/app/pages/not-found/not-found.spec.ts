import { TestBed } from '@angular/core/testing'
import { provideContent } from '../../core/testing'
import { NotFound } from './not-found'

describe('notFound', () => {
  it('leads back to the homepage and stays out of search engines', async () => {
    TestBed.configureTestingModule({ providers: provideContent({}) })
    const f = TestBed.createComponent(NotFound)
    await f.whenStable()
    const el: HTMLElement = f.nativeElement
    expect(el.querySelectorAll('h1')).toHaveLength(1)
    expect(el.querySelector('a')?.getAttribute('href')).toBe('/')
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex')
  })
})
