import type { Supervision } from '../../lib/content'
import type { Field } from './fields'
import { Component, computed, inject } from '@angular/core'
import { ContentStore } from '../core/content-store'
import { CollectionView } from './collection-view'
import { CONFIGS } from './configs'
import { DocumentView } from './document-view'

type Value = Record<string, unknown>

@Component({
  selector: 'app-profile-view',
  imports: [DocumentView],
  template: `
    <h1 class="h2">Profile</h1>
    <app-document-view doc="profile" [fields]="fields" />
    <section class="card" aria-labelledby="files-title">
      <h2 id="files-title" class="h3">Photo and CV</h2>
      <p>To replace one of them, upload a file with the same name on GitHub. The site updates a few minutes later.</p>
      <div class="flow">
        @if (profile().portraitPath) { <img [src]="profile().portraitPath" alt="Your current photo" width="120" height="146"> }
        <ul>
          <li><a href="https://github.com/simona-nistico/simona-nistico.github.io/tree/main/public/images">Folder of the photo on GitHub</a></li>
          @if (profile().cvPath) { <li><a [href]="profile().cvPath" target="_blank">Your current CV</a></li> }
          <li><a href="https://github.com/simona-nistico/simona-nistico.github.io/tree/main/public/cv">Folder of the CV on GitHub</a></li>
        </ul>
      </div>
    </section>
  `,
  styles: `
    :host, section { display: grid; gap: 24px; }
    img { object-fit: cover; border: 2px solid var(--ink); }
    ul { margin: 0; padding-left: 20px; }
    li { padding: 8px 0; }
  `,
})
export class ProfileView {
  protected readonly profile = computed(() => this.all().profile)
  private readonly all = inject(ContentStore).all
  protected readonly fields: Field[] = [
    { name: 'name', label: 'Name', kind: 'text', required: true },
    { name: 'siteTitle', label: 'Title of the site', kind: 'text', required: true },
    { name: 'role', label: 'Role', kind: 'text' },
    { name: 'department', label: 'Department', kind: 'text' },
    { name: 'university', label: 'University', kind: 'text' },
    { name: 'lab', label: 'Lab', kind: 'text' },
    { name: 'heroNote', label: 'Handwritten greeting', kind: 'text' },
    { name: 'headline', label: 'Headline', kind: 'text', required: true },
    { name: 'intro', label: 'Introduction', kind: 'textarea', required: true },
    { name: 'highlights', label: 'Words to highlight in the introduction', kind: 'lines', help: 'One per line, written as in the introduction.' },
    { name: 'collab.title', label: 'Collaboration box, title', kind: 'text' },
    { name: 'collab.text', label: 'Collaboration box, text', kind: 'textarea' },
    { name: 'links.email', label: 'Email', kind: 'text', required: true },
    { name: 'links.scholar', label: 'Google Scholar', kind: 'url' },
    { name: 'links.researchgate', label: 'ResearchGate', kind: 'url' },
    { name: 'links.dblp', label: 'DBLP', kind: 'url' },
    { name: 'links.scopus', label: 'Scopus', kind: 'url' },
    { name: 'links.orcid', label: 'ORCID', kind: 'url' },
    { name: 'links.linkedin', label: 'LinkedIn', kind: 'url' },
    { name: 'portraitPath', label: 'Path of the photo', kind: 'url' },
    { name: 'cvPath', label: 'Path of the CV', kind: 'url' },
  ]
}

@Component({
  selector: 'app-metrics-view',
  imports: [DocumentView],
  template: `
    <h1 class="h2">Metrics</h1>
    <p>Shown at the top of the Publications page. A number left empty is not shown.</p>
    <app-document-view doc="metrics" [fields]="fields" [finish]="dated" />
    @if (updatedAt()) { <p class="venue">Last updated on {{ updatedAt() }}</p> }
  `,
  styles: `:host { display: grid; gap: 24px; }`,
})
export class MetricsView {
  private readonly all = inject(ContentStore).all
  protected readonly updatedAt = computed(() => this.all().metrics.updatedAt)
  protected readonly fields: Field[] = [
    { name: 'citations', label: 'Citations', kind: 'number' },
    { name: 'hIndex', label: 'h-index', kind: 'number' },
    { name: 'source', label: 'Source', kind: 'text', help: 'For example Google Scholar.' },
  ]

  protected readonly dated = (v: Value): Value => ({ ...v, updatedAt: new Date().toLocaleDateString('sv-SE') })
}

@Component({
  selector: 'app-teaching-view',
  imports: [CollectionView, DocumentView],
  template: `
    <h1 class="h2">Teaching</h1>
    <section>
      <h2 class="h3">Thesis supervision</h2>
      <app-document-view doc="supervision" [fields]="fields" [prepare]="toLines" [finish]="fromLines" />
    </section>
    <app-collection-view [config]="theses" />
    <app-collection-view [config]="courses" />
  `,
  styles: `:host { display: grid; gap: 40px; } section { display: grid; gap: 16px; }`,
})
export class TeachingView {
  protected readonly theses = CONFIGS.theses
  protected readonly courses = CONFIGS.courses
  protected readonly fields: Field[] = [
    { name: 'bachelor', label: 'Bachelor\'s theses', kind: 'text', help: 'A number, or something like 10+.' },
    { name: 'master', label: 'Master\'s theses', kind: 'text' },
    { name: 'phd', label: 'PhD students', kind: 'lines', help: 'One per line: name | topic | years. Topic and years can be left out.' },
  ]

  protected readonly toLines = (v: object): object => ({
    ...v,
    phd: (v as Supervision).phd.map(p => [p.name, p.topic, p.years].join(' | ').replace(/[ |]+$/, '')),
  })

  protected readonly fromLines = (v: Value): Value => ({
    ...v,
    phd: (v.phd as string[]).map((line) => {
      const [name = '', topic = '', years = ''] = line.split('|').map(s => s.trim())
      return { name, topic, years }
    }),
  })
}
