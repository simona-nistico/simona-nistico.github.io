import type { PaletteId, Theme, ThemeTokens } from './content'

export const PALETTES: Record<PaletteId, { label: string, tokens: ThemeTokens }> = {
  quaderno: { label: 'Quaderno', tokens: { pen: '#4B2FC0', marker: '#FFE45C', lilac: '#E5E0FB', circle: '#E5484D' } },
  ocean: { label: 'Ocean', tokens: { pen: '#0B5C8A', marker: '#FFD84D', lilac: '#DCEEFA', circle: '#E5484D' } },
  garden: { label: 'Garden', tokens: { pen: '#1B6B45', marker: '#FFE45C', lilac: '#DDF3E4', circle: '#E5484D' } },
  berry: { label: 'Berry', tokens: { pen: '#A3195B', marker: '#FFD9A0', lilac: '#FBE0EC', circle: '#D93A3F' } },
}

export const isHexColor = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map(i => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio between two hex colours. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

export function themeVariables({ palette, tokens }: Theme): Record<string, string> {
  return {
    '--pen': tokens.pen,
    '--marker': tokens.marker,
    '--lilac': tokens.lilac,
    '--circle': tokens.circle,
    '--lilac-shadow': palette === 'quaderno' ? '#E2DDFA' : tokens.lilac,
  }
}
