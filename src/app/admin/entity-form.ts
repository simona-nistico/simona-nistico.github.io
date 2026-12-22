import { Component, computed, effect, ElementRef, inject, input, OnDestroy, output, signal, untracked } from '@angular/core'
import { ContentStore } from '../core/content-store'
import { Draft, Field, fromDraft, toDraft } from './fields'
import { SaveStatus, SaveTask } from './save-task'
import { UnsavedChanges } from './unsaved'

let forms = 0

@Component({
  selector: 'app-entity-form',
  imports: [SaveStatus],
  template: `
    <form novalidate (submit)="$event.preventDefault(); submit()">
      @for (f of fields(); track f.name) {
        @let id = prefix + f.name;
        @let error = errors()[f.name];
        @let described = (error ? id + '-error ' : '') + (f.help ? id + '-help' : '');
        <div class="field" [class.check]="f.kind === 'checkbox'">
          @if (f.kind !== 'checkbox') { <label [for]="id">{{ f.label }}{{ f.required ? ' (required)' : '' }}</label> }
          @switch (f.kind) {
            @case ('checkbox') {
              <input
                type="checkbox" [id]="id" [attr.data-field]="f.name" [checked]="draft()[f.name]"
                [attr.aria-describedby]="described || null" (change)="set(f.name, $any($event.target).checked)"
              >
              <label [for]="id">{{ f.label }}</label>
            }
            @case ('select') {
              <select [id]="id" [attr.data-field]="f.name" [attr.aria-describedby]="described || null" (change)="set(f.name, $any($event.target).value)">
                @for (o of options(f); track o.value) {
                  <option [value]="o.value" [selected]="draft()[f.name] === o.value">{{ o.label }}</option>
                }
              </select>
            }
            @case ('textarea') {
              <textarea
                rows="5" [id]="id" [attr.data-field]="f.name" [value]="draft()[f.name]" [attr.aria-invalid]="error ? 'true' : null"
                [attr.aria-describedby]="described || null" (input)="set(f.name, $any($event.target).value)"
              ></textarea>
            }
            @case ('lines') {
              <textarea
                rows="4" [id]="id" [attr.data-field]="f.name" [value]="draft()[f.name]" [attr.aria-invalid]="error ? 'true' : null"
                [attr.aria-describedby]="described || null" (input)="set(f.name, $any($event.target).value)"
              ></textarea>
            }
            @default {
              <input
                [type]="f.kind === 'date' ? 'date' : 'text'" [attr.inputmode]="f.kind === 'number' ? 'numeric' : null"
                [id]="id" [attr.data-field]="f.name" [value]="draft()[f.name]" [attr.aria-invalid]="error ? 'true' : null"
                [attr.aria-describedby]="described || null" (input)="set(f.name, $any($event.target).value)"
              >
            }
          }
          @if (error) { <p class="error" [id]="id + '-error'">{{ error }}</p> }
          @if (f.help) { <p class="help" [id]="id + '-help'">{{ f.help }}</p> }
        </div>
      }
      <button type="submit" class="btn btn-primary" [disabled]="task.busy()">{{ task.busy() ? 'Saving…' : 'Save' }}</button>
    </form>
    <app-save-status [task]="task" />
  `,
  styleUrl: './form.css',
  styles: `
    :host { display: grid; gap: 12px; }
    .field { display: grid; gap: 6px; }
    .check { display: grid; grid-template-columns: auto 1fr; margin-top: 8px; }
    .check .help { grid-column: 2; }
  `,
})
export class EntityForm implements OnDestroy {
  readonly fields = input.required<Field[]>()
  readonly value = input.required<object>()
  readonly save = input.required<(value: Record<string, unknown>) => Promise<void>>()
  /** Everything typed so far has been written. */
  readonly saved = output()

  private readonly topics = inject(ContentStore).all
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  protected readonly task = new SaveTask()
  protected readonly prefix = `form${forms++}-`
  protected readonly draft = signal<Draft>({})
  protected readonly errors = signal<Record<string, string>>({})
  private readonly dirty = signal(false)
  private readonly unsaved = inject(UnsavedChanges)
  private readonly topicOptions = computed(() => [{ value: '', label: 'No topic' }, ...this.topics().topics.map(t => ({ value: t.id, label: t.label }))])

  constructor() {
    // Updates from the database never replace what is being typed.
    effect(() => {
      const draft = toDraft(this.fields(), this.value())
      if (!untracked(this.dirty)) { this.draft.set(draft) }
    })
  }

  protected options(f: Field): { value: string, label: string }[] {
    if (f.kind !== 'select') { return [] }
    return f.options === 'topics' ? this.topicOptions() : f.options
  }

  protected set(name: string, value: string | boolean): void {
    this.draft.update(d => ({ ...d, [name]: value }))
    this.setDirty(true)
    this.task.done.set('')
  }

  protected async submit(): Promise<void> {
    const typed = this.draft()
    const { value, errors } = fromDraft(this.fields(), typed, this.value())
    this.errors.set(errors)
    const [firstWrong] = Object.keys(errors)
    if (firstWrong) {
      this.task.clear()
      this.host.querySelector<HTMLElement>(`[data-field="${firstWrong}"]`)?.focus()
      return
    }
    const saved = await this.task.run(() => this.save()(value))
    // What was typed while saving is still to be saved.
    if (saved && this.draft() === typed) {
      this.setDirty(false)
      this.saved.emit()
    }
  }

  private setDirty(dirty: boolean): void {
    this.dirty.set(dirty)
    this.unsaved.mark(this, dirty)
  }

  ngOnDestroy(): void { this.unsaved.mark(this, false) }
}
