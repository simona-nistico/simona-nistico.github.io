import { TestBed } from '@angular/core/testing'
import { CollabBox } from './collab-box'

async function box(inputs: Record<string, unknown>): Promise<HTMLElement> {
  const f = TestBed.createComponent(CollabBox)
  for (const [k, v] of Object.entries({ title: 'Open to collaborations', text: 'Write to me.', email: 'a@b.it', ...inputs })) { f.componentRef.setInput(k, v) }
  await f.whenStable()
  return f.nativeElement
}

describe('collabBox', () => {
  it('shows only the profiles that have an address', async () => {
    const el = await box({ profiles: [{ label: 'DBLP', url: 'https://dblp.org/x' }, { label: 'ResearchGate', url: '' }] })
    expect([...el.querySelectorAll('nav a')].map(a => a.textContent?.trim())).toEqual(['DBLP'])
    expect(el.querySelector('nav')?.getAttribute('aria-label')).toBe('Professional profiles')
  })
  it('has no profiles row without profiles', async () => {
    const el = await box({})
    expect(el.querySelector('nav')).toBeNull()
    expect(el.querySelector('a')?.getAttribute('href')).toBe('mailto:a@b.it')
  })
})
