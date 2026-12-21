import { Component, computed, input } from '@angular/core'
import { RouterLink } from '@angular/router'
import { linkLabel } from '../../lib/view'

const PAGES = new Set(['/', '/publications', '/service', '/teaching'])

/** A link written in the admin area: a page of this site ("/teaching/"), one of its files or another address. */
@Component({
  selector: 'app-note-link',
  imports: [RouterLink],
  template: `
    @if (page(); as p) {
      <a [routerLink]="p.path" [fragment]="p.fragment">{{ text() }}</a>
    } @else if (url()) {
      <a [href]="url()">{{ text() }}</a>
    }
  `,
  styles: `a { display: inline-flex; align-items: center; min-height: 44px; font: 700 17px/1.2 var(--font-head); }`,
})
export class NoteLink {
  readonly url = input.required<string>()
  readonly label = input('')
  protected readonly text = computed(() => this.label() || linkLabel(this.url()))
  /** Only the pages the router knows: files must be opened by the browser. */
  protected readonly page = computed(() => {
    const [address, fragment] = this.url().split('#')
    const path = address.replace(/(.)\/$/, '$1')
    return PAGES.has(path) ? { path, fragment } : null
  })
}
