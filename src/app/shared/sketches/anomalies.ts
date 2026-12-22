import { Component } from '@angular/core'

@Component({
  selector: 'app-sketch-anomalies',
  template: `
    <svg viewBox="0 0 320 180" role="img" aria-label="Sketch: a cluster of points and one outlier, with an arrow showing the change that would make it normal">
    <defs>
    <filter id="rough-anomalies">
    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="7"/>
    <feDisplacementMap in="SourceGraphic" scale="3"/>
    </filter>
    </defs>
    <g filter="url(#rough-anomalies)" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round" fill="var(--lilac)">
    <circle cx="70" cy="110" r="7"/>
    <circle cx="92" cy="96" r="7"/>
    <circle cx="100" cy="124" r="7"/>
    <circle cx="76" cy="136" r="7"/>
    <circle cx="118" cy="106" r="7"/>
    <circle cx="56" cy="92" r="7"/>
    <circle cx="110" cy="146" r="7"/>
    <circle cx="130" cy="130" r="7"/>
    <circle cx="250" cy="52" r="8" fill="var(--marker)"/>
    <path d="M250 52 m-22 0 a22 18 0 1 0 44 0 a22 18 0 1 0 -44 0" fill="none"/>
    <path d="M226 66 Q190 96 146 108 M146 108 L158 98 M146 108 L160 114" fill="none" stroke-dasharray="6 6"/>
    </g>
    <g font-family="Caveat, cursive" font-weight="700" fill="var(--pen)">
    <text x="196" y="150" font-size="26">what if…?</text>
    <text x="226" y="24" font-size="22">odd one</text>
    </g>
    </svg>
  `,
  styles: `svg { display: block; width: 100%; height: 100%; }`,
})
export class AnomaliesSketch {}
