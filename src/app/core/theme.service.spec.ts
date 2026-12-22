import { TestBed } from '@angular/core/testing'
import { PALETTES, themeVariables } from '../../lib/theme'
import { ContentGateway } from './content-gateway'
import { ContentStore, SNAPSHOT } from './content-store'
import { FakeGateway } from './testing'
import { ThemeService } from './theme.service'

const pen = () => document.documentElement.style.getPropertyValue('--pen')

describe('themeService', () => {
  it('follows the saved theme, and a preview until it is cleared', async () => {
    const gateway = new FakeGateway()
    TestBed.configureTestingModule({ providers: [
      { provide: ContentGateway, useValue: gateway },
      { provide: SNAPSHOT, useValue: { profile: { name: 'x' } } },
    ] })
    const theme = TestBed.inject(ThemeService)
    TestBed.tick()
    expect(pen()).toBe('#4B2FC0')

    await TestBed.inject(ContentStore).start()
    gateway.push({ profile: { name: 'x' }, theme: { palette: 'ocean' } })
    TestBed.tick()
    expect(pen()).toBe('#0B5C8A')

    theme.preview.set('berry')
    TestBed.tick()
    expect(pen()).toBe('#A3195B')
    theme.preview.set(null)
    TestBed.tick()
    expect(pen()).toBe('#0B5C8A')
  })

  it('leaves alone the colours that are already there', () => {
    TestBed.configureTestingModule({ providers: [
      { provide: ContentGateway, useClass: FakeGateway },
      { provide: SNAPSHOT, useValue: { profile: { name: 'x' } } },
    ] })
    const { style } = document.documentElement
    for (const [name, value] of Object.entries(themeVariables({ palette: 'quaderno', tokens: PALETTES.quaderno.tokens }))) { style.setProperty(name, value) }
    const write = vi.spyOn(style, 'setProperty')
    TestBed.inject(ThemeService)
    TestBed.tick()
    expect(write).not.toHaveBeenCalled()
    write.mockRestore()
  })
})
