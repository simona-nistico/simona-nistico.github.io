# Portale "Quaderno" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rifare il sito di Simona Nisticò nello stile "Quaderno" con Angular, contenuti modificabili da un'area admin su Firebase, pubblicazione su GitHub Pages.

**Architecture:** Il build scrive i contenuti in `src/generated/content.json` (da Firestore, oppure da `src/data/seed.json`) e Angular prerenderizza le quattro pagine pubbliche con quei dati. Nel browser la stessa copia fa da stato iniziale; poi il sito carica Firestore in modo differito e ascolta le modifiche. La logica pura sta in `src/lib` (senza Angular), le pagine in `src/app`.

**Tech Stack:** Angular 22 (standalone, signals, senza zone.js), Firebase JS SDK 12 (Firestore, Auth), TypeScript 6, vitest 5, pnpm, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-19-quaderno-angular-firebase-design.md`

**Riferimenti visivi:** `docs/design/quaderno/` contiene il mock-up approvato (`Main`, `Publications`, `Service` in `.dc.html`) e la bozza con i token. Per misure, colori, testi inglesi e SVG valgono questi file. Le parti `sc-for`, `x-dc` e `DCLogic` sono del formato del mock-up e non si copiano.

## Differenze dalla spec, da approvare

- **Firebase SDK al posto di AngularFire.** AngularFire è fermo alla 21.0.0 e richiede Angular 21 e TypeScript < 6. La spec chiede l'ultimo Angular stabile, quindi si usa direttamente l'SDK ufficiale di Firebase, dietro un piccolo servizio. Le funzioni non cambiano.
- **Un deploy non pubblica mai dati vecchi.** Se Firestore è configurato ma non risponde, il build di deploy si ferma e resta online la versione precedente. I dati di riserva si usano nei build locali e finché Firebase non è configurato.
- **Niente skeleton nelle pagine pubbliche.** I contenuti sono già nella pagina, quindi non c'è un'attesa da mostrare. Lo stato di caricamento resta nell'admin.
- **Google Analytics non viene riportato.** Il sito attuale lo carica senza banner di consenso. La spec non ne parla; si può aggiungere in seguito con il consenso.

## Global Constraints

- Branch `quaderno`; commit locali per percorso; **mai push, PR o pubblicazione** finché Simona non lo chiede.
- Non toccare `.git/config` né il token nel remote, e non riportarne mai il valore.
- Versioni esatte, pubblicate da almeno due settimane: `@angular/{core,common,compiler,compiler-cli,forms,platform-browser,platform-server,router}` 22.3.2; `@angular/{cli,build,ssr}` 22.3.0; `firebase` 12.19.0; `typescript` 6.0.3; `rxjs` 7.8.2; `vitest` 5.1.2; `jsdom` 31.0.1; `tsx` 4.23.15; `node-html-parser` 9.0.7; `@orcid/bibtex-parse-js` 0.0.25; `@lhci/cli` 0.16.1.
- Node 22.23 (`export PATH=/Users/simonanistico/.nvm/versions/node/v22.23.5/bin:$PATH`), pnpm.
- Sito in inglese, `lang="en"`. Indirizzo `https://simona-nistico.github.io/`.
- Niente sezioni numerate, titoli in stile commento, emoji, Angular Material, gradienti decorativi, contenuti inventati, segnaposto `[...]` nelle pagine.
- Cerchio rosso solo sull'h-index. Foto profilo una sola volta in homepage. Pillole dei profili solo in homepage.
- Lighthouse mobile ≥ 90 in tutte le categorie; contrasto ≥ 4,5:1; aree di tocco ≥ 44 px; focus visibile; una sola `h1` per pagina.
- Niente Java, emulatore o Firebase CLI: le prove che richiedono Firebase si fanno sul progetto vero, quando Simona lo avrà creato.
- Nessun segreto nel repository. La configurazione web di Firebase non è un segreto.
- I controlli indipendenti (`test:logic`, `test:ui`, `typecheck`) si lanciano in parallelo. Lighthouse gira da solo, perché misura le prestazioni.

## Review Focus

- **Firestore vuoto o irraggiungibile, quota esaurita:** il visitatore continua a vedere i contenuti prerenderizzati, mai una pagina vuota. (Task 4)
- **Documento Firestore incompleto o con un campo del tipo sbagliato:** la pagina si mostra, il campo mancante si omette. (Task 2)
- **BibTeX copiato da DBLP:** chiavi con `/` (`DBLP:journals/ml/…`), non ammesse negli id Firestore, e la stessa voce incollata due volte. (Task 2 e 12)
- **Salvataggio fallito nell'admin** (sessione scaduta, utente non admin, rete assente): messaggio chiaro e testo digitato ancora nel modulo. (Task 11)
- **Aggiornamento in arrivo mentre Simona sta scrivendo:** il modulo aperto non viene sovrascritto. (Task 11)

## Struttura dei file

```
src/lib/            logica pura, testata con vitest
  content.ts        tipi, valori vuoti, normalizzatori
  view.ts           ordinamenti, filtri, evidenziazione, date, autori
  bibtex.ts         parser esistente (più il campo url)
  theme.ts          palette e controllo dei colori
src/data/           sorgenti della migrazione + seed.json
src/generated/      content.json (generato, in .gitignore)
src/firebase.config.ts
src/app/core/       ContentStore, FirebaseGateway, ThemeService, SeoService
src/app/shared/     header, collab-box, publication-list, sketches/
src/app/pages/      home, publications, service, teaching, not-found
src/app/admin/      login, guard, entity-form, viste
scripts/            seed.ts, fetch-content.ts, check-rules.ts, upload-seed.ts, check-site.mjs, postbuild.mjs
firestore.rules
tests/              logica e script
```

---

### Task 1: Base Angular al posto di Next.js

**Files:**
- Create: `angular.json`, `src/main.ts`, `src/main.server.ts`, `src/index.html`, `src/styles.css`, `src/app/app.ts`, `src/app/app.config.ts`, `src/app/app.config.server.ts`, `src/app/app.routes.ts`, `src/app/app.routes.server.ts`, `src/app/pages/home/home.ts`, `src/app/app.spec.ts`
- Modify: `package.json`, `tsconfig.json`, `vitest.config.ts`, `eslint.config.mjs`, `.gitignore`
- Delete: `next.config.ts`, `mdx.d.ts`, `postcss.config.mjs`, i file Next in `src/` (`app/` di Next, componenti, stili, `enju.config.ts`), i file `src/lib/*` tranne `bibtex.ts` e `bibtex-parse-js.d.ts`, `src/contents/{About.mdx,projects,research}`, `tests/service.test.ts`, `tests/content-links.test.ts`. Tutto resta sul branch `react`.
- Keep: `src/data/*`, `src/contents/news`, `public/`, `tests/{bibtex,teaching,check-site}.test.ts`

**Interfaces:**
- Produces: script `dev`, `build`, `test:logic` (`vitest run`), `test:ui` (`ng test --watch=false`), `typecheck`, `lint`; build in `out/` (`outputPath: { base: "out", browser: "" }`, `outputMode: "static"`); variabili CSS della bozza §3 in `styles.css`; classi globali `.wrap .hl .hand .btn .btn-primary .btn-secondary .card .sheet .sticky .h1 .h2`.

- [ ] **Step 1: Scrivere il test che fallisce** in `src/app/app.spec.ts`

```ts
it('has a skip link and one main landmark', async () => {
  const f = TestBed.createComponent(App); await f.whenStable()
  const el: HTMLElement = f.nativeElement
  expect(el.querySelector('a[href="#main"]')?.textContent).toContain('Skip to content')
  expect(el.querySelectorAll('main#main')).toHaveLength(1)
})
```

- [ ] **Step 2: Sostituire dipendenze e file.** Generare lo scheletro con `@angular/cli` 22.3.0 nello scratchpad e copiarne la configurazione, così è quella giusta per la versione. Senza `zone.js`. `allowedCommonJsDependencies`: `@orcid/bibtex-parse-js`. Prefisso dei componenti `app`.
- [ ] **Step 3: Implementare `App`** (skip link, `<main id="main">`, `router-outlet`) e gli stili globali: token, quadrettatura 32px, tipografia della bozza §4 con riduzione sotto i 700px, focus `3px solid var(--pen)`, `prefers-reduced-motion`. Font da Google Fonts con `display=swap` in `index.html`.
- [ ] **Step 4: Verificare**

Run, in parallelo: `pnpm test:logic`, `pnpm test:ui`, `pnpm typecheck`; poi `pnpm build && test -f out/index.html`
Expected: tutti verdi, `out/index.html` esiste, `out/images/profile.jpg` esiste.

- [ ] **Step 5: Commit** — `feat: replace Next.js with an Angular base in the Quaderno style`

### Task 2: Modello dei contenuti e funzioni di presentazione

**Files:**
- Create: `src/lib/content.ts`, `src/lib/view.ts`, `src/lib/theme.ts`
- Modify: `src/lib/bibtex.ts` (campo `url?: string` in `Publication`, letto dal BibTeX)
- Test: `tests/content.test.ts`, `tests/view.test.ts`, `tests/theme.test.ts`, `tests/bibtex.test.ts`

**Interfaces:**
- Produces, in `content.ts`:

```ts
export interface Profile { name: string; siteTitle: string; role: string; department: string; university: string; lab: string
  heroNote: string; headline: string; intro: string; highlights: string[]; portraitPath: string; cvPath: string
  collab: { title: string; text: string }
  links: { email: string; scholar: string; researchgate: string; dblp: string; scopus: string; orcid: string; linkedin: string } }
export type PaletteId = 'quaderno' | 'ocean' | 'garden' | 'berry'
export interface ThemeTokens { pen: string; marker: string; lilac: string; circle: string }
export interface Theme { palette: PaletteId; tokens: ThemeTokens }
export interface Metrics { citations: number | null; hIndex: number | null; source: string; updatedAt: string }
export interface Supervision { bachelor: string; master: string; phd: { name: string; topic: string; years: string }[] } // '10+' è testo
export type Illustration = 'explain-models' | 'anomalies' | 'federated' | 'audio' | ''
export interface Research { id: string; title: string; since: number | null; text: string; venues: string; illustration: Illustration; imagePath: string; featured: boolean; order: number }
export interface PublicationItem { id: string; key: string; year: number; title: string; authors: string[]; venue: string; type: string; topic: string
  doi: string; url: string; pdf: string; code: string; bibtex: string; featured: boolean; visible: boolean }
export interface Topic { id: string; label: string; order: number }
export interface NewsItem { id: string; date: string; text: string; url: string; visible: boolean } // date: YYYY-MM-DD
export interface Workshop { id: string; title: string; description: string; role: string; date: string; url: string; urlLabel: string; order: number }
export interface Committee { id: string; venue: string; years: number[]; order: number }
export interface Reviewing { id: string; journal: string; publisher: string; order: number }
export interface Course { id: string; name: string; degree: string; institution: string; role: 'Instructor' | 'Teaching Assistant'; url: string; academicYears: string[]; order: number }
export interface SiteContent { profile: Profile; theme: Theme; metrics: Metrics; supervision: Supervision
  research: Research[]; publications: PublicationItem[]; topics: Topic[]; news: NewsItem[]
  workshops: Workshop[]; committees: Committee[]; reviewing: Reviewing[]; courses: Course[] }
export const SITE_DOCS = ['profile', 'theme', 'metrics', 'supervision'] as const
export const COLLECTIONS = ['research', 'publications', 'topics', 'news', 'workshops', 'committees', 'reviewing', 'courses'] as const
export function normalizeContent(raw: unknown): SiteContent   // campi mancanti o di tipo errato → valore vuoto
export function publicContent(c: SiteContent): SiteContent    // toglie voci con visible: false
export function docIdFromKey(key: string): string
```

- Produces, in `view.ts`: `abbreviate(fullName): string`; `isOwner(author, fullName): boolean`; `highlightSegments(text, highlights): { text: string; hl: boolean }[]`; `sortPublications(p)`; `topicTabs(pubs, topics): { id: string; label: string; count: number }[]`; `filterByTopic(pubs, topicId)`; `splitResearch(r): { main: Research | null; others: Research[] }`; `latestNews(n, max = 6)`; `monthYear(iso): string`; `sortCourses(c)`; `publicationLinks(p): { label: 'DOI' | 'PDF' | 'Code'; href: string }[]`.
- Produces, in `theme.ts`: `PALETTES: Record<PaletteId, { label: string; tokens: ThemeTokens }>`; `isHexColor(v): boolean`; `contrast(a, b): number`; `themeVariables(t: Theme): Record<string, string>`.

- [ ] **Step 1: Scrivere i test che falliscono**

```ts
expect(abbreviate('Simona Nisticò')).toBe('S. Nisticò')
expect(isOwner('S. Nistico', 'Simona Nisticò')).toBe(true)
expect(isOwner('S. Nisticò', 'Simona Nisticò')).toBe(true)
expect(isOwner('F. Nisticò', 'Simona Nisticò')).toBe(false)
expect(highlightSegments('I work on explainable AI today', ['explainable AI'])).toEqual([
  { text: 'I work on ', hl: false }, { text: 'explainable AI', hl: true }, { text: ' today', hl: false }])
expect(highlightSegments('AI and AI', ['AI']).filter(s => s.hl)).toHaveLength(1)   // solo la prima occorrenza
expect(highlightSegments('a (b)', ['(b)', ''])).toHaveLength(2)                       // niente regex, vuoti ignorati
expect(monthYear('2025-10-25')).toBe('Oct 2025')                                      // indipendente dal fuso orario
expect(monthYear('')).toBe('')
expect(topicTabs(pubs, topics)[0]).toEqual({ id: 'all', label: 'All', count: 20 })
expect(splitResearch([a, b]).main).toBe(a)            // nessuna featured: prima per order
expect(sortCourses(courses)[0].role).toBe('Instructor')
expect(publicationLinks({ ...pub, doi: '10.1/x' })[0]).toEqual({ label: 'DOI', href: 'https://doi.org/10.1/x' })
expect(publicationLinks({ ...pub, doi: 'https://doi.org/10.1/x' })[0].href).toBe('https://doi.org/10.1/x')
expect(docIdFromKey('DBLP:journals/ml/AngiulliFFN25')).toBe('DBLP:journals_ml_AngiulliFFN25')
expect(normalizeContent({}).publications).toEqual([])
expect(normalizeContent({ publications: [{ id: 'x', title: 'T', authors: 'oops' }] }).publications[0].authors).toEqual([])
expect(normalizeContent({ theme: { palette: 'nope', tokens: { pen: 'red;}' } } }).theme.tokens.pen).toBe('#4B2FC0')
```

Per ogni palette: `pen` su `#FFFFFF`, `#FBFBFF`, `#FFF4A8` e sul proprio `lilac` ≥ 4,5; `#1F2340` su `marker` e `lilac` ≥ 4,5; `circle` su `#FBFBFF` ≥ 3. Ordinamento pubblicazioni: anno decrescente, a parità resta l'ordine di partenza. News: solo visibili, più recenti prima, massimo 6. Una pubblicazione il cui `topic` non esiste più compare in "All" senza rompere le linguette; i temi senza lavori non hanno linguetta.

- [ ] **Step 2:** `pnpm test:logic` → FAIL, moduli mancanti.
- [ ] **Step 3: Implementare.** Palette (`pen`, `marker`, `lilac`, `circle`), già verificate:
  - Quaderno: `#4B2FC0 #FFE45C #E5E0FB #E5484D`
  - Ocean: `#0B5C8A #FFD84D #DCEEFA #E5484D`
  - Garden: `#1B6B45 #FFE45C #DDF3E4 #E5484D`
  - Berry: `#A3195B #FFD9A0 #FBE0EC #D93A3F`

  `themeVariables` restituisce `--pen --marker --lilac --circle --lilac-shadow`; l'ombra è `#E2DDFA` per Quaderno e uguale a `lilac` per le altre.
- [ ] **Step 4:** `pnpm test:logic` → PASS.
- [ ] **Step 5: Commit** — `feat: content model and view helpers`

### Task 3: Migrazione dei contenuti

**Files:**
- Create: `scripts/seed.ts`, `src/data/seed.json`, `scripts/fetch-content.ts`, `src/firebase.config.ts`
- Test: `tests/seed.test.ts`, `tests/fetch-content.test.ts`

**Interfaces:**
- Consumes: Task 2, `parsePublications`, `teaching`, `service`.
- Produces: `buildSeed(): SiteContent`; `newsFromMdx(source: string): { date: string; text: string; url: string }`; `chooseContent(o: { configured: boolean; strict: boolean; load: () => Promise<SiteContent | null>; seed: SiteContent }): Promise<SiteContent>`; `firebaseConfig: FirebaseOptions | null` (inizialmente `null`); script `pnpm seed` (riscrive `seed.json`) e `pnpm content` (scrive `src/generated/content.json`, già passato da `publicContent`); `dev`, `build`, `test:ui` e `typecheck` eseguono prima `pnpm content`.

- [ ] **Step 1: Scrivere i test che falliscono**

```ts
const s = buildSeed()
expect(s.publications).toHaveLength(20)
expect(topicTabs(s.publications, s.topics).map(t => t.count)).toEqual([20, 6, 6, 3, 5])
expect(s.publications.filter(p => p.featured)).toHaveLength(3)
expect(s.news).toHaveLength(5); expect(s.workshops).toHaveLength(3); expect(s.courses).toHaveLength(5)
expect(s.supervision).toMatchObject({ bachelor: '10+', master: '8' })
expect(s.metrics).toMatchObject({ citations: null, hIndex: null })
expect([s.committees, s.reviewing]).toEqual([[], []])
expect(s.profile.links.researchgate).toBe('')
expect(JSON.stringify({ ...s, publications: [] })).not.toMatch(/\[(N|H|Your|Conference|Journal)/)
expect(newsFromMdx('---\ndate: 2025-09-23\n---\n\nCo-organised [CAIMA 2025](https://x.it/), at ADBIS.'))
  .toEqual({ date: '2025-09-23', text: 'Co-organised CAIMA 2025, at ADBIS.', url: 'https://x.it/' })
```

`seed.json` coincide con `buildSeed()`. `chooseContent`: non configurato → seed; configurato e caricato → dati Firestore; `load` restituisce `null` (Firestore vuoto) → seed; errore senza `strict` → seed con avviso in console; errore con `strict` → l'errore si propaga e il messaggio contiene `Firestore`.

- [ ] **Step 2:** `pnpm test:logic` → FAIL.
- [ ] **Step 3: Implementare.** Testi di profilo, collab, quattro linee di ricerca, workshop e temi (`models` "Explaining models", `anomalies` "Explaining anomalies", `fl` "Reliable FL", `applied` "Applied") dal mock-up; tema di ogni pubblicazione dalla lista in `Publications.dc.html`, abbinata per titolo: se un titolo non trova corrispondenza lo script si ferma. Ruolo "Co-organiser" per Green-Aware e CAIMA, vuoto per FAIR (Simona lo compilerà). Lettura da Firestore con `firebase/firestore/lite`, timeout 20 secondi; `--strict` attiva la modalità di deploy.
- [ ] **Step 4:** `pnpm seed && pnpm test:logic` → PASS; una seconda `pnpm seed` non cambia il file.
- [ ] **Step 5: Commit** — `feat: seed content from the existing data`

### Task 4: Contenuti dal vivo e tema

**Files:**
- Create: `src/app/core/firebase-gateway.ts`, `src/app/core/content-store.ts`, `src/app/core/theme.service.ts`
- Test: `src/app/core/content-store.spec.ts`, `src/app/core/theme.service.spec.ts`

**Interfaces:**
- Produces:

```ts
export abstract class ContentGateway {            // token DI; implementazione FirebaseGateway
  abstract readonly configured: boolean
  abstract listen(onData: (raw: unknown) => void, onError: (e: Error) => void): Promise<() => void>
  abstract save(path: string, data: object): Promise<void>        // path es. 'site/profile', 'news/abc'
  abstract saveMany(writes: { path: string; data: object }[]): Promise<void>   // batch atomico
  abstract remove(path: string): Promise<void>
  abstract newId(collection: string): string
}
export class ContentStore { readonly content: Signal<SiteContent>; readonly live: Signal<'static' | 'live' | 'error'>
  readonly all: Signal<SiteContent>               // comprese le voci nascoste, per l'admin
  start(): Promise<void> }
```

- `listen` emette solo quando tutti i documenti e le collezioni hanno risposto almeno una volta, poi a ogni modifica.

- [ ] **Step 1: Test che falliscono**, con un gateway finto:
  - all'avvio `content()` è `content.json`;
  - dopo `onData` con un profilo valido, `content()` mostra i dati nuovi e `live()` è `'live'`;
  - dati senza `site/profile` → `content()` resta quello iniziale;
  - `onError` → contenuti invariati, `live()` è `'error'`;
  - `configured: false` → `listen` non viene chiamato;
  - una voce `visible: false` sta in `all()` e non in `content()`;
  - `ThemeService` imposta `--pen` su `document.documentElement` quando il tema cambia.
- [ ] **Step 2:** `pnpm test:ui` → FAIL.
- [ ] **Step 3: Implementare.** L'SDK si carica con `import()` solo nel browser, dopo l'evento `load` e in un momento libero (`requestIdleCallback`, con `setTimeout` come alternativa); sulle rotte `/admin` subito. Mai durante il prerender. Anche nel prerender il tema va scritto in `<html style>`.
- [ ] **Step 4:** `pnpm test:ui` → PASS. `pnpm build`: il pacchetto iniziale non contiene Firestore (`grep -L firestore` sui file caricati da `out/index.html`).
- [ ] **Step 5: Commit** — `feat: live content store with static fallback`

### Task 5: Header, riquadro collaborazioni, elenco pubblicazioni, SEO

**Files:**
- Create: `src/app/shared/{site-header,collab-box,publication-list,note-link}.ts`, `src/app/core/seo.service.ts`, un `.spec.ts` per ciascuno
- Modify: `src/app/app.ts`

**Interfaces:**
- Produces: `<app-site-header>`; `<app-collab-box [title] [text] [email] [profiles]>` con `profiles: { label: string; url: string }[] = []`; `<app-publication-list [items] [ownerName] [showBibtex]>`, ogni riga con `data-pub`; `<app-note-link [url] [label]>` (interno con router se inizia per `/`, altrimenti `href`); `SeoService.set({ title, description, path, index? }): void`.

- [ ] **Step 1: Test che falliscono**
  - Header in homepage: `Work, Publications, Teaching, Service, News, Contact`; altrove `Home, Publications, Teaching, Service, Contact` con `mailto:` e `aria-current="page"` sulla pagina attiva. Sulle rotte `/admin` l'header pubblico non c'è.
  - Collab: senza profili non c'è la `nav` "Professional profiles"; un profilo con URL vuoto non si mostra.
  - Elenco: "S. Nisticò" dentro `<strong>`; il pulsante "BibTeX" ha `aria-expanded`, mostra la voce e "Copy" la copia, poi dice "Copied"; se la copia non è permessa il testo resta selezionabile e il pulsante dice "Select and copy".
  - SEO: titolo, descrizione ≤ 160 caratteri, canonical con barra finale, `og:*`, `twitter:card` `summary_large_image`.
- [ ] **Step 2:** `pnpm test:ui` → FAIL.
- [ ] **Step 3: Implementare** con misure e colori del mock-up, usando le variabili CSS e non i valori fissi.
- [ ] **Step 4:** `pnpm test:ui` → PASS.
- [ ] **Step 5: Commit** — `feat: shared Quaderno components and page metadata`

### Task 6: Homepage e disegni

**Files:**
- Create: `src/app/shared/sketches/{explain-models,anomalies,federated,audio}.ts`, `src/app/shared/research-figure.ts`
- Modify: `src/app/pages/home/home.ts`
- Test: `src/app/pages/home/home.spec.ts`, `src/app/shared/research-figure.spec.ts`

**Interfaces:**
- Produces: `<app-research-figure [item]="Research">`: `imagePath` ha la precedenza, poi il disegno, altrimenti niente.

- [ ] **Step 1: Test che falliscono**, con i dati del seed:
  - una `h1` con "I make machine learning explain itself."; una sola `img` con `profile`;
  - ordine delle sezioni: apertura, `#contact`, `#work`, pubblicazioni, `#news`;
  - pillole: Google Scholar, DBLP, Scopus, ORCID, LinkedIn; niente ResearchGate finché l'URL manca;
  - "Since 2021" sulla linea principale; tre schede piccole con il disegno prima del titolo;
  - tre pubblicazioni e il link "All 20 publications"; con una sola `featured` ne mostra una;
  - senza news la sezione e la voce "News" del menu non ci sono; senza pubblicazioni selezionate la loro sezione non c'è;
  - ogni disegno ha `role="img"`, `aria-label` e un id del filtro diverso.
- [ ] **Step 2:** `pnpm test:ui` → FAIL.
- [ ] **Step 3: Implementare.** SVG copiati dal mock-up con i colori sostituiti da `var(--pen)`, `var(--marker)`, `var(--lilac)`, `var(--ink)`. JSON-LD `Person` nella pagina (nome, ruolo, affiliazione, `sameAs` dai link presenti). Foto con `width`, `height` e `fetchpriority="high"`.
- [ ] **Step 4:** `pnpm test:ui` → PASS. Confronto visivo con `Main.dc.html` a 1280 e 375 px: nessuno scorrimento orizzontale della pagina.
- [ ] **Step 5: Commit** — `feat: homepage with hand-drawn research sketches`

### Task 7: Pagina Publications

**Files:**
- Create: `src/app/pages/publications/publications.ts`; Test: `publications.spec.ts`
- Modify: `src/app/app.routes.ts`, `src/app/app.routes.server.ts`

- [ ] **Step 1: Test che falliscono:** linguette "All (20)", "Explaining models (6)", "Explaining anomalies (6)", "Reliable FL (3)", "Applied (5)"; clic su "Reliable FL (3)" → 3 righe e `aria-pressed="true"`; metriche nulle non mostrate (niente cerchio); con `hIndex: 7` il valore ha la classe `circled`; se il tema selezionato sparisce dai dati si torna ad "All".
- [ ] **Step 2:** `pnpm test:ui` → FAIL.
- [ ] **Step 3: Implementare** da `Publications.dc.html`. Numero di lavori dai dati, etichetta "works" (la lista comprende un capitolo e possibili preprint, quindi non "peer-reviewed works").
- [ ] **Step 4:** `pnpm test:ui` → PASS; confronto visivo a 1280 e 375 px, linguette con scorrimento orizzontale proprio.
- [ ] **Step 5: Commit** — `feat: publications page with topic tabs`

### Task 8: Service, Teaching e 404

**Files:**
- Create: `src/app/pages/{service,teaching,not-found}/*.ts` con i rispettivi `.spec.ts`
- Modify: `src/app/app.routes.ts`, `src/app/app.routes.server.ts`

- [ ] **Step 1: Test che falliscono**
  - Service con il seed: tre workshop, nessun titolo "Programme committees" o "Reviewing for journals"; con una conferenza `{ venue: 'ECAI', years: [2024, 2025] }` compare "2024, 2025"; workshop senza ruolo → nessuna frase vuota.
  - Teaching: prima riga "Elements of Computational Mathematics" con etichetta "Instructor"; metriche "10+" e "8"; nota "Jamsher Bhanbhro"; supervisione vuota → il blocco non c'è; riquadro finale "Interested in a thesis on these topics? Write to me."
  - 404: una `h1`, link alla homepage, `robots` `noindex`.
- [ ] **Step 2:** `pnpm test:ui` → FAIL.
- [ ] **Step 3: Implementare.** Testo finale di Service dal mock-up. Teaching: nota a mano "what I teach, and with whom"; introduzione "Courses at the University of Calabria and the theses I supervise."
- [ ] **Step 4:** `pnpm test:ui` → PASS; controllo visivo delle tre pagine a 1280 e 375 px.
- [ ] **Step 5: Commit** — `feat: service, teaching and not-found pages`

### Task 9: Prerender, controlli e immagine social

**Files:**
- Create: `scripts/postbuild.mjs`
- Modify: `scripts/check-site.mjs`, `tests/check-site.test.ts`, `lighthouserc.json`, `scripts/og-image.html`, `public/og-image.png`, `package.json`

**Interfaces:**
- Produces: `pnpm build` = contenuti, `ng build`, `postbuild` (copia `index.csr.html` in `404.html`, con `noindex`; scrive `sitemap.xml` con le quattro pagine e `robots.txt` che esclude `/admin`), `check-site`.

- [ ] **Step 1: Test che falliscono** per le regole nuove di `checkHtml`: errore se le `h1` non sono esattamente una; errore se il testo visibile contiene un segnaposto (`/\[(N|H|[A-Z][a-z]+ [^\]]*|years|Your role)\]/`); un titolo come "[Re] Replication study" non è un errore; `/404/` e `index.csr.html` esclusi; se manca una delle quattro pagine pubbliche → errore.
- [ ] **Step 2:** `pnpm test:logic` → FAIL.
- [ ] **Step 3: Implementare.** Prerender per `/`, `/publications`, `/service`, `/teaching`; `RenderMode.Client` per tutto il resto. Nuova immagine social 1200×630 nello stile Quaderno, con nome e headline, resa con Chrome headless.
- [ ] **Step 4:** `pnpm build` → le quattro pagine passano `check-site` e `out/publications/index.html` contiene "LLiMe" senza JavaScript. Poi, da sola, `npx @lhci/cli@0.16.1 autorun` → tutte ≥ 90 su `/`, `/publications/`, `/service/`, `/teaching/`.
- [ ] **Step 5: Commit** — `feat: prerendered pages with build checks`

### Task 10: Regole di sicurezza e caricamento iniziale

**Files:**
- Create: `firestore.rules`, `scripts/check-rules.ts`, `scripts/upload-seed.ts`, `tests/rules-plan.test.ts`, `tests/upload-seed.test.ts`

**Interfaces:**
- Produces: `rulesChecks(collections: readonly string[]): { who: 'anonymous' | 'admin' | 'other'; op: 'read' | 'write' | 'delete'; path: string; allowed: boolean }[]`; `pnpm check:rules`; `pnpm seed:upload`; `planUpload(o: { exists: boolean; force: boolean; seed: SiteContent }): { path: string; data: object }[]`. Nelle regole l'UID è il segnaposto `REPLACE_WITH_ADMIN_UID`.

**Dove si prova:** niente Java e niente emulatore. `check:rules` lavora sul vero progetto Firebase, che Simona crea in seguito, e va eseguito **prima** di `seed:upload`, a database vuoto. Finché non è passato, le regole **non** si dichiarano verificate.

- [ ] **Step 1: Test che falliscono**
  - `rulesChecks`: per ogni collezione e per `site`, l'anonimo legge ma non scrive né cancella, l'admin scrive e cancella; `other` non scrive; un percorso fuori elenco (`private/rules-check`) è negato a tutti. Tutti i percorsi usano l'id `rules-check`, mai un documento vero.
  - `firestore.rules` nomina `site` e tutte le voci di `COLLECTIONS`, e ogni permesso di scrittura passa dal confronto con l'UID admin.
  - `planUpload`: con `exists: true` senza `force` lancia un errore che cita `--force`; altrimenti prepara 4 documenti `site/*` più tutte le voci, con id senza `/`.
- [ ] **Step 2:** `pnpm test:logic` → FAIL.
- [ ] **Step 3: Implementare.** I due script chiedono email e password admin nel terminale, con la password non visibile, e non le salvano né le stampano: li esegue Simona. `check:rules` stampa l'esito di ogni prova, elimina sempre i documenti `rules-check` alla fine ed esce con errore se una prova non dà il risultato atteso. La prova `other` richiede un secondo utente temporaneo: senza, lo script la segnala come saltata.
- [ ] **Step 4:** `pnpm test:logic` → PASS. Con `firebaseConfig` a `null` i due script si fermano con "Firebase is not configured yet."
- [ ] **Step 5: Commit** — `feat: Firestore rules, rules check and seed upload`

### Task 11: Admin, accesso e moduli

**Files:**
- Create: `src/app/core/auth.service.ts`, `src/app/admin/{admin.routes,admin.guard,login,admin-shell,entity-form,collection-view,document-view,configs}.ts`; Test: `login.spec.ts`, `admin.guard.spec.ts`, `entity-form.spec.ts`, `collection-view.spec.ts`
- Modify: `src/app/app.routes.ts` (rotte admin con `loadChildren`)

**Interfaces:**
- Consumes: `ContentGateway`, `ContentStore.all`.
- Produces:

```ts
export abstract class AuthGateway { abstract readonly user: Signal<{ uid: string; email: string } | null | undefined>  // undefined: non ancora noto
  abstract signIn(email: string, password: string): Promise<void>; abstract signOut(): Promise<void> }
export type Field = { name: string; label: string; help?: string; required?: boolean } & (
  | { kind: 'text' | 'textarea' | 'date' | 'number' | 'checkbox' | 'url' | 'lines' | 'years' }
  | { kind: 'select'; options: { value: string; label: string }[] | 'topics' })
export interface EntityConfig { collection: typeof COLLECTIONS[number]; title: string; singular: string; fields: Field[]; summary: (item: any) => string }
// <app-entity-form [fields] [value] [save]>: save è (value) => Promise<void>
export function saveErrorMessage(e: unknown): string
```

- [ ] **Step 1: Test che falliscono**
  - Guard: `undefined` → attende; `null` → `/admin/login`; utente → passa.
  - Login: credenziali errate → "Email or password not correct."; rete assente → "No connection. Check the network and try again."; Firebase non configurato → "Firebase is not configured yet. Follow the setup steps in the README."
  - Form: `lines` trasforma una riga per voce e scarta le vuote; `years` "2024, 2025" → `[2024, 2025]`, "abc" → errore sul campo; obbligatorio vuoto → `save` non chiamato; `url` accetta `https://…`, `/…` o vuoto, rifiuta `javascript:`; successo → "Saved"; errore → messaggio e valori ancora presenti; **un nuovo `[value]` in arrivo non cancella quanto digitato**.
  - `saveErrorMessage`: `permission-denied` → "This account cannot edit the site. Sign in with the admin account."; `unauthenticated` → "Your session has expired. Sign in again: your text stays here."
  - Vista collezione: elenco, "New", modifica, eliminazione solo dopo conferma; nuova voce con `order` = massimo + 1; salvare una linea di ricerca `featured` toglie il flag alle altre nello stesso `saveMany`.
- [ ] **Step 2:** `pnpm test:ui` → FAIL.
- [ ] **Step 3: Implementare.** Interfaccia in inglese, stile Quaderno senza rotazioni né note adesive. `configs.ts` copre `research`, `topics`, `news`, `workshops`, `committees`, `reviewing`, `courses` con tutti i campi del modello. "Your session has expired" apre l'accesso in un riquadro sopra il modulo, senza cambiare pagina. Firebase Auth si carica solo in `/admin`. Eliminare un tema usato da pubblicazioni è bloccato, con il numero di lavori da spostare.
- [ ] **Step 4:** `pnpm test:ui` → PASS; il pacchetto iniziale pubblico non contiene codice admin.
- [ ] **Step 5: Commit** — `feat: admin area with sign-in and content forms`

### Task 12: Admin, pubblicazioni e pagine singole

**Files:**
- Create: `src/app/admin/{publications-view,bibtex-import,profile-view,teaching-view,service-view,metrics-view,theme-view}.ts`, `src/lib/bibtex-import.ts`; Test: `tests/bibtex-import.test.ts`, `publications-view.spec.ts`, `theme-view.spec.ts`

**Interfaces:**
- Produces: `previewImport(text: string, existing: PublicationItem[]): { entries: { item: PublicationItem; status: 'new' | 'duplicate' }[]; error: string | null }`.

- [ ] **Step 1: Test che falliscono**
  - Voce DBLP con chiave `DBLP:journals/ml/AngiulliFFN25` → `new`, id senza `/`, `key` originale conservata, `topic` vuoto, `visible: true`.
  - Chiave già presente → `duplicate`; la stessa voce due volte nel testo → una `new` e una `duplicate`; stesso titolo con chiave diversa (maiuscole e punteggiatura ignorate) → `duplicate`.
  - Testo non valido → `entries: []`, errore leggibile che non cita `publications.bib`; testo vuoto → "Paste at least one BibTeX entry."
  - Vista: "Save" disattivato finché ogni voce nuova non ha un tema; le duplicate non si scrivono; la ricerca filtra per titolo, autore e anno.
  - Tema: scegliere una palette la mostra subito e la scrive solo con "Save"; uscire senza salvare ripristina quella attiva.
- [ ] **Step 2:** `pnpm test:logic` e `pnpm test:ui` in parallelo → FAIL.
- [ ] **Step 3: Implementare.** Profile: testi, link, collab, foto e CV attuali con "To replace it, upload a file with the same name on GitHub" e link alle cartelle `public/images` e `public/cv` del repository. Teaching: corsi e supervisione. Service: workshop, comitati, revisioni. Metrics: `updatedAt` impostato al salvataggio.
- [ ] **Step 4:** gli stessi comandi → PASS. La prova con Firebase vero è nella sezione "Prova sul progetto Firebase".
- [ ] **Step 5: Commit** — `feat: publication import and single-page editors`

### Task 13: CI, deploy e guida

**Files:**
- Modify: `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`, `README.md`

- [ ] **Step 1: CI** con job paralleli: `test:logic` + `typecheck` + `lint`; `test:ui`; build + `check-site` + Lighthouse. Branch: `main`, `quaderno`, pull request.
- [ ] **Step 2: Deploy** su push a `main`, `workflow_dispatch` e ogni notte (`cron: '17 2 * * *'`), con `pnpm content --strict` e pubblicazione di `out/`.
- [ ] **Step 3: README in italiano:** avvio locale (`pnpm install`, `pnpm dev`); creazione del progetto Firebase passo passo sul piano Spark (Firestore, Auth email/password, utente admin, registrazione di nuovi utenti disattivata, dominio autorizzato, valori in `src/firebase.config.ts`, UID nelle regole, regole incollate nella console Firebase, `pnpm check:rules`, `pnpm seed:upload`); come sostituire foto e CV; come lanciare un deploy a mano; nota che GitHub sospende i workflow notturni dopo 60 giorni senza attività nel repository e come riattivarli; promemoria di revocare il vecchio token prima del primo push.
- [ ] **Step 4: Verifica finale.** In parallelo `pnpm test:logic`, `pnpm test:ui`, `pnpm typecheck`, `pnpm lint`; poi `pnpm build` e, da sola, Lighthouse. Tutto verde.
- [ ] **Step 5: Commit** — `ci: test, build and nightly deploy for the Quaderno site`

## Prova sul progetto Firebase

Si fa quando Simona ha creato il progetto, prima di mettere online il sito. Fino ad allora l'area admin è provata solo con dati finti nei test automatici.

- [ ] `pnpm check:rules` → tutte le prove con l'esito atteso.
- [ ] `pnpm seed:upload`, poi `pnpm content --strict` → i contenuti arrivano da Firestore.
- [ ] Con Simona che accede nel browser: modifica della headline, visibile in un'altra scheda senza ricaricare; import di una voce BibTeX e sua eliminazione; uscita. Alla fine la headline torna quella di prima.

## Cosa resta a Simona

- Creare il progetto Firebase e l'utente admin, con la guida del README. Fino ad allora il sito funziona con i contenuti iniziali e l'admin dice che manca la configurazione.
- Dall'admin: comitati, riviste, ruolo al workshop FAIR, ResearchGate, citazioni e h-index.
- Revocare il token e dare il via al push.
