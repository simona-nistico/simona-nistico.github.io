import type { Field } from './fields'
import { Component, computed, inject, input, signal, viewChild } from '@angular/core'
import { ContentGateway } from '../core/content-gateway'
import { ContentStore } from '../core/content-store'
import { EntityConfig } from './configs'
import { EntityForm } from './entity-form'
import { SaveStatus, SaveTask } from './save-task'
import { UnsavedChanges } from './unsaved'

type Entry = Record<string, unknown> & { id: string }

const EMPTY: Record<Field['kind'], unknown> = { text: '', textarea: '', date: '', url: '', number: null, checkbox: false, lines: [], years: [], select: '' }
const simple = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** List, search, forms and deletion for the entries of one collection. */
@Component({
  selector: 'app-collection-view',
  imports: [EntityForm, SaveStatus],
  template: `
    <section [attr.aria-label]="config().title">
      <div class="top">
        @if (heading()) { <h2 class="h3">{{ config().title }}</h2> }
        @if (!adding()) { <button type="button" class="btn" (click)="add()">New {{ config().singular }}</button> }
      </div>
      @if (config().help) { <p>{{ config().help }}</p> }
      @if (adding(); as entry) {
        <div class="card">
          <h3 class="h3">New {{ config().singular }}</h3>
          <app-entity-form #addForm [fields]="fields()" [value]="entry" [save]="saver(entry.id)" (saved)="added()" />
          <button type="button" class="btn" (click)="closeNew()">Close</button>
        </div>
      }
      @if (config().search) {
        <label class="search">Search <input type="search" #q (input)="query.set(q.value)"></label>
      }
      <app-save-status [task]="outcome" />
      <div class="sheet">
        @for (e of shown(); track e.id) {
          <div class="row" data-entry>
            <div class="what">
              <strong>{{ config().summary(e) }}</strong>
              @if (config().detail?.(e); as d) { <span class="venue">{{ d }}</span> }
            </div>
            <button type="button" class="btn" [attr.aria-expanded]="editing() === e.id" (click)="toggle(e.id)">{{ editing() === e.id ? 'Close' : 'Edit' }}</button>
            <button type="button" class="btn" (click)="outcome.clear(); deleting.set(e.id)">Delete</button>
            @if (deleting() === e.id) {
              <div class="wide" role="group" aria-label="Confirm the deletion">
                @if (config().keep?.(e, all()); as reason) {
                  <p>{{ reason }}</p>
                  <button type="button" class="btn" (click)="deleting.set(null)">OK</button>
                } @else {
                  <p>Delete “{{ config().summary(e) }}”? This cannot be undone.</p>
                  <button type="button" class="btn" (click)="deleting.set(null)">Keep it</button>
                  <button type="button" class="btn danger" [disabled]="outcome.busy()" (click)="remove(e.id)">Yes, delete</button>
                }
              </div>
            }
            @if (editing() === e.id) {
              <div class="wide"><app-entity-form #editForm [fields]="fields()" [value]="e" [save]="saver(e.id)" /></div>
            }
          </div>
        } @empty {
          <p class="row">{{ query() ? 'Nothing matches this search.' : 'Nothing here yet. This section is not shown on the site until you add something.' }}</p>
        }
      </div>
    </section>
  `,
  styles: `
    section { display: grid; gap: 16px; }
    .top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
    .row { align-items: center; gap: 12px; padding: 14px 0; }
    .what { flex: 1 1 300px; min-width: 0; display: grid; overflow-wrap: anywhere; }
    .wide { flex: 1 1 100%; min-width: 0; padding: 12px 0; }
    .wide > .btn { margin: 12px 12px 0 0; }
    .card { display: grid; gap: 16px; }
    .card > .btn { justify-self: start; }
    .danger { border-color: #B3261E; color: #B3261E; }
    .search { display: grid; gap: 6px; max-width: 420px; font: 700 17px/1.3 var(--font-head); }
    .search input { min-height: 44px; padding: 9px 12px; border: 2px solid var(--ink); border-radius: 6px; background: var(--white); color: var(--ink); font: 400 17px var(--font-body); }
  `,
})
export class CollectionView {
  readonly config = input.required<EntityConfig>()
  /** Off when the title of the page already says it. */
  readonly heading = input(true)

  private readonly gateway = inject(ContentGateway)
  private readonly unsaved = inject(UnsavedChanges)
  private readonly addForm = viewChild<EntityForm>('addForm')
  private readonly editForm = viewChild<EntityForm>('editForm')
  protected readonly all = inject(ContentStore).all
  protected readonly query = signal('')
  protected readonly adding = signal<Entry | null>(null)
  protected readonly editing = signal<string | null>(null)
  protected readonly deleting = signal<string | null>(null)
  protected readonly outcome = new SaveTask()
  protected readonly fields = computed(() => this.config().fields)
  private readonly entries = computed(() => this.all()[this.config().collection] as unknown as Entry[])
  protected readonly shown = computed(() => {
    const { sort, search } = this.config()
    const words = simple(this.query()).split(/\s+/).filter(Boolean)
    const items = sort ? sort(this.entries()) as Entry[] : this.entries()
    return search && words.length ? items.filter(e => e.id === this.editing() || words.every(w => simple(search(e)).includes(w))) : items
  })

  protected add(): void {
    const { collection, fields } = this.config()
    const entry: Entry = { id: this.gateway.newId(collection) }
    for (const f of fields) { entry[f.name] = f.kind === 'select' && Array.isArray(f.options) ? f.options[0].value : EMPTY[f.kind] }
    if ('visible' in entry) { entry.visible = true }
    if ('order' in entry) { entry.order = Math.max(0, ...this.entries().map(e => Number(e.order))) + 1 }
    this.adding.set(entry)
  }

  /** Closes the form of a new entry once saved: typing in it again would replace what was just added. */
  protected added(): void {
    this.adding.set(null)
    this.outcome.clear()
    this.outcome.done.set('Saved')
  }

  protected closeNew(): void {
    if (this.unsaved.mayClose(this.addForm())) { this.adding.set(null) }
  }

  protected toggle(id: string): void {
    if (!this.unsaved.mayClose(this.editForm())) { return }
    this.editing.update(open => (open === id ? null : id))
  }

  /** The function a form calls to write its entry. */
  protected readonly saver = (id: string) => async (value: Record<string, unknown>): Promise<void> => {
    const { collection, exclusive } = this.config()
    const write = ({ id: entryId, ...data }: Entry): { path: string, data: object } => ({ path: `${collection}/${entryId}`, data })
    const entry = { ...value, id }
    const others = exclusive && value[exclusive] ? this.entries().filter(e => e.id !== id && e[exclusive]) : []
    if (others.length) { await this.gateway.saveMany([entry, ...others.map(e => ({ ...e, [exclusive as string]: false }))].map(write)) }
    else {
      const { path, data } = write(entry)
      await this.gateway.save(path, data)
    }
  }

  protected async remove(id: string): Promise<void> {
    if (await this.outcome.run(() => this.gateway.remove(`${this.config().collection}/${id}`), 'Deleted')) { this.deleting.set(null) }
  }
}
