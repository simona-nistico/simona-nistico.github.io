import { TestBed } from '@angular/core/testing'
import { ILLUSTRATIONS, normalizeContent, Research } from '../../lib/content'
import { ResearchFigure } from './research-figure'

async function figure(item: Partial<Research>): Promise<HTMLElement> {
  const f = TestBed.createComponent(ResearchFigure)
  f.componentRef.setInput('item', { ...normalizeContent({ research: [{ id: 'r', title: 'Line' }] }).research[0], ...item })
  await f.whenStable()
  return f.nativeElement
}

describe('researchFigure', () => {
  it('draws a described sketch for every illustration, each with its own filter', async () => {
    const filters = new Set<string>()
    for (const illustration of ILLUSTRATIONS) {
      const svg = (await figure({ illustration })).querySelector('svg')!
      expect(svg.getAttribute('role')).toBe('img')
      expect(svg.getAttribute('aria-label')).toMatch(/^Sketch: /)
      const id = svg.querySelector('filter')!.id
      expect(svg.innerHTML).toContain(`url(#${id})`)
      filters.add(id)
    }
    expect(filters.size).toBe(4)
  })
  it('prefers an image over the sketch', async () => {
    const el = await figure({ illustration: 'audio', imagePath: '/images/research/x.jpg' })
    expect(el.querySelector('img')?.getAttribute('src')).toBe('/images/research/x.jpg')
    expect(el.querySelector('svg')).toBeNull()
  })
  it('shows nothing when there is neither', async () => {
    expect((await figure({})).children).toHaveLength(0)
  })
})
