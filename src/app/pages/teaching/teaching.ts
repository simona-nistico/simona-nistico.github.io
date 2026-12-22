import { Component, computed, inject } from '@angular/core'
import { RouterLink } from '@angular/router'
import { sortCourses, thesisLevel } from '../../../lib/view'
import { ContentStore } from '../../core/content-store'
import { SeoService } from '../../core/seo.service'
import { CollabBox } from '../../shared/collab-box'

@Component({
  selector: 'app-teaching',
  imports: [CollabBox, RouterLink],
  template: `
    <section class="page-head" aria-labelledby="teaching-title">
      <p class="hand" aria-hidden="true">what I teach, and with whom</p>
      <h1 id="teaching-title" class="h1">Teaching</h1>
      <p class="lead">Courses at the {{ profile().university }} and the theses I supervise.</p>
    </section>
    @if (supervision().phd.length) {
      <section class="section" aria-labelledby="phd-title">
        <div class="section-head"><h2 id="phd-title" class="h2">PhD co-supervision</h2></div>
        <div class="flow">
          @for (p of supervision().phd; track $index) {
            <article class="sticky">
              <strong>{{ p.name }}</strong>
              @if (p.topic) { <p>{{ p.topic }}</p> }
              @if (p.years) { <p class="venue">{{ p.years }}</p> }
            </article>
          }
        </div>
      </section>
    }
    @if (supervision().bachelor || supervision().master) {
      <section class="section" aria-labelledby="theses-title">
        <div class="section-head"><h2 id="theses-title" class="h2">Thesis supervision</h2></div>
        <div class="metrics">
          @if (supervision().bachelor) { <div><strong>{{ supervision().bachelor }}</strong> bachelor's theses</div> }
          @if (supervision().master) { <div><strong>{{ supervision().master }}</strong> master's theses</div> }
        </div>
        @if (theses().length) {
          <p class="invite">Interested in being supervised? <a [routerLink]="[]" fragment="topics-title">Take a look at the available topics</a>.</p>
        }
      </section>
    }
    @if (courses().length) {
      <section class="section" aria-labelledby="courses-title">
        <div class="section-head"><h2 id="courses-title" class="h2">Courses</h2></div>
        <div class="sheet">
          @for (c of courses(); track c.id) {
            <article class="row course">
              <div class="years">
                @for (y of c.academicYears; track y) { <span>{{ y }}</span> }
              </div>
              <div class="about">
                <h3>
                  @if (c.url) { <a [href]="c.url">{{ c.name }}</a> } @else { {{ c.name }} }
                </h3>
                <p class="venue">{{ c.institution ? c.degree + ', ' + c.institution : c.degree }}</p>
              </div>
              <span class="role" [class.lead-role]="c.role === 'Teacher'">{{ c.role === 'Teacher' ? 'Teacher' : 'Teaching assistant' }}</span>
            </article>
          }
        </div>
      </section>
    }
    @if (theses().length) {
      <section class="section" aria-labelledby="topics-title">
        <div class="section-head"><h2 id="topics-title" class="h2">Available thesis topics</h2></div>
        <div class="sheet">
          @for (t of theses(); track t.id) {
            <article class="row">
              <div class="about">
                <h3>{{ t.title }}</h3>
                @if (t.description) { <p>{{ t.description }}</p> }
              </div>
              <span class="role">{{ level(t.level) }}</span>
            </article>
          }
        </div>
      </section>
    }
    <app-collab-box
      class="closing" [title]="profile().collab.title" [email]="profile().links.email"
      [text]="theses().length ? 'Interested in a thesis on these topics? Write to me.' : 'Interested in a thesis? Write to me.'"
    />
  `,
  styles: `
    .years { flex: 0 0 90px; display: flex; flex-direction: column; color: var(--pen); font: 800 20px/1.3 var(--font-head); }
    .about { flex: 1 1 420px; min-width: 0; }
    .about h3 { margin-bottom: 4px; font: 700 23px/1.25 var(--font-head); }
    .role { align-self: flex-start; padding: 4px 12px; border: 2px solid var(--ink); border-radius: 999px; font: 700 15px/1.3 var(--font-head); }
    .lead-role { background: var(--lilac); }
    .invite { margin-top: 20px; }
    .sticky { flex-grow: 0; }
    @media (max-width: 700px) {
      .course { gap: 8px; }
      .years { flex: 1 1 100%; flex-direction: row; flex-wrap: wrap; gap: 0 14px; font-size: 18px; }
      .about { flex-basis: 100%; }
      .about h3 { font-size: 20px; }
      .sticky { flex: 1 1 100%; }
    }
  `,
})
export class Teaching {
  private readonly content = inject(ContentStore).content
  protected readonly profile = computed(() => this.content().profile)
  protected readonly courses = computed(() => sortCourses(this.content().courses))
  protected readonly theses = computed(() => this.content().theses)
  protected readonly level = thesisLevel
  protected readonly supervision = computed(() => this.content().supervision)

  constructor() {
    const { name, university } = this.profile()
    inject(SeoService).set({
      title: `Teaching – ${name}`,
      description: `Courses taught by ${name} at the ${university} and supervision of bachelor's, master's and PhD theses.`,
      path: '/teaching/',
    })
  }
}
