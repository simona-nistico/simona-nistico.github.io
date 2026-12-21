import { Component } from '@angular/core'

@Component({
  selector: 'app-sketch-federated',
  template: `
    <svg viewBox="0 0 320 180" role="img" aria-label="Sketch: three clients with different kinds of data send updates to a shared model; one update is blocked by a shield">
    <defs>
    <filter id="rough-federated">
    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="11"/>
    <feDisplacementMap in="SourceGraphic" scale="3"/>
    </filter>
    </defs>
    <g filter="url(#rough-federated)" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M126 22 Q160 12 194 22 Q210 40 194 58 Q160 66 126 58 Q110 40 126 22 Z" fill="var(--lilac)"/>
    <path d="M24 118 L84 118 L84 158 L24 158 Z" fill="var(--white)"/>
    <path d="M130 124 L190 124 L190 164 L130 164 Z" fill="var(--white)"/>
    <path d="M236 118 L296 118 L296 158 L236 158 Z" fill="var(--white)"/>
    <path d="M54 116 Q80 84 128 60"/>
    <path d="M160 122 L160 66"/>
    <path d="M266 116 Q240 84 196 60" stroke-dasharray="6 6"/>
    <path d="M222 76 L240 70 L256 76 Q256 96 240 104 Q224 96 222 76 Z" fill="var(--marker)"/>
    <circle cx="40" cy="138" r="4" fill="var(--ink)"/>
    <circle cx="54" cy="132" r="4" fill="var(--ink)"/>
    <circle cx="66" cy="144" r="4" fill="var(--ink)"/>
    <path d="M146 150 L152 138 L158 150 Z M168 150 L174 138 L180 150 Z" fill="var(--ink)"/>
    <path d="M250 132 h8 v8 h-8 Z M268 142 h8 v8 h-8 Z" fill="var(--ink)"/>
    </g>
    <g font-family="Caveat, cursive" font-weight="700" fill="var(--pen)">
    <text x="146" y="46" font-size="22">model</text>
    <text x="16" y="60" font-size="24">non-IID</text>
    <text x="262" y="78" font-size="22">nope</text>
    </g>
    </svg>
  `,
  styles: `svg { display: block; width: 100%; height: 100%; }`,
})
export class FederatedSketch {}
