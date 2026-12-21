import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { RouterTestingHarness } from '@angular/router/testing'
import { provideContent } from '../core/testing'
import { SiteHeader } from './site-header'

@Component({ template: '' })
class Blank {}
const routes = ['', 'publications', 'teaching', 'service', 'admin'].map(path => ({ path, component: Blank }))
const base = { profile: { name: 'Simona Nisticò', siteTitle: 'Simona Nisticò\'s notebook', links: { email: 'a@b.it' } } }

async function header(url: string, content: object = { ...base, news: [{ id: 'n', date: '2025-01-01' }] }): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: provideContent(content, routes) })
  const f = TestBed.createComponent(SiteHeader)
  await RouterTestingHarness.create(url)
  await f.whenStable()
  return f.nativeElement
}
const labels = (el: HTMLElement) => [...el.querySelectorAll('nav a')].map(a => a.textContent?.trim())

describe('siteHeader', () => {
  it('points to the sections of the homepage', async () => {
    const el = await header('/')
    expect(labels(el)).toEqual(['Work', 'Publications', 'Teaching', 'Service', 'News', 'Contact'])
    expect(el.querySelector('nav a')?.getAttribute('href')).toBe('/#work')
    expect(el.textContent).toContain('Simona Nisticò\'s notebook')
  })
  it('leaves News out when there are none', async () => {
    expect(labels(await header('/', base))).toEqual(['Work', 'Publications', 'Teaching', 'Service', 'Contact'])
  })
  it('marks the current page and offers the email elsewhere', async () => {
    const el = await header('/teaching')
    expect(labels(el)).toEqual(['Home', 'Publications', 'Teaching', 'Service', 'Contact'])
    expect([...el.querySelectorAll('[aria-current="page"]')].map(a => a.textContent?.trim())).toEqual(['Teaching'])
    expect(el.querySelector('nav a:last-of-type')?.getAttribute('href')).toBe('mailto:a@b.it')
  })
  it('is not shown in the admin area', async () => {
    expect((await header('/admin')).querySelector('header')).toBeNull()
  })
})
