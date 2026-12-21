import { Component, computed, inject, OnDestroy } from '@angular/core'
import { PaletteId } from '../../lib/content'
import { PALETTES } from '../../lib/theme'
import { ContentGateway } from '../core/content-gateway'
import { ContentStore } from '../core/content-store'
import { ThemeService } from '../core/theme.service'
import { SaveStatus, SaveTask } from './save-task'

@Component({
  selector: 'app-theme-view',
  imports: [SaveStatus],
  template: `
    <h1 class="h2">Theme</h1>
    <p>Choose a set of colours: this page shows it at once, visitors see it after you save.</p>
    <fieldset>
      <legend class="visually-hidden">Colours</legend>
      @for (p of palettes; track p.id) {
        <label class="card">
          <input type="radio" name="palette" [value]="p.id" [checked]="chosen() === p.id" (change)="theme.preview.set(p.id); task.clear()">
          <span>{{ p.label }}</span>
          @for (c of p.colours; track $index) { <i [style.background]="c"></i> }
        </label>
      }
    </fieldset>
    <button type="button" class="btn btn-primary" [disabled]="task.busy()" (click)="save()">{{ task.busy() ? 'Saving…' : 'Save' }}</button>
    <app-save-status [task]="task" />
  `,
  styles: `
    :host { display: grid; gap: 24px; justify-items: start; }
    fieldset { display: flex; flex-wrap: wrap; gap: 16px; margin: 0; padding: 0; border: 0; }
    label { display: flex; align-items: center; gap: 10px; padding: 14px 18px; font: 700 18px/1.2 var(--font-head); cursor: pointer; }
    label:has(:checked) { background: var(--lilac); }
    label:has(:focus-visible) { outline: 3px solid var(--pen); outline-offset: 3px; }
    input { width: 22px; height: 22px; margin: 0; accent-color: var(--pen); }
    i { width: 24px; height: 24px; border: 2px solid var(--ink); border-radius: 50%; }
  `,
})
export class ThemeView implements OnDestroy {
  private readonly gateway = inject(ContentGateway)
  private readonly all = inject(ContentStore).all
  protected readonly theme = inject(ThemeService)
  protected readonly task = new SaveTask()
  protected readonly palettes = Object.entries(PALETTES).map(([id, p]) => ({ id: id as PaletteId, label: p.label, colours: Object.values(p.tokens) }))
  protected readonly chosen = computed(() => this.theme.preview() ?? this.all().theme.palette)

  protected async save(): Promise<void> {
    const palette = this.chosen()
    await this.task.run(() => this.gateway.save('site/theme', { palette, tokens: PALETTES[palette].tokens }))
  }

  ngOnDestroy(): void { this.theme.preview.set(null) }
}
