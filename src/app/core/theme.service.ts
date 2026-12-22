import { DOCUMENT, effect, inject, Injectable, signal } from '@angular/core'
import { PaletteId } from '../../lib/content'
import { PALETTES, themeVariables } from '../../lib/theme'
import { ContentStore } from './content-store'

/** Writes the active palette on <html>, during the prerender too. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly store = inject(ContentStore)
  private readonly root = inject(DOCUMENT).documentElement
  /** A palette being tried in the admin area, not saved yet. */
  readonly preview = signal<PaletteId | null>(null)

  constructor() {
    effect(() => {
      const tried = this.preview()
      const theme = tried ? { palette: tried, tokens: PALETTES[tried].tokens } : this.store.content().theme
      for (const [name, value] of Object.entries(themeVariables(theme))) {
        // Writing even the same value makes the browser style the whole page again.
        if (this.root.style.getPropertyValue(name) !== value) { this.root.style.setProperty(name, value) }
      }
    })
  }
}
