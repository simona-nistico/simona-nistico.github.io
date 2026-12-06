# Sito personale di Simona Nisticò

Sito statico costruito con [Next.js](https://nextjs.org) a partire dal template
[EnjuFolio](https://github.com/ZL-Asica/EnjuFolio) (licenza AGPL-3.0) e pubblicato su GitHub Pages all'indirizzo
<https://simona-nistico.github.io/>. Ogni push sul branch `main` ricostruisce e pubblica il sito in automatico
(workflow `Deploy to GitHub Pages`, circa due minuti).

Tutte le modifiche più frequenti si fanno dall'interfaccia web di GitHub, senza installare nulla: si apre il file,
si clicca sull'icona della matita (o su **Add file → Create new file**), si modifica e si clicca su **Commit changes**.

## Aggiungere una news

1. Aprire la cartella `src/contents/news/`.
2. Cliccare su **Add file → Create new file** e chiamare il file con data e argomento, per esempio
   `2026-12_best-paper.mdx` (l'estensione deve essere `.mdx`).
3. Scrivere:

   ```markdown
   ---
   date: 2026-12-01
   ---

   Received the best paper award at [Conference 2026](https://indirizzo-della-conferenza).
   ```

   La data va nel formato `AAAA-MM-GG`; sul sito compaiono solo mese e anno. I link si scrivono come
   `[testo](https://indirizzo)`.
4. **Commit changes**. La homepage mostra le cinque news più recenti degli ultimi tre anni.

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
3. **Commit changes**. Il pulsante "Download CV" e la pagina CV puntano già a quel file.

## Modificare le linee di ricerca

Ogni linea di ricerca è un file in `src/contents/research/`. In cima al file, tra le due righe `---`:

- `title`, `authors`, `venue` (dove sono uscite le pubblicazioni), `status`, `category`, `keywords`;
- `abstract`: il riassunto mostrato nella lista e in testa alla pagina;
- `date`: serve solo a ordinare le linee (la più recente per prima), non viene mostrata;
- `github` (facoltativo): link al codice.

Sotto, il testo della pagina con titoli `##`. Per citare un lavoro si collega la sua voce nella pagina
Publications: `[titolo](/publications/#chiave-bibtex)`. Un test controlla che la chiave esista nel file BibTeX.

I progetti funzionano allo stesso modo, in `src/contents/projects/`.

## Altri contenuti

| Cosa | File |
| --- | --- |
| Nome, ruolo, foto, descrizione, link ai profili | `src/enju.config.ts` |
| Testo di presentazione in homepage | `src/contents/About.mdx` |
| Corsi e tesi seguite | `src/data/teaching.ts` |
| Organizzazione eventi, PC, revisioni, ruoli editoriali | `src/data/service.ts` |
| Foto profilo | `public/images/profile.jpg` |

Le sezioni di Service senza voci non vengono mostrate.

## Vedere il sito in locale

Serve Node.js 22.23 o successivo (con [nvm](https://github.com/nvm-sh/nvm): `nvm use`) e pnpm, che si attiva con
`corepack enable`.

```bash
pnpm install
pnpm dev
```

Il sito è su <http://localhost:3000/>. Altri comandi:

- `pnpm test`: test automatici;
- `pnpm build`: genera il sito in `out/` ed esegue il controllo delle pagine (titoli, descrizioni, metadati
  per i social, dati strutturati, foto profilo presente una sola volta, nessun titolo numerato).

## Se la CI è rossa

Su GitHub, nella scheda **Actions**, aprire l'esecuzione fallita e il passo in rosso:

- **pnpm test**: un test non passa; il messaggio dice quale file e quale dato controllare.
- **pnpm build**: Next.js non riesce a generare il sito (spesso un errore di sintassi in un file `.mdx` o nel file
  BibTeX, il messaggio indica il file) oppure il controllo delle pagine ha trovato un problema, segnalato con
  una riga che inizia con `✗` seguita dal percorso della pagina.
- **Lighthouse**: una delle quattro valutazioni (prestazioni, accessibilità, buone pratiche, SEO) è sotto 90
  su una pagina; il report indica la voce responsabile.

Finché la CI è rossa su una pull request conviene non unirla a `main`. Se il problema è su `main`, il sito
pubblicato resta quello precedente fino alla correzione.

## Licenza

Il codice deriva da EnjuFolio ed è distribuito con la stessa licenza, AGPL-3.0 (file `LICENSE`). Il credito al
template nel piè di pagina va mantenuto.
