import { TestBed } from '@angular/core/testing'
import { SeoService } from './seo.service'

const meta = (sel: string) => document.head.querySelector(`meta[${sel}]`)?.getAttribute('content')

describe('seoService', () => {
  it('writes title, description, canonical address and social data', () => {
    const seo = TestBed.inject(SeoService)
    seo.set({ title: 'Publications – Simona Nisticò', description: 'All works.', path: '/publications/' })
    seo.set({ title: 'Service – Simona Nisticò', description: 'x'.repeat(300), path: '/service/' })
    expect(document.title).toBe('Service – Simona Nisticò')
    expect(meta('name="description"')!.length).toBeLessThanOrEqual(160)
    expect([...document.head.querySelectorAll('link[rel="canonical"]')].map(l => l.getAttribute('href'))).toEqual(['https://simona-nistico.github.io/service/'])
    expect(meta('property="og:url"')).toBe('https://simona-nistico.github.io/service/')
    expect(meta('property="og:image"')).toBe('https://simona-nistico.github.io/og-image.png')
    expect(meta('name="twitter:card"')).toBe('summary_large_image')
    expect(meta('name="robots"')).toBeUndefined()
  })
  it('keeps a page out of search engines and brings the next one back', () => {
    const seo = TestBed.inject(SeoService)
    seo.set({ title: 'a', description: 'b', path: '/404/', index: false })
    expect(meta('name="robots"')).toBe('noindex')
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull()
    seo.set({ title: 'a', description: 'b', path: '/' })
    expect(meta('name="robots"')).toBeUndefined()
  })
  it('writes structured data that cannot close its own script', () => {
    TestBed.inject(SeoService).set({ title: 'a', description: 'b', path: '/', jsonLd: { name: '</script><b>' } })
    const s = document.head.querySelector('script[type="application/ld+json"]')!
    expect(s.textContent).not.toContain('</script>')
    expect(JSON.parse(s.textContent!)).toEqual({ name: '</script><b>' })
  })
})
