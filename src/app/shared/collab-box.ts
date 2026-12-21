import { Component, computed, input } from '@angular/core'

@Component({
  selector: 'app-collab-box',
  template: `
    <section aria-labelledby="collab-title">
      <div class="text">
        <h2 id="collab-title">{{ title() }}</h2>
        <p>{{ text() }}</p>
      </div>
      @if (email()) {
        <a class="btn btn-primary" [href]="'mailto:' + email()">{{ email() }}</a>
      }
      @if (shown().length) {
        <nav aria-label="Professional profiles">
          <span class="hand" aria-hidden="true">find me on</span>
          @for (p of shown(); track p.label) {
            <a class="btn" [href]="p.url">{{ p.label }}</a>
          }
        </nav>
      }
    </section>
  `,
  styles: `
    :host { display: block; }
    section {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px 32px;
      padding: 24px 32px; border: 2px solid var(--ink); background: var(--sticky); transform: rotate(-.4deg);
    }
    .text { flex: 1 1 420px; min-width: 0; }
    h2 { margin-bottom: 6px; font: 800 30px/1.2 var(--font-head); }
    p { font-size: 18px; line-height: 1.5; }
    nav { flex: 1 1 100%; display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding-top: 16px; border-top: 1px dashed var(--dash); }
    nav .btn { padding: 10px 20px; font-size: 16px; }
    .hand { margin-right: 6px; font-size: 26px; transform: none; }
    @media (max-width: 700px) {
      section { padding: 20px; }
      .text { flex-basis: 100%; }
      .btn-primary { padding-inline: 14px; font-size: 15px; }
    }
  `,
})
export class CollabBox {
  readonly title = input.required<string>()
  readonly text = input.required<string>()
  readonly email = input.required<string>()
  readonly profiles = input<{ label: string, url: string }[]>([])
  protected readonly shown = computed(() => this.profiles().filter(p => p.url))
}
