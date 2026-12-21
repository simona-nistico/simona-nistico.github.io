import { Component, computed, inject } from '@angular/core'
import { Workshop } from '../../../lib/content'
import { monthYear } from '../../../lib/view'
import { ContentStore } from '../../core/content-store'
import { SeoService } from '../../core/seo.service'
import { CollabBox } from '../../shared/collab-box'
import { NoteLink } from '../../shared/note-link'

@Component({
  selector: 'app-service',
  imports: [CollabBox, NoteLink],
  template: `
    <section class="page-head" aria-labelledby="service-title">
      <p class="hand" aria-hidden="true">the work behind the papers</p>
      <h1 id="service-title" class="h1">Service</h1>
      <p class="lead">Organising workshops, selecting papers for conferences and reviewing for journals: how I contribute to the research community.</p>
    </section>
    @if (content().workshops.length) {
      <section class="section" aria-labelledby="org-title">
        <div class="section-head"><h2 id="org-title" class="h2">Workshop organisation</h2></div>
        <div class="flow">
          @for (w of content().workshops; track w.id) {
            <article class="card workshop">
              <p class="when">{{ monthYear(w.date) }}</p>
              <h3 class="h3">{{ w.title }}</h3>
              <p class="about">{{ about(w) }}</p>
              <app-note-link [url]="w.url" [label]="w.urlLabel || 'Workshop website'" />
            </article>
          }
        </div>
      </section>
    }
    @if (committees().length) {
      <section class="section" aria-labelledby="pc-title">
        <div class="section-head"><h2 id="pc-title" class="h2">Programme committees</h2></div>
        <div class="sheet">
          @for (c of committees(); track c.id) {
            <div class="row committee"><h3>{{ c.venue }}</h3>&ngsp;<span>{{ c.years }}</span></div>
          }
        </div>
      </section>
    }
    @if (content().reviewing.length) {
      <section class="section" aria-labelledby="rev-title">
        <div class="section-head"><h2 id="rev-title" class="h2">Reviewing for journals</h2></div>
        <div class="flow">
          @for (r of content().reviewing; track r.id) {
            <p class="sticky">{{ r.publisher ? r.journal + ', ' + r.publisher : r.journal }}</p>
          }
        </div>
      </section>
    }
    <app-collab-box
      class="closing" [title]="content().profile.collab.title" [email]="content().profile.links.email"
      text="Organising a workshop or looking for reviewers on explainable and trustworthy AI? Write to me."
    />
  `,
  styles: `
    .flow { gap: 28px; }
    .workshop { flex: 1 1 320px; box-shadow: 8px 8px 0 var(--lilac-shadow); }
    .workshop h3 { margin-bottom: 10px; }
    .about { font-size: 17px; }
    .committee h3 { flex: 1 1 480px; min-width: 0; font: 700 23px/1.25 var(--font-head); }
    .committee span { color: var(--pen); font: 800 20px/1.4 var(--font-head); }
    @media (max-width: 700px) { .workshop, .committee h3 { flex-basis: 100%; } }
  `,
})
export class Service {
  protected readonly content = inject(ContentStore).content
  protected readonly committees = computed(() => this.content().committees.map(c => ({ ...c, years: [...c.years].sort().join(', ') })))
  protected readonly monthYear = monthYear

  constructor() {
    const { name } = this.content().profile
    inject(SeoService).set({
      title: `Service – ${name}`,
      description: `Workshops organised, programme committees and journal reviewing by ${name}, researcher in explainable and trustworthy AI.`,
      path: '/service/',
    })
  }

  protected about(w: Workshop): string {
    return w.role ? `${w.description} ${w.role}.` : w.description
  }
}
