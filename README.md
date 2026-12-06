# Sito personale di Simona Nisticò

Sito statico costruito con [Astro](https://astro.build) e pubblicato su GitHub Pages all'indirizzo
<https://simona-nistico.github.io/>. Ogni push sul branch `main` ricostruisce e pubblica il sito in automatico
(workflow `Deploy to GitHub Pages`, circa due minuti).

Tutte le modifiche più frequenti si fanno dall'interfaccia web di GitHub, senza installare nulla: si apre il file,
si clicca sull'icona della matita (o su **Add file → Create new file**), si modifica e si clicca su **Commit changes**.

## Aggiungere una news

1. Aprire la cartella `src/content/news/`.
2. Aprire una news esistente, per esempio `2025-05-postdoc.md`, e copiarne il contenuto.
3. Cliccare su **Add file → Create new file** e chiamare il file con data e argomento, per esempio
   `2026-12-best-paper.md`.
4. Incollare e modificare:
   - `date`: la data nel formato `AAAA-MM-GG`;
   - `title`: una frase breve, mostrata al posto del testo se sotto la seconda riga `---` non si scrive nulla;
   - `link` (facoltativo): indirizzo a cui collegare il titolo quando non c'è testo;
   - `icon` (facoltativo): il nome di un'icona [Material Symbols](https://fonts.google.com/icons), per esempio
     `article`, `event`, `work`, `school`;
   - `precision: year` (facoltativo) per mostrare solo l'anno invece di mese e anno;
   - `draft: true` (facoltativo) per salvare la news senza pubblicarla;
   - sotto la seconda riga `---`, il testo della news. I link si scrivono così: `[testo](https://indirizzo)`.
5. **Commit changes**. La homepage mostra le cinque news più recenti, la pagina News le mostra tutte.

## Aggiungere una pubblicazione

1. Aprire `src/data/publications.bib` e cliccare sulla matita.
2. Incollare la voce BibTeX (per esempio quella esportata da DBLP, Google Scholar o dal sito dell'editore).
   Il tipo determina il filtro: `@article` → Journal, `@inproceedings` → Conference (anche i workshop),
   `@incollection`/`@inbook` → Book chapter, `@misc`/`@unpublished` → Preprint.
3. Campi facoltativi da aggiungere alla voce, che non compaiono nel pulsante BibTeX:
   - `pdf = {/papers/nome-file.pdf}`: versione accettata, da caricare in `public/papers/`;
   - `code = {https://github.com/...}`: repository del codice;
   - `slides = {https://...}`: slide;
   - `featured = {true}`: mostra la pubblicazione nella homepage.
4. **Commit changes**. Se la voce non ha `title` o `year` il controllo automatico fallisce e indica la chiave
   della voce da correggere.

## Sostituire il CV

1. Aprire la cartella `public/cv/`.
2. **Add file → Upload files** e caricare il nuovo PDF con lo **stesso nome**, `Nistico_CV.pdf`.
3. **Commit changes**. Il pulsante "Download CV" punta già a quel file.

## Altri contenuti

| Cosa | File |
| --- | --- |
| Nome, ruolo, contatti, link ai profili | `src/data/profile.ts` |
| Temi di ricerca (homepage e pagina Research) | `src/data/research.ts` |
| Corsi e tesi seguite | `src/data/teaching.ts` |
| Organizzazione eventi, PC, revisioni, ruoli editoriali | `src/data/service.ts` |
| Studenti e proposte di tesi | `src/data/group.ts` |
| Progetti | `src/data/projects.ts` |
| Talk | `src/data/talks.ts` |

Le sezioni di Service senza voci non vengono mostrate.

## Vedere il sito in locale

Serve Node.js 22.23 o successivo (con [nvm](https://github.com/nvm-sh/nvm): `nvm use`).

```bash
npm ci
npm run dev
```

Il sito è su <http://localhost:4321/>. Altri comandi:

- `npm test`: test automatici;
- `npm run build`: genera il sito in `dist/` ed esegue il controllo delle pagine (titoli, descrizioni, metadati
  per i social, dati strutturati, nessun `TODO(Simona)` rimasto).

## Se la CI è rossa

Su GitHub, nella scheda **Actions**, aprire l'esecuzione fallita e il passo in rosso:

- **npm test**: un test non passa; il messaggio dice quale file e quale dato controllare.
- **npm run build**: Astro non riesce a generare il sito (spesso un errore di sintassi in una news o nel file
  BibTeX, il messaggio indica il file) oppure il controllo delle pagine ha trovato un problema, segnalato con
  una riga che inizia con `✗` seguita dal percorso della pagina.
- **Lighthouse**: una delle quattro valutazioni (prestazioni, accessibilità, buone pratiche, SEO) è sotto 90
  su una pagina; il report indica la voce responsabile.

Finché la CI è rossa su una pull request conviene non unirla a `main`. Se il problema è su `main`, il sito
pubblicato resta quello precedente fino alla correzione.
