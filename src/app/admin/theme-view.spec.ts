import { TestBed } from '@angular/core/testing'
import seed from '../../data/seed.json'
import { PALETTES } from '../../lib/theme'
import { ContentGateway } from '../core/content-gateway'
import { button, FakeGateway, provideContent } from '../core/testing'
import { ThemeService } from '../core/theme.service'
import { ThemeView } from './theme-view'

const pen = (): string => document.documentElement.style.getPropertyValue('--pen')

describe('themeView', () => {
  it('tries a palette at once, writes it only when saved, and forgets it on leaving', async () => {
    TestBed.configureTestingModule({ providers: provideContent(seed) })
    TestBed.inject(ThemeService)
    const db = TestBed.inject(ContentGateway) as FakeGateway
    const f = TestBed.createComponent(ThemeView)
    await f.whenStable()
    const el: HTMLElement = f.nativeElement
    expect(el.querySelector<HTMLInputElement>('input:checked')?.value).toBe('quaderno')
    el.querySelector<HTMLInputElement>('input[value=garden]')?.click()
    await f.whenStable()
    expect(pen()).toBe(PALETTES.garden.tokens.pen)
    expect(db.writes).toEqual([])
    button(el, 'Save').click()
    await f.whenStable()
    expect(db.writes).toEqual([{ path: 'site/theme', data: { palette: 'garden', tokens: PALETTES.garden.tokens } }])
    f.destroy()
    TestBed.tick()
    expect(pen()).toBe(PALETTES.quaderno.tokens.pen)
  })
})
