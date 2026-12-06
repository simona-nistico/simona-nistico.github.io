# Rifacimento del sito simona-nistico.github.io – Piano di intervento

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trasformare la SPA Angular attuale in un sito statico indicizzabile e condivisibile, con contenuti aggiornati e una grafica nuova scelta dalla titolare tramite mockup.

**Architecture:** Il design si decide prima del codice: 2-3 proposte di stile su Claude Design, poi un mockup completo dello stile scelto. Il sito viene ricostruito con Astro (output statico: un file HTML per pagina), contenuti in Markdown/YAML e pubblicazioni da un unico file BibTeX; un dato `profile` unico alimenta header, footer e JSON-LD. Build e deploy con GitHub Actions su GitHub Pages, nello stesso repository; uno script controlla l'HTML generato a ogni build.

**Tech Stack:** Astro (ultima stabile, ≥5), TypeScript, `@astrojs/sitemap`, `@orcid/bibtex-parse-js`, Vitest, Lighthouse CI (`@lhci/cli`), GitHub Actions (`withastro/action`, `actions/deploy-pages`), Node 22.

**Spec:** `docs/superpowers/specs/2026-12-03-report-criticita-sito.md` (report tecnico del 3/12/2026).

**Scelta dello stack, e perché diverge dal report:** il report consiglia Hugo Blox o Jekyll + al-folio. Qui serve una grafica su misura ricavata dal mockup, e piegare un tema pesante a un design esterno costa più che scriverlo. Astro dà un HTML statico pulito (T1, T2), Markdown + BibTeX modificabili dall'interfaccia web di GitHub (stessa autonomia per la titolare), sitemap e redirect già pronti. Il resto dei requisiti del report resta invariato. L'alternativa a costo minimo (Angular 18 + prerender) è scartata: i contenuti restano nel codice TypeScript e non c'è BibTeX.

## Stato attuale rilevato (6/12/2026)

- Angular 18, routing `/home`, `/publications`, `/research`, `/service`, `/teaching`; `''` → `home`. `index.html` con `<title>PersonalSite</title>`.
- Deploy manuale con `angular-cli-ghpages` sul branch `gh-pages`. Branch remoti: `develop`, `gh-pages`. Su `main` un solo commit.
- **Molte modifiche non committate** (`src/app/pages/`, `src/app/components/`, asset, CV): sono la versione più recente dei contenuti e vanno salvate prima di tutto.
- **Il remote `origin` contiene un token GitHub personale in chiaro nell'URL.** Va revocato (Task 0).
- Contenuti da migrare: 20 pubblicazioni in `publications.component.ts`, corsi e tesi in `teaching.component.ts`, temi in `research.component.ts`, 3 workshop in `accservices.component.ts`, link profili in `navbar.component.html`.
- Google Analytics `G-R85RE5P8HN` via `angular-gtag`.
- Node locale v12.22 (il progetto dichiara 22.2.x).

## Global Constraints

- URL canonico del sito: `https://simona-nistico.github.io` (tutte le canonical e `og:url` assolute, con slash finale sulle pagine: `/publications/`).
- `<html lang="en">`, `<meta charset="utf-8">`; "Nisticò" sempre con `ò` UTF-8, anche nei metadati e nel nome del PDF scaricato dove visibile.
- Titolo homepage: `Simona Nisticò – Explainable AI researcher, University of Calabria`. Titolo pagine interne: `<Pagina> – Simona Nisticò` (es. `Publications – Simona Nisticò`).
- `meta description` per pagina, 1-160 caratteri.
- Open Graph: `og:title`, `og:description`, `og:image` (1200×630, `/og-image.png`), `og:url`; `twitter:card` = `summary_large_image`; `link rel="canonical"`.
- JSON-LD `schema.org/Person` in homepage con `name`, `jobTitle`, `affiliation`, `url`, `image`, `sameAs` (Scholar, ORCID, DBLP, Scopus, GitHub, LinkedIn, pagina DIMES).
- Sitemap generata al build (`/sitemap-index.xml`, nome fisso di `@astrojs/sitemap`), `robots.txt` che la referenzia.
- CV a percorso stabile: `/cv/Nistico_CV.pdf`.
- News: ordinate dalla più recente; le ultime 5 in homepage.
- Lighthouse mobile ≥ 90 su Performance, Accessibility, Best Practices, SEO.
- Deploy tramite GitHub Actions sul repository `simona-nistico/simona-nistico.github.io`.
- La titolare aggiunge news, pubblicazioni e CV senza toccare codice (solo file Markdown/YAML/BibTeX/PDF).
- I testi definitivi (frase di ricerca, bio, C1-C7) li fornisce la titolare: nessun contenuto inventato; dove manca, segnaposto `TODO(Simona)` che il controllo di build segnala.

## Review Focus

1. **Vecchi URL e preferiti**: `/home`, `/research`, `/service`, `/teaching` senza slash finale devono ancora portare alla pagina giusta; un path inesistente mostra la pagina 404 del sito con la navigazione. → test in Task 4 e verifica live in Task 12.
2. **Caratteri non ASCII nel BibTeX**: voci esportate da Scholar/DBLP scrivono `Nistic{\`o}` o `{\'e}`; in pagina deve comparire `Nisticò`, non il codice LaTeX. → test in Task 6.
3. **Voci BibTeX incomplete**: una voce senza `doi`, `pdf` o `code` non deve mostrare link vuoti; una voce senza `title` o `year` deve far fallire il build con un messaggio che nomina la chiave. → test in Task 6.
4. **Collezioni vuote o bozze**: homepage con zero news (o tutte `draft: true`) non deve mostrare un titolo "News" vuoto; le bozze non compaiono da nessuna parte né nella sitemap. → test in Task 9.
5. **Segnaposto dimenticati**: un `TODO(Simona)` rimasto in un testo non deve arrivare online. → test in Task 5 (il controllo di build fallisce).

---

## Fase 0 – Messa in sicurezza

### Task 0: Revocare il token e salvare il lavoro non committato

**Files:** nessun file del progetto; configurazione git locale e account GitHub.

- [ ] **Step 1 (titolare):** su GitHub → Settings → Developer settings → Personal access tokens, revocare il token che compare nell'URL del remote. Non va riusato.
- [ ] **Step 2:** togliere il token dal remote:

```bash
git remote set-url origin https://github.com/simona-nistico/simona-nistico.github.io.git
git remote -v
```
Expected: nessun `ghp_` nell'output. L'autenticazione passa da `gh auth login` o dal portachiavi di macOS.

- [ ] **Step 3:** salvare lo stato attuale dell'Angular su un branch di archivio, senza `.angular/` e `.DS_Store`:

```bash
printf '.angular/\n.DS_Store\n' >> .gitignore
git switch -c legacy/angular
git add -A && git commit -m "chore: archive latest Angular version before migration"
git push -u origin legacy/angular
```
Expected: `git status` pulito; branch `legacy/angular` presente su GitHub.

---

## Fase 1 – Design (prima di qualsiasi codice di interfaccia)

> **Stato (6/12/2026): completata.** Scelto lo stile B rivisto: Material 3 tema scuro, font Source Sans 3, icone Material Symbols Outlined, loghi ORCID/DBLP/Scopus monocromatici, nessuna numerazione delle sezioni né titoli in stile commento. Mockup approvato dalla titolare: tela Claude Design https://claude.ai/artifact/JwDxHhJ3FbtonEiejriSoA, pagina "Mockup completo" (10 pagine desktop, 4 schermate mobile, tavola "Design tokens", immagine Open Graph). Sul mobile: barra superiore 64px + barra di navigazione inferiore 80px (Home, Research, Papers, Teaching, News), il resto nel menu laterale. Il Task 4 copia i valori dalla tavola "Design tokens"; i testi tra [parentesi quadre] nel mockup sono da fornire.

### Task 1: Proposta di 2-3 stili grafici su Claude Design

**Files:** nessun file nel repository; un artifact Claude Design privato.

**Interfaces:**
- Consumes: contenuti reali dal branch `legacy/angular` (bio, profili, 3-4 pubblicazioni recenti, foto `src/assets/img/avatar.jpg`).
- Produces: un link all'artifact con le proposte, ognuna identificata da una lettera (A, B, C).

- [ ] **Step 1:** chiamare `mcp__claude-artifacts__guide` con `intent: "design"` e creare l'artifact dal tipo Design indicato.
- [ ] **Step 2:** per ogni proposta disegnare la stessa porzione di sito, così il confronto è alla pari: header (nome, ruolo, foto, icone profili), frase di ricerca, 3 voci di pubblicazione con link PDF/DOI/Code/BibTeX, 2 news. Ogni proposta in versione desktop (1280px) e mobile (375px), con palette, coppia di font e una riga sul "tono".

Direzioni di partenza (la titolare può chiederne altre):

| | Nome | Carattere | Tipografia | Colore |
| --- | --- | --- | --- | --- |
| A | Editoriale accademico | Pagina da rivista scientifica, molto bianco, gerarchia tipografica forte | Serif per titoli (es. Source Serif 4), sans per il testo | Inchiostro scuro + un accento profondo (blu notte o bordeaux) |
| B | Tecnico minimale | Erede del tema attuale "cybernetic / viola", griglia rigorosa, dettagli monospace | Sans geometrico (es. Inter) + mono per date e tag | Viola come accento, modalità scura nativa |
| C | Istituzionale caldo | Foto in evidenza, card morbide, adatto anche a studenti e terza missione | Sans umanista (es. Source Sans 3) | Toni caldi neutri + accento terracotta o verde salvia |

Vincoli comuni: contrasto testo/sfondo ≥ 4.5:1, font da Google Fonts o di sistema, niente immagini decorative pesanti (Lighthouse ≥ 90).

- [ ] **Step 3:** consegnare il link alla titolare e chiedere: quale stile, e cosa cambiare. **Gate: non si procede senza una scelta esplicita.**

### Task 2: Mockup completo dello stile scelto

**Files:** stesso artifact Claude Design (nuova pagina/versione).

**Interfaces:**
- Consumes: stile scelto e modifiche richieste nel Task 1.
- Produces: mockup approvato con i valori che il Task 4 copia: colori (sfondo, testo, testo secondario, accento, bordo), font e pesi, scala tipografica, spaziature, raggio dei bordi, larghezza massima del contenuto.

- [ ] **Step 1:** disegnare, desktop e mobile: Home (header, frase di ricerca, ultime 5 news, pubblicazioni in evidenza), Publications (filtri tipo/anno, voce con PDF/DOI/Code/Slide/BibTeX copiabile), Teaching, Service, Group/Opportunities, Projects, Talks, pagina 404, navigazione mobile. Più l'immagine Open Graph 1200×630.
- [ ] **Step 2:** aggiungere una tavola "design tokens" con i valori elencati in *Produces*.
- [ ] **Step 3:** revisione con la titolare. **Gate: approvazione esplicita del mockup.**

---

## Fase 2 – Fondamenta del nuovo sito

Si lavora sul branch `astro` creato da `main`. Il sito pubblico resta quello attuale fino al Task 12.

### Task 3: Scaffold Astro, test e pipeline CI

**Files:**
- Delete: tutti i file Angular (`angular.json`, `karma.conf.js`, `src/app/**`, `src/environments/**`, `src/main.ts`, `src/polyfills.ts`, `src/test.ts`, `tsconfig.app.json`, `tsconfig.spec.json`, `.browserslistrc`)
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `src/pages/index.astro` (provvisoria), `.github/workflows/ci.yml`, `.nvmrc`
- Move: `src/assets/img/avatar.jpg` → `public/img/avatar.jpg`, `src/assets/icons/*` → `src/icons/`, `src/assets/media/CV_Nistico.pdf` → `public/cv/Nistico_CV.pdf`, `src/favicon.ico` → `public/favicon.ico`

- [ ] **Step 1:** `nvm install 22 && nvm use 22`; `.nvmrc` = `22`.
- [ ] **Step 2:** `git switch main && git switch -c astro`, rimuovere i file Angular, inizializzare Astro (template minimal, TypeScript strict). `package.json` scripts: `dev`, `build` (`astro build && node scripts/check-site.mjs`), `preview`, `test` (`vitest run`).
- [ ] **Step 3:** `astro.config.mjs`: `site: 'https://simona-nistico.github.io'`, `trailingSlash: 'ignore'`, `build.format: 'directory'`, integrazione `sitemap()`.
- [ ] **Step 4:** `.github/workflows/ci.yml`: su `pull_request` e push su `astro`, Node 22, `npm ci`, `npm test`, `npm run build`.
- [ ] **Step 5:** verificare: `npm run build` produce `dist/index.html`; `npm test` gira (zero test, esito ok).
- [ ] **Step 6:** commit `chore: replace Angular with Astro scaffold`.

### Task 4: Layout di base, design tokens, navigazione e redirect

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/global.css`, `src/layouts/BaseLayout.astro`, `src/components/SiteHeader.astro`, `src/components/SiteNav.astro`, `src/components/SiteFooter.astro`, `src/pages/404.astro`, `src/data/profile.ts`
- Modify: `astro.config.mjs` (redirects)
- Test: `tests/profile.test.ts`

**Interfaces:**
- Consumes: tokens dal mockup approvato (Task 2).
- Produces:
  - `src/data/profile.ts` → `export const profile: Profile` con `type Profile = { name: string; honorific: 'PhD'; jobTitle: string; affiliation: { name: string; department: string; url: string }; email: string; image: string; researchStatement: string; links: { scholar: string; orcid: string; dblp: string; scopus: string; github: string; linkedin: string; dimes: string } }`. Valori dei link presi da `navbar.component.html` e `home-component.component.html` del branch `legacy/angular`; `dimes` = `https://people.dimes.unical.it/simonanistico`; `jobTitle` = `Post-doctoral Researcher` (C1); `researchStatement` = `TODO(Simona)` finché non fornita.
  - `BaseLayout.astro` props: `{ title: string; description: string; image?: string; noindex?: boolean }`. I tag `<head>` li completa il Task 5; qui solo `lang`, charset, viewport, `<title>`, CSS, header/nav/footer, slot.
  - `tokens.css`: custom properties `--color-bg`, `--color-surface`, `--color-text`, `--color-muted`, `--color-accent`, `--color-border`, `--font-heading`, `--font-body`, `--font-mono`, `--step--1`…`--step-4`, `--space-1`…`--space-6`, `--radius`, `--content-max`, con i valori del mockup.

- [ ] **Step 1:** test `tests/profile.test.ts`: ogni valore di `profile.links` è un URL `https://` valido; `profile.name === 'Simona Nisticò'` e `profile.name.normalize('NFC') === profile.name`.
- [ ] **Step 2:** `npm test` → FAIL (modulo mancante). Implementare `profile.ts`. `npm test` → PASS.
- [ ] **Step 3:** layout, header (nome, ruolo, foto, icone profili con `aria-label`), nav (Home, Research, Publications, Teaching, Service, Group, Projects, Talks, News, CV), footer, `404.astro`, tutti con i token. La nav mobile funziona senza JavaScript (`<details>` o CSS).
- [ ] **Step 4:** redirect in `astro.config.mjs`: `'/home': '/'`. Le altre vecchie rotte mantengono lo stesso slug, quindi non servono redirect.
- [ ] **Step 5:** `npm run build`; verificare che esistano `dist/home/index.html` (meta refresh verso `/`) e `dist/404.html`. Confronto visivo con il mockup in `npm run preview`, desktop e 375px.
- [ ] **Step 6:** commit `feat: base layout, design tokens and navigation`.

### Task 5: Metadati SEO, JSON-LD, robots e controllo automatico dell'HTML

**Files:**
- Create: `src/components/SeoHead.astro`, `src/lib/jsonld.ts`, `scripts/check-site.mjs`, `public/robots.txt`, `public/og-image.png` (esportata dal mockup, 1200×630)
- Modify: `src/layouts/BaseLayout.astro` (usa `SeoHead`; JSON-LD solo se prop `jsonLd` presente)
- Test: `tests/jsonld.test.ts`, `tests/check-site.test.ts`

**Interfaces:**
- Consumes: `profile` (Task 4).
- Produces:
  - `buildPersonJsonLd(p: Profile, siteUrl: string): Record<string, unknown>`.
  - `checkHtml(html: string, path: string): string[]` esportata da `scripts/check-site.mjs` (lista di errori, vuota = ok). Eseguito come CLI, controlla ogni `dist/**/*.html` tranne le pagine redirect (`<meta http-equiv="refresh">`) ed esce con codice 1 se ci sono errori.
  - `BaseLayout` acquisisce la prop `jsonLd?: Record<string, unknown>`.

- [ ] **Step 1:** test `tests/jsonld.test.ts`: `@context` = `https://schema.org`, `@type` = `Person`, `name` = `Simona Nisticò`, `jobTitle` presente, `affiliation['@type']` = `CollegeOrUniversity` con `name` `University of Calabria`, `url` = `https://simona-nistico.github.io/`, `image` URL assoluto, `sameAs` contiene esattamente i 7 link di `profile.links`.
- [ ] **Step 2:** test `tests/check-site.test.ts` con fixture HTML minimali. `checkHtml` restituisce un errore quando:
  - manca `<title>` o vale `PersonalSite`;
  - `meta description` manca o supera 160 caratteri (fixture da 161);
  - la canonical non è `https://simona-nistico.github.io` + path;
  - manca uno tra `og:title`, `og:description`, `og:image`, `og:url`, o `twitter:card` ≠ `summary_large_image`;
  - `<html>` non ha `lang="en"`;
  - il testo contiene `TODO(Simona)` (Review Focus 5);
  - per path `/`: manca il JSON-LD `Person`, non compare `Simona Nisticò`, mancano link a Scholar/ORCID/DBLP, ci sono meno di 3 elementi `[data-pub]`.
  
  Restituisce `[]` per una fixture completa.
- [ ] **Step 3:** `npm test` → FAIL. Implementare `jsonld.ts`, `check-site.mjs`, `SeoHead.astro`. `npm test` → PASS.
- [ ] **Step 4:** `public/robots.txt`:

```
User-agent: *
Allow: /
Sitemap: https://simona-nistico.github.io/sitemap-index.xml
```

- [ ] **Step 5:** `npm run build` → il controllo fallisce sulla homepage provvisoria (niente pubblicazioni, `TODO(Simona)`). È atteso: diventa verde a fine Task 7. Per non bloccare i commit intermedi, il CLI accetta `--allow-todo` solo in locale; la CI non lo usa.
- [ ] **Step 6:** commit `feat: SEO metadata, Person JSON-LD and build-time HTML checks`.

---

## Fase 3 – Contenuti

### Task 6: Pubblicazioni da BibTeX

**Files:**
- Create: `src/data/publications.bib`, `src/lib/bibtex.ts`, `src/components/PublicationItem.astro`, `src/components/PublicationList.astro`, `src/pages/publications.astro`, `public/papers/` (PDF versione accettata)
- Test: `tests/bibtex.test.ts`

**Interfaces:**
- Produces: `parsePublications(bib: string): Publication[]` con
  `type Publication = { key: string; title: string; authors: string[]; venue: string; year: number; type: 'Journal' | 'Conference' | 'Book Chapter' | 'Preprint'; doi?: string; pdf?: string; code?: string; slides?: string; featured: boolean; bibtex: string }`,
  ordinate per anno decrescente. Mappatura tipo: `@article` → Journal, `@inproceedings` → Conference (anche i workshop: niente tipo né filtro "Workshop", su richiesta della titolare del 6/12/2026), `@incollection`/`@inbook` → Book Chapter, `@misc`/`@unpublished` → Preprint. Campi custom BibTeX: `pdf`, `code`, `slides`, `featured = {true}`. `bibtex` è la voce originale ripulita dai campi custom, pronta da copiare.
- `PublicationList.astro` props: `{ items: Publication[]; filters?: boolean }`. Ogni voce ha l'attributo `data-pub` (usato da `checkHtml`).

- [ ] **Step 1:** test `tests/bibtex.test.ts`:
  - una voce `@article` → `type: 'Journal'`, `authors` divisi su ` and `;
  - `author = {Nistic{\`o}, Simona}` → `authors` contiene `Simona Nisticò` (Review Focus 2);
  - voce senza `doi`/`pdf`/`code` → quei campi `undefined` (Review Focus 3);
  - voce senza `title` o senza `year` → `throw` con messaggio che contiene la chiave della voce (Review Focus 3);
  - `featured = {true}` → `featured: true`; assente → `false`;
  - ordinamento: 2025 prima di 2024;
  - `bibtex` non contiene `pdf =`, `code =`, `featured =`.
- [ ] **Step 2:** `npm test` → FAIL. Implementare `parsePublications` con `@orcid/bibtex-parse-js` più una tabella di sostituzione degli accenti LaTeX (`\``, `\'`, `\^`, `\"`, `\~` sulle vocali; `{\c c}`). `npm test` → PASS.
- [ ] **Step 3:** popolare `publications.bib` con le 20 voci di `publications.component.ts` (branch `legacy/angular`) più quelle di C2: riviste 2025 (*Machine Learning*, *Array*, *Information Systems Frontiers*, *Neural Computing & Applications*), capitolo Elsevier 2025, IDEAL 2026. Le voci BibTeX ufficiali vanno esportate da DBLP/editore; `pdf`, `code`, `slides`, `featured` li indica la titolare.
- [ ] **Step 4:** pagina `/publications/` con filtri per tipo e anno (JavaScript leggero e progressivo: senza JS si vede la lista completa) e pulsante "Copy BibTeX" (`navigator.clipboard`, con `<details>` come fallback).
- [ ] **Step 5:** `npm test && npm run build -- --allow-todo`; aprire `/publications/` in preview e confrontare con il mockup.
- [ ] **Step 6:** commit `feat: publications generated from BibTeX`.

### Task 7: Homepage, Research, Teaching, CV (C1-C7)

**Files:**
- Create: `src/pages/index.astro` (definitiva), `src/pages/research.astro`, `src/pages/teaching.astro`, `src/data/teaching.yaml`, `src/content/pages/about.md`
- Modify: `src/data/profile.ts` (`researchStatement`), `public/cv/Nistico_CV.pdf`

**Interfaces:**
- Consumes: `profile`, `parsePublications`, `PublicationList`, `buildPersonJsonLd`.
- Produces: `teaching.yaml` con `courses: { name, degree, institution, role: 'Instructor' | 'Teaching Assistant', link?, academicYears: string[] }[]` e `supervision: { bachelor: string; master: string; phd: { name: string; topic?: string; years?: string }[] }`.

- [ ] **Step 1 (titolare):** fornire frase di ricerca, bio aggiornata e CV PDF aggiornato.
- [ ] **Step 2:** homepage: header, frase di ricerca, bio, pubblicazioni con `featured: true` (o le 5 più recenti se nessuna è marcata), link al CV `/cv/Nistico_CV.pdf`, JSON-LD Person. Il blocco news arriva nel Task 9.
- [ ] **Step 3:** `teaching.yaml` dai dati di `teaching.component.ts`, con le correzioni del report:
  - C3: `bachelor: "10+"`, `master: "8"`, un dottorando co-supervisionato;
  - C4: corso da titolare *Elements of Computational Mathematics* (2025-26, 2026-27). **Correzione della titolare (6/12/2026):** per *Theoretical Computer Science* è solo teaching assistant (2023-24), non titolare, nonostante quanto scritto nel report;
  - C5: "Machine and Deep Learning".
- [ ] **Step 4:** `research.astro` dai temi di `research.component.ts` (testi rivisti dalla titolare).
- [ ] **Step 5:** C6: `grep -rn "Nistic" src public --include='*.astro' --include='*.md' --include='*.yaml' --include='*.ts'` e controllo che ogni occorrenza visibile sia `Nisticò`; nel PDF del CV verificare con `pdftotext public/cv/Nistico_CV.pdf - | grep -n Nistic`.
- [ ] **Step 6:** `npm test && npm run build` **senza** `--allow-todo` → PASS (homepage completa).
- [ ] **Step 7:** commit `feat: homepage, research and teaching with updated content`.

---

## Fase 4 – Nuove sezioni

### Task 8: Service, Group/Opportunities, Projects, Talks

**Files:**
- Create: `src/content.config.ts`, `src/data/service.yaml`, `src/data/group.yaml`, `src/content/projects/fair.md`, `src/content/talks/*.md`, `src/pages/service.astro`, `src/pages/group.astro`, `src/pages/projects.astro`, `src/pages/talks.astro`

**Interfaces:**
- Produces (schemi Zod in `content.config.ts`):
  - `projects`: `{ title: string; acronym?: string; funder: string; role: string; workPackages?: string[]; period: string; url?: string; status: 'ongoing' | 'past' }`
  - `talks`: `{ title: string; event: string; date: Date; location?: string; slides?: string; draft: boolean = false }`
  - `service.yaml`: `{ organization: { name, url?, year }[]; programCommittees: { name, year }[]; reviewer: { venue }[]; editorial: { role, venue, since }[] }`
  - `group.yaml`: `{ current: { name, level: 'PhD' | 'MSc' | 'BSc', topic?, since }[]; past: {…}[]; openTheses: { title, description }[]; contact: string }`

- [ ] **Step 1:** `service.yaml` parte dai 3 workshop di `accservices.component.ts`; PC, revisioni e ruoli editoriali dalla titolare.
- [ ] **Step 2:** pagine e schemi. Una sezione di `service.yaml` vuota non mostra il proprio titolo.
- [ ] **Step 3:** progetto FAIR con ruolo e work package (dati dalla titolare).
- [ ] **Step 4:** `npm test && npm run build` → PASS; ogni nuova pagina passa `checkHtml`.
- [ ] **Step 5:** commit `feat: service, group, projects and talks sections`.

### Task 9: News

**Files:**
- Create: `src/content/news/*.md`, `src/lib/news.ts`, `src/components/NewsList.astro`, `src/pages/news.astro`
- Modify: `src/content.config.ts`, `src/pages/index.astro`
- Test: `tests/news.test.ts`

**Interfaces:**
- Produces: collezione `news`: `{ date: Date; title: string; link?: string; draft: boolean = false }` (corpo Markdown facoltativo). `selectNews(entries: NewsEntry[], limit?: number): NewsEntry[]` esclude le bozze, ordina per data decrescente, taglia a `limit`.

- [ ] **Step 1:** test `tests/news.test.ts`: con 7 voci di cui una `draft`, `selectNews(e, 5)` restituisce 5 voci, la prima è la più recente, nessuna bozza; `selectNews([], 5)` → `[]`.
- [ ] **Step 2:** `npm test` → FAIL. Implementare `selectNews`. `npm test` → PASS.
- [ ] **Step 3:** `NewsList` non produce nulla (né titolo né contenitore) se riceve `[]` (Review Focus 4). Homepage: `selectNews(all, 5)` + link "All news"; `/news/` mostra tutto.
- [ ] **Step 4:** aggiungere a `checkHtml` (con test): l'homepage non contiene `data-news-section` vuoto; nessuna pagina generata da una news `draft`. Verificare che la sitemap non includa bozze.
- [ ] **Step 5:** 3-5 news iniziali fornite dalla titolare. `npm test && npm run build` → PASS.
- [ ] **Step 6:** commit `feat: news collection with latest 5 on homepage`.

### Task 10 (opzionale): Pagina in italiano

Solo se la titolare la conferma. `src/pages/it/index.astro` con `lang="it"`, versione breve per studenti e terza missione; `checkHtml` accetta `lang="it"` sotto `/it/`; `hreflang` reciproci tra `/` e `/it/`. Commit `feat: short Italian page`.

---

## Fase 5 – Messa online

### Task 11: Deploy con GitHub Actions, Lighthouse e README

**Files:**
- Create: `.github/workflows/deploy.yml`, `lighthouserc.json`
- Modify: `.github/workflows/ci.yml` (job Lighthouse), `README.md`, `src/layouts/BaseLayout.astro` (Google Analytics)

- [ ] **Step 1:** `deploy.yml`: su push a `main`, `withastro/action` (Node 22) + `actions/deploy-pages`, permessi `pages: write`, `id-token: write`.
- [ ] **Step 2:** `lighthouserc.json`: `staticDistDir: ./dist`, URL `/`, `/publications/`, `/teaching/`, preset mobile, assert `categories:performance|accessibility|best-practices|seo` `minScore: 0.9` come `error`. Job in `ci.yml` con `npx @lhci/cli autorun`.
- [ ] **Step 3:** Google Analytics `G-R85RE5P8HN` reinserito con lo snippet `gtag.js` caricato in modo `async`. **Da decidere con la titolare:** con utenti UE serve un banner di consenso oppure si passa a un sistema senza cookie; fino alla decisione resta com'è oggi.
- [ ] **Step 4:** riscrivere `README.md` in italiano con tre ricette senza codice, ognuna modificabile dall'interfaccia web di GitHub: aggiungere una news (copiare un file in `src/content/news/`), aggiungere una pubblicazione (incollare la voce BibTeX in `src/data/publications.bib`, campi `pdf`/`code`/`slides`/`featured`), sostituire il CV (caricare un file con lo stesso nome in `public/cv/`). Più: come vedere il sito in locale e cosa fare se la CI è rossa.
- [ ] **Step 5:** aprire una PR `astro` → `main`; CI verde (test, build con `checkHtml`, Lighthouse ≥ 90).
- [ ] **Step 6:** commit `ci: deploy to GitHub Pages and Lighthouse checks`.

### Task 12: Passaggio in produzione e verifica

- [ ] **Step 1 (titolare):** Settings → Pages → Source: **GitHub Actions** (al posto del branch `gh-pages`).
- [ ] **Step 2:** merge della PR; attendere il workflow di deploy.
- [ ] **Step 3:** verifiche live (criteri di accettazione del report):

```bash
curl -s https://simona-nistico.github.io/ | grep -c 'Simona Nisticò'
for p in / /publications/ /teaching/ /research/ /service/ /news/ /teaching /service; do curl -s -o /dev/null -w "%{http_code} $p\n" -L https://simona-nistico.github.io$p; done
curl -s https://simona-nistico.github.io/home | grep -i 'http-equiv="refresh"'
curl -s -o /dev/null -w "%{http_code}\n" https://simona-nistico.github.io/robots.txt https://simona-nistico.github.io/sitemap-index.xml
curl -s -o /dev/null -w "%{http_code}\n" https://simona-nistico.github.io/pagina-inesistente
```
Expected: conteggio ≥ 1; tutte le pagine `200`; `/home` contiene il meta refresh; robots e sitemap `200`; pagina inesistente `404`.

- [ ] **Step 4:** controlli esterni: Rich Results Test sul JSON-LD Person (zero errori), LinkedIn Post Inspector e opengraph.xyz (titolo, descrizione, immagine).
- [ ] **Step 5 (titolare):** Google Search Console e Bing Webmaster Tools: verifica della proprietà (meta tag da aggiungere in `SeoHead.astro` se si sceglie quel metodo), invio di `sitemap-index.xml`. Ricontrollo della copertura dopo 2 settimane (promemoria al 20/12/2026 circa).
- [ ] **Step 6:** dopo una settimana senza problemi, eliminare il branch remoto `gh-pages` e la dipendenza `angular-cli-ghpages` non più usata.
- [ ] **Step 7:** P2 del report: aggiornare la pagina DIMES, Scholar, ORCID e LinkedIn con il link al sito (collegamenti incrociati).

---

## Stima e sequenza

| Fase | Task | Dipende da | Impegno |
| --- | --- | --- | --- |
| 0 Sicurezza | 0 | – | 0,5 h |
| 1 Design | 1 → 2 | 0 | 1-2 giornate inclusi i giri di revisione |
| 2 Fondamenta | 3, 4, 5 | 2 (per i token del Task 4) | 2 giornate |
| 3 Contenuti | 6, 7 | 5; testi della titolare | 1,5 giornate |
| 4 Nuove sezioni | 8, 9, (10) | 4 | 1,5-2 giornate |
| 5 Online | 11, 12 | tutto | 0,5-1 giornata + 2 settimane di osservazione |

Il Task 3 può partire mentre la titolare valuta il mockup (non dipende dallo stile); il Task 4 no.

## Cosa serve dalla titolare

- Revoca del token (Task 0) e cambio della sorgente di GitHub Pages (Task 12).
- Scelta dello stile e approvazione del mockup (Task 1-2).
- Frase di ricerca, bio, CV aggiornato, voci BibTeX nuove con PDF/codice/slide, news iniziali, dati di service, gruppo, progetto FAIR e talk.
- Decisione su Google Analytics/consenso e sulla pagina in italiano.
