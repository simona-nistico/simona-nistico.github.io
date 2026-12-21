import { Component, computed, inject, signal } from '@angular/core'
import { filterByTopic, sortPublications, topicTabs } from '../../../lib/view'
import { ContentStore } from '../../core/content-store'
import { SeoService } from '../../core/seo.service'
import { PublicationList } from '../../shared/publication-list'

@Component({
  selector: 'app-publications',
  imports: [PublicationList],
  template: `
    <section class="page-head" aria-labelledby="pubs-title">
      <p class="hand" aria-hidden="true">everything, newest first</p>
      <div class="head">
        <h1 id="pubs-title" class="h1">Publications</h1>
        <div>
          <div class="metrics">
            <div><strong>{{ all().length }}</strong> works</div>
            @if (metrics().citations !== null) {
              <div><strong>{{ metrics().citations }}</strong> citations</div>
            }
            @if (metrics().hIndex !== null) {
              <div><strong class="circled">{{ metrics().hIndex }}</strong> h-index</div>
            }
          </div>
          @if (metrics().source && (metrics().citations !== null || metrics().hIndex !== null)) {
            <p class="venue">Source: {{ metrics().source }}</p>
          }
        </div>
      </div>
    </section>
    <section aria-labelledby="list-title">
      <h2 id="list-title" class="visually-hidden">All works</h2>
      <div class="tabs" role="group" aria-label="Filter by topic">
        @for (t of tabs(); track t.id) {
          <button type="button" [attr.aria-pressed]="topic() === t.id" (click)="chosen.set(t.id)">{{ t.label }} ({{ t.count }})</button>
        }
      </div>
      <div class="sheet">
        <app-publication-list [items]="shown()" [ownerName]="name()" [showBibtex]="true" />
      </div>
    </section>
  `,
  styles: `
    .page-head { padding-bottom: 32px; }
    .head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 24px; }
    .tabs { display: flex; gap: 6px; padding: 6px 6px 0; margin: 0 -6px; overflow-x: auto; }
    .tabs button {
      flex: 0 0 auto; min-height: 44px; padding: 10px 16px; border: 2px solid var(--ink); border-bottom: 0; border-radius: 10px 10px 0 0;
      background: var(--white); color: var(--ink); font: 700 17px/1.2 var(--font-head); cursor: pointer;
    }
    .tabs button:hover { background: var(--lilac); }
    .tabs button[aria-pressed='true'] { background: var(--marker); }
    .tabs button:focus-visible { outline-offset: -5px; }
    @media (max-width: 700px) {
      .head { flex-direction: column; align-items: flex-start; gap: 16px; }
      .tabs button { padding-inline: 12px; font-size: 16px; }
    }
  `,
})
export class Publications {
  private readonly content = inject(ContentStore).content
  protected readonly name = computed(() => this.content().profile.name)
  protected readonly metrics = computed(() => this.content().metrics)
  protected readonly all = computed(() => sortPublications(this.content().publications))
  protected readonly tabs = computed(() => topicTabs(this.all(), this.content().topics))
  protected readonly chosen = signal('all')
  /** The chosen topic, or all of them if it is no longer there. */
  protected readonly topic = computed(() => (this.tabs().some(t => t.id === this.chosen()) ? this.chosen() : 'all'))
  protected readonly shown = computed(() => filterByTopic(this.all(), this.topic()))

  constructor() {
    inject(SeoService).set({
      title: `Publications – ${this.name()}`,
      description: `Publications by ${this.name()} on explainable AI, anomaly explanation, federated learning and applied deep learning.`,
      path: '/publications/',
    })
  }
}
