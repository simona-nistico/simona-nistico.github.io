import type { PaletteId } from '../src/lib/content'
import { describe, expect, it } from 'vitest'
import { contrast, isHexColor, PALETTES, themeVariables } from '../src/lib/theme'

describe('palettes', () => {
  it.each(Object.keys(PALETTES) as PaletteId[])('%s keeps text readable', (id) => {
    const { pen, marker, lilac, circle } = PALETTES[id].tokens
    for (const bg of ['#FFFFFF', '#FBFBFF', '#FFF4A8', lilac]) { expect(contrast(pen, bg)).toBeGreaterThanOrEqual(4.5) }
    for (const bg of [marker, lilac]) { expect(contrast('#1F2340', bg)).toBeGreaterThanOrEqual(4.5) }
    expect(contrast(circle, '#FBFBFF')).toBeGreaterThanOrEqual(3)
  })
  it('measures contrast as WCAG does', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 5)
  })
  it('accepts only full hex colours', () => {
    expect(isHexColor('#4B2FC0')).toBe(true)
    for (const bad of ['red', '#FFF', '#4B2FC0;}', null]) { expect(isHexColor(bad)).toBe(false) }
  })
  it('turns a theme into CSS variables', () => {
    expect(themeVariables({ palette: 'quaderno', tokens: PALETTES.quaderno.tokens })).toEqual({
      '--pen': '#4B2FC0',
      '--marker': '#FFE45C',
      '--lilac': '#E5E0FB',
      '--circle': '#E5484D',
      '--lilac-shadow': '#E2DDFA',
    })
    expect(themeVariables({ palette: 'ocean', tokens: PALETTES.ocean.tokens })['--lilac-shadow']).toBe('#DCEEFA')
  })
})
