import { Component, computed, input, signal } from '@angular/core'
import { PublicationItem } from '../../lib/content'
import { isOwner, publicationLinks } from '../../lib/view'

@Component({
  selector: 'app-publication-list',
  template: `
    @for (row of rows(); track row.item.id) {
      <article class="row" data-pub>
        <div class="year">{{ row.item.year || '' }}</div>
        <div class="work">
          <h3>{{ row.item.title }}</h3>
          <p class="authors">
            @for (a of row.authors; track $index) {@if (a.me) {<strong>{{ a.name }}</strong>} @else {{{ a.name }}}{{ $last ? '' : ', ' }}}
          </p>
          <p class="venue">{{ row.item.venue }}</p>
          @if (row.links.length || (showBibtex() && row.item.bibtex)) {
            <div class="links">
              @for (l of row.links; track l.label) {
                <a [href]="l.href" [attr.aria-label]="l.label + ', ' + row.item.title">{{ l.label }}</a>
              }
              @if (showBibtex() && row.item.bibtex) {
                <button type="button" [attr.aria-expanded]="open() === row.item.id" (click)="toggle(row.item.id)">BibTeX</button>
              }
            </div>
          }
          @if (showBibtex() && open() === row.item.id) {
            <div class="bibtex">
              <pre tabindex="0">{{ row.item.bibtex }}</pre>
              <button type="button" class="btn" (click)="copy(row.item.bibtex)">{{ copyLabel() }}</button>
            </div>
          }
        </div>
      </article>
    }
  `,
  styles: `
    :host { display: block; }
    .year { flex: 0 0 60px; color: var(--pen); font: 800 22px/1.3 var(--font-head); }
    .work { flex: 1 1 480px; min-width: 0; }
    h3 { margin-bottom: 6px; font: 700 23px/1.25 var(--font-head); }
    p { font-size: 16px; }
    .links { display: flex; flex-wrap: wrap; gap: 0 20px; }
    .links a, .links button {
      display: inline-flex; align-items: center; min-width: 44px; min-height: 44px; padding: 0; border: 0; background: none;
      color: var(--pen); font: 700 16px/1.2 var(--font-head); text-decoration: underline; cursor: pointer;
    }
    .links :is(a, button):hover { color: var(--ink); }
    .bibtex { display: grid; gap: 12px; justify-items: start; }
    pre { width: 100%; margin: 0; padding: 14px; overflow-x: auto; background: var(--lilac); font-size: 14px; line-height: 1.5; }
    @media (max-width: 700px) {
      .row { gap: 4px; }
      .year { flex-basis: 100%; }
      .work { flex-basis: 100%; }
      h3 { font-size: 20px; }
    }
  `,
})
export class PublicationList {
  readonly items = input.required<PublicationItem[]>()
  readonly ownerName = input.required<string>()
  readonly showBibtex = input(false)

  protected readonly rows = computed(() => this.items().map(item => ({
    item,
    authors: item.authors.map(name => ({ name, me: isOwner(name, this.ownerName()) })),
    links: publicationLinks(item),
  })))

  protected readonly open = signal<string | null>(null)
  protected readonly copyLabel = signal('Copy')

  protected toggle(id: string): void {
    this.open.update(o => (o === id ? null : id))
    this.copyLabel.set('Copy')
  }

  protected async copy(text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text)
      this.copyLabel.set('Copied')
    }
    catch {
      this.copyLabel.set('Select and copy')
    }
  }
}
