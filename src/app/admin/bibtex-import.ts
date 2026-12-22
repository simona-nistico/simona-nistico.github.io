import { Component, computed, inject, signal } from '@angular/core'
import { previewImport } from '../../lib/bibtex-import'
import { ContentGateway } from '../core/content-gateway'
import { ContentStore } from '../core/content-store'
import { SaveStatus, SaveTask } from './save-task'

@Component({
  selector: 'app-bibtex-import',
  imports: [SaveStatus],
  template: `
    <section class="card" aria-labelledby="import-title">
      <h2 id="import-title" class="h3">Import BibTeX</h2>
      <label for="import-text">Entries copied from DBLP, Scholar or a publisher</label>
      <textarea id="import-text" rows="6" spellcheck="false" [value]="text()" (input)="text.set($any($event.target).value); read.set(null)"></textarea>
      <button type="button" class="btn" (click)="task.clear(); read.set(text())">Read the entries</button>
      @if (preview(); as p) {
        @if (p.error) { <p class="error" role="alert">{{ p.error }}</p> }
        @for (e of p.entries; track $index) {
          @if (e.status === 'new') {
            <div class="entry" data-import>
              <strong>{{ e.item.title }}</strong>
              <span class="venue">{{ e.item.authors.join(', ') }}. {{ e.item.venue ? e.item.venue + ', ' : '' }}{{ e.item.year }}</span>
              <label [for]="'topic-' + $index">Topic</label>
              <select [id]="'topic-' + $index" (change)="choose(e.item.id, $any($event.target).value)">
                <option value="" [selected]="!topics()[e.item.id]">Choose a topic</option>
                @for (t of all().topics; track t.id) { <option [value]="t.id" [selected]="topics()[e.item.id] === t.id">{{ t.label }}</option> }
              </select>
            </div>
          } @else {
            <div class="entry">
              <strong>{{ e.item.title }}</strong>
              <span class="venue">Already on the site: it will be skipped.</span>
            </div>
          }
        }
        @if (fresh().length) {
          <button type="button" class="btn btn-primary" [disabled]="!ready() || task.busy()" (click)="save()">
            Save {{ fresh().length }} {{ fresh().length === 1 ? 'publication' : 'publications' }}
          </button>
        }
      }
      <app-save-status [task]="task" />
    </section>
  `,
  styleUrl: './form.css',
  styles: `
    section { display: grid; gap: 8px; }
    .entry { display: grid; gap: 4px; padding: 14px 0; border-top: 1px dashed var(--dash); overflow-wrap: anywhere; }
    select { max-width: 420px; }
  `,
})
export class BibtexImport {
  private readonly gateway = inject(ContentGateway)
  protected readonly all = inject(ContentStore).all
  protected readonly task = new SaveTask()
  protected readonly text = signal('')
  /** The text being previewed; null while it is being edited. */
  protected readonly read = signal<string | null>(null)
  protected readonly topics = signal<Record<string, string>>({})
  protected readonly preview = computed(() => {
    const text = this.read()
    return text === null ? null : previewImport(text, this.all().publications)
  })

  protected readonly fresh = computed(() => this.preview()?.entries.filter(e => e.status === 'new').map(e => e.item) ?? [])
  protected readonly ready = computed(() => this.fresh().every(p => this.topics()[p.id]))

  protected choose(id: string, topic: string): void {
    this.topics.update(t => ({ ...t, [id]: topic }))
  }

  protected async save(): Promise<void> {
    const writes = this.fresh().map(({ id, ...data }) => ({ path: `publications/${id}`, data: { ...data, topic: this.topics()[id] } }))
    if (await this.task.run(() => this.gateway.saveMany(writes))) {
      this.text.set('')
      this.read.set(null)
      this.topics.set({})
    }
  }
}
