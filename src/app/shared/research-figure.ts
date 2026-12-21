import { Component, computed, input } from '@angular/core'
import { Research } from '../../lib/content'
import { AnomaliesSketch } from './sketches/anomalies'
import { AudioSketch } from './sketches/audio'
import { ExplainModelsSketch } from './sketches/explain-models'
import { FederatedSketch } from './sketches/federated'

/** The picture of a research line: its own image if there is one, else the hand-drawn sketch. */
@Component({
  selector: 'app-research-figure',
  imports: [AnomaliesSketch, AudioSketch, ExplainModelsSketch, FederatedSketch],
  template: `
    @if (item().imagePath) {
      <img [src]="item().imagePath" [alt]="item().title" loading="lazy">
    } @else {
      @switch (item().illustration) {
        @case ('explain-models') { <app-sketch-explain-models /> }
        @case ('anomalies') { <app-sketch-anomalies /> }
        @case ('federated') { <app-sketch-federated /> }
        @case ('audio') { <app-sketch-audio /> }
      }
    }
  `,
  styles: `
    :host { display: block; overflow: hidden; border: 2px solid var(--ink); background: var(--paper); }
    :host(.empty) { display: none; }
    :host > * { display: block; height: 100%; }
    img { width: 100%; height: 100%; object-fit: cover; }
  `,
  host: { '[class.empty]': 'empty()' },
})
export class ResearchFigure {
  readonly item = input.required<Research>()
  protected readonly empty = computed(() => !this.item().imagePath && !this.item().illustration)
}
