import { Component } from '@angular/core'

@Component({
  selector: 'app-sketch-audio',
  template: `
    <svg viewBox="0 0 320 180" role="img" aria-label="Sketch: a coarse, stepped sound wave becomes a smooth, detailed one">
    <defs>
    <filter id="rough-audio">
    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="5"/>
    <feDisplacementMap in="SourceGraphic" scale="3"/>
    </filter>
    </defs>
    <g filter="url(#rough-audio)" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M16 96 h14 v-30 h14 v52 h14 v-40 h14 v24 h14 v-14 h14 v8"/>
    <path d="M126 92 Q146 88 164 92 M154 82 L166 92 L154 101"/>
    <path d="M178 94 Q186 52 194 94 T210 94 Q216 62 224 94 T240 94 Q246 44 254 94 T270 94 Q276 70 284 94 T304 94" stroke="var(--pen)"/>
    <path d="M176 130 L306 130" stroke="var(--marker)" stroke-width="14"/>
    </g>
    <g font-family="Caveat, cursive" font-weight="700">
    <text x="20" y="150" font-size="24" fill="var(--ink-2)">low-res</text>
    <text x="196" y="138" font-size="24" fill="var(--ink)">crisp again</text>
    </g>
    </svg>
  `,
  styles: `svg { display: block; width: 100%; height: 100%; }`,
})
export class AudioSketch {}
