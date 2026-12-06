import { describe, expect, it } from 'vitest'
import { checkHtml } from '../scripts/check-site.mjs'

const SITE = 'https://simona-nistico.github.io'
const person = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', 'name': 'Simona Nisticò' })

interface Opts { title?: string, description?: string, canonical?: string, lang?: string, og?: boolean, twitter?: string, body?: string, jsonld?: boolean }
function page(path: string, o: Opts = {}): string {
  const {
    title = 'Teaching – Simona Nisticò',
    description = 'Courses and thesis supervision.',
    canonical = `${SITE}${path}`,
    lang = 'en',
    og = true,
    twitter = 'summary_large_image',
    body = '<p>Simona Nisticò</p>',
    jsonld = false,
  } = o
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${title}</title>
<meta name="description" content="${description}"><link rel="canonical" href="${canonical}">
${og ? `<meta property="og:title" content="t"><meta property="og:description" content="d"><meta property="og:image" content="${SITE}/og-image.png"><meta property="og:url" content="${canonical}">` : ''}
<meta name="twitter:card" content="${twitter}">
${jsonld ? `<script type="application/ld+json">${person}</script>` : ''}</head><body>${body}</body></html>`
}

const homeBody = `<p>Simona Nisticò</p>
<img src="/images/profile.jpg" alt="Simona Nisticò's avatar">
<a href="https://scholar.google.com/citations?user=x">Scholar</a><a href="https://orcid.org/0000">ORCID</a><a href="https://dblp.org/pid/1">DBLP</a>
<article data-pub>a</article><article data-pub>b</article><article data-pub>c</article>`

describe('checkHtml', () => {
  it('accepts a complete inner page', () => {
    expect(checkHtml(page('/teaching/'), '/teaching/')).toEqual([])
  })

  it('accepts a complete home page', () => {
    expect(checkHtml(page('/', { body: homeBody, jsonld: true, title: 'Simona Nisticò – Explainable AI researcher, University of Calabria' }), '/')).toEqual([])
  })

  it('rejects the old generic title', () => {
    expect(checkHtml(page('/teaching/', { title: 'PersonalSite' }), '/teaching/').join()).toMatch(/title/i)
  })

  it('rejects a missing title', () => {
    const html = page('/teaching/').replace(/<title>.*<\/title>/, '')
    expect(checkHtml(html, '/teaching/').join()).toMatch(/title/i)
  })

  it('rejects a description longer than 160 characters', () => {
    expect(checkHtml(page('/teaching/', { description: 'x'.repeat(161) }), '/teaching/').join()).toMatch(/description/i)
  })

  it('rejects a canonical that does not match the path', () => {
    expect(checkHtml(page('/teaching/', { canonical: `${SITE}/other/` }), '/teaching/').join()).toMatch(/canonical/i)
  })

  it('rejects missing Open Graph tags or a wrong twitter card', () => {
    expect(checkHtml(page('/teaching/', { og: false }), '/teaching/').join()).toMatch(/og:/)
    expect(checkHtml(page('/teaching/', { twitter: 'summary' }), '/teaching/').join()).toMatch(/twitter:card/)
  })

  it('rejects a page without lang="en"', () => {
    expect(checkHtml(page('/teaching/', { lang: 'it' }), '/teaching/').join()).toMatch(/lang/)
  })

  it('rejects leftover TODO(Simona) placeholders', () => {
    expect(checkHtml(page('/teaching/', { body: '<p>TODO(Simona) bio</p>' }), '/teaching/').join()).toMatch(/TODO/)
  })

  it('requires the Person JSON-LD, profile links and three publications on the home page', () => {
    const errors = checkHtml(page('/', { body: '<p>Simona Nisticò</p><article data-pub>a</article>' }), '/').join('\n')
    expect(errors).toMatch(/JSON-LD/)
    expect(errors).toMatch(/Scholar/)
    expect(errors).toMatch(/publications/i)
  })

  it('rejects an empty news section on any page', () => {
    const empty = '<section data-news-section><h2>News</h2><ul></ul></section>'
    const full = '<section data-news-section><h2>News</h2><ul><li data-news-item>x</li></ul></section>'
    expect(checkHtml(page('/news/', { body: empty }), '/news/').join(' ')).toMatch(/news/i)
    expect(checkHtml(page('/news/', { body: full }), '/news/')).toEqual([])
  })

  it('rejects a home page that shows the profile photo twice', () => {
    const body = `${homeBody}<img src="/images/profile.jpg" alt="">`
    const errors = checkHtml(page('/', { body, jsonld: true, title: 'Simona Nisticò – Explainable AI researcher, University of Calabria' }), '/')
    expect(errors.join(' ')).toMatch(/photo/)
  })

  it('rejects numbered section headings and numbered table-of-contents links', () => {
    const heading = '<h2 id="1">1. Overview</h2>'
    const toc = '<nav aria-label="Table of contents"><a href="#1-2">1.2 Methods</a></nav>'
    expect(checkHtml(page('/research/x/', { body: heading }), '/research/x/').join(' ')).toMatch(/numbered/)
    expect(checkHtml(page('/research/x/', { body: toc }), '/research/x/').join(' ')).toMatch(/numbered/)
    expect(checkHtml(page('/research/x/', { body: '<h2>2024 in review</h2><a href="#1">Overview</a>' }), '/research/x/')).toEqual([])
  })
})
