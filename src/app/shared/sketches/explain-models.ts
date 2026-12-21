import { Component } from '@angular/core'

@Component({
  selector: 'app-sketch-explain-models',
  template: `
    <svg viewBox="0 0 480 300" role="img" aria-label="Sketch: a sentence goes into a model, which answers positive; the words that drove the answer are highlighted">
    <defs>
    <filter id="rough-explain-models">
    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="3"/>
    <feDisplacementMap in="SourceGraphic" scale="3"/>
    </filter>
    </defs>
    <g filter="url(#rough-explain-models)" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M58 70 L150 68" stroke="var(--marker)" stroke-width="18" opacity=".9"/>
    <path d="M180 110 L246 109" stroke="var(--marker)" stroke-width="18" opacity=".9"/>
    <path d="M92 110 L170 111" stroke="var(--lilac)" stroke-width="18"/>
    <path d="M30 40 Q150 34 268 42 L266 140 Q150 146 32 138 Z"/>
    <path d="M290 90 Q318 86 340 92 M330 82 L342 92 L330 101"/>
    <path d="M360 48 Q410 40 452 50 L448 140 Q400 148 362 138 Z" fill="var(--lilac)"/>
    <path d="M378 74 Q392 66 404 76 Q414 88 428 78 M380 110 Q396 100 410 112 Q422 122 436 110"/>
    <path d="M150 150 Q120 200 96 214 M96 214 L110 214 M96 214 L100 200"/>
    <path d="M214 118 Q236 190 250 214 M250 214 L240 204 M250 214 L254 200"/>
    </g>
    <g font-family="Caveat, cursive" font-weight="700" fill="var(--ink)">
    <text x="46" y="78" font-size="25">the plot was</text>
    <text x="44" y="118" font-size="23">truly</text>
    <text x="94" y="118" font-size="23">gripping,</text>
    <text x="182" y="118" font-size="23">loved it</text>
    <text x="385" y="100" font-size="22">model</text>
    <text x="364" y="182" font-size="30" fill="var(--pen)">positive</text>
    <text x="56" y="250" font-size="28" fill="var(--pen)">why? these words</text>
    <text x="70" y="280" font-size="28" fill="var(--pen)">pushed it there</text>
    </g>
    </svg>
  `,
  styles: `svg { display: block; width: 100%; height: 100%; }`,
})
export class ExplainModelsSketch {}
