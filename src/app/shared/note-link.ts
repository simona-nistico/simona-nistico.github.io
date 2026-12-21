import { Component, input } from '@angular/core'
import { RouterLink } from '@angular/router'

/** A link written in the admin area: a page of this site ("/teaching/") or another address. */
@Component({
  selector: 'app-note-link',
  imports: [RouterLink],
  template: `
    @if (url().startsWith('/')) {
      <a [routerLink]="url()">{{ label() }}</a>
    } @else if (url()) {
      <a [href]="url()">{{ label() }}</a>
    }
  `,
  styles: `a { display: inline-flex; align-items: center; min-height: 44px; font: 700 17px/1.2 var(--font-head); }`,
})
export class NoteLink {
  readonly url = input.required<string>()
  readonly label = input.required<string>()
}
