# Report tecnico – Criticità del sito simona-nistico.github.io

Dec 3, 2026 · @Simona

## Sintesi

Il sito è una single-page application che consegna HTML quasi vuoto: motori di ricerca, crawler AI e anteprime social non ne leggono il contenuto. Questo è il problema bloccante e va risolto per primo; il resto riguarda metadati, routing e contenuti datati.

**Obiettivo del lavoro**: rendere il sito indicizzabile e condivisibile, e farlo diventare la pagina di riferimento di una ricercatrice che si candida come Principal Investigator (bandi FIS/ERC, ruoli editoriali).

| Priorità | Intervento | Impegno stimato |
| --- | --- | --- |
| P0 | Contenuto servito come HTML statico (migrazione a static site generator o prerendering) | 2-5 giornate |
| P0 | Deep link funzionanti su GitHub Pages (es. `/home`) | 0,5 giornate (incluso se si migra) |
| P1 | Metadati SEO, Open Graph, dati strutturati schema.org, sitemap, robots.txt | 1 giornata |
| P1 | Aggiornamento contenuti e correzione refusi | 1 giornata (con contenuti forniti dalla titolare) |
| P2 | Nuove sezioni: News, Service, Gruppo/Opportunità, Progetti, pubblicazioni con PDF/codice/BibTeX | 2-3 giornate |
| P2 | Search Console, collegamenti incrociati, manutenzione | 0,5 giornate |

Le stime sono indicative e vanno riviste dal team dopo aver visto il repository.

## Perimetro e metodo

L'analisi è stata fatta il 3 dicembre 2026 dall'esterno, senza accesso al repository.

- **Fetch dell'HTML grezzo** di `https://simona-nistico.github.io/` (così come lo riceve un crawler che non esegue JavaScript).
- **Fetch di** `https://simona-nistico.github.io/home`, che ha restituito un errore lato client.
- **Versione indicizzata dal motore di ricerca** di homepage e pagina `/teaching`, per verificare quali contenuti risultano pubblici e quanto sono aggiornati.
- **Confronto con il CV** della titolare (versione di novembre 2026).

**Limiti**: la pagina non è stata visualizzata in un browser con JavaScript attivo, quindi layout, accessibilità e performance (Core Web Vitals) non sono stati valutati. L'errore su `/home` va riprodotto dal team: potrebbe dipendere anche dal client usato per il test. Framework e generatore attuali non sono noti; il tag `<base href="/">` e l'assenza di contenuto nell'HTML fanno pensare a una SPA (es. Angular o React senza prerendering).

## Criticità tecniche

Sette problemi, in ordine di gravità. I primi due impediscono di fatto la visibilità del sito.

| ID | Gravità | Criticità | Evidenza | Intervento richiesto |
| --- | --- | --- | --- | --- |
| T1 | Bloccante | Contenuto generato solo lato client | L'HTML servito contiene solo `<title>PersonalSite</title>`, `<base href="/">` e il meta viewport; nessun testo, link o pubblicazione | Migrare a static site generator (consigliato: Hugo + tema Hugo Blox "Academic CV", oppure Jekyll + al-folio) o attivare prerendering/SSG nel framework attuale (es. Angular SSR/prerender, Next.js export, react-snap) |
| T2 | Alta | Deep link non serviti | `GET /home` restituisce errore; tipico delle SPA su GitHub Pages, che non ha rewrite lato server | Con la migrazione: un file HTML per ogni pagina. Se si resta su SPA: `404.html` che reindirizza alla root con il path in query, oppure hash routing. Redirect da `/home` a `/` |
| T3 | Alta | Titolo generico | `<title>PersonalSite</title>` in tutte le pagine | Titolo per pagina, es. "Simona Nisticò – Explainable AI researcher, University of Calabria"; "Publications – Simona Nisticò" |
| T4 | Alta | Metadati mancanti | Nessuna meta description, Open Graph, Twitter Card, canonical | `meta description` (≤160 caratteri) per pagina; `og:title`, `og:description`, `og:image` (1200×630), `og:url`; `twitter:card=summary_large_image`; `link rel=canonical` |
| T5 | Media | Nessun dato strutturato | Assenza di JSON-LD | JSON-LD `schema.org/Person` in homepage con `name`, `jobTitle`, `affiliation`, `url`, `image`, `sameAs` (Scholar, ORCID, DBLP, GitHub, LinkedIn, pagina DIMES); `ScholarlyArticle` per le pubblicazioni se il tema lo supporta |
| T6 | Media | Sitemap e robots | Non verificati (dipendono dal build attuale) | `sitemap.xml` generata al build, `robots.txt` con riferimento alla sitemap; verifica della proprietà in Google Search Console e Bing Webmaster Tools |
| T7 | Bassa | Accessibilità e performance non verificate | Non valutabili senza rendering | Audit Lighthouse dopo la migrazione: alt sulle immagini, contrasto, gerarchia dei titoli, lingua `lang="en"`, immagini ottimizzate |

**Raccomandazione sullo stack**: per un sito accademico che cambia poche volte al mese conviene un generatore statico con contenuti in Markdown e pubblicazioni da file BibTeX. La titolare può aggiornarlo da sola senza toccare codice, e T1-T6 si risolvono quasi tutti con la configurazione standard dei temi indicati. Deploy tramite GitHub Actions sullo stesso repository `simona-nistico.github.io`.

## Contenuti

I contenuti risultano fermi a circa il 2024. I testi definitivi li fornisce la titolare; al team spetta la struttura e il caricamento.

**Da aggiornare o correggere**

| ID | Pagina | Attuale | Corretto |
| --- | --- | --- | --- |
| C1 | Home | Ruolo "Research Fellow" | Post-doctoral Researcher (contrattista di ricerca), DIMES, dal maggio 2025 |
| C2 | Home | Pubblicazioni recenti ferme al 2024 | Inserire i lavori su rivista 2025 (*Machine Learning*, *Array*, *Information Systems Frontiers*, *Neural Computing & Applications*), il capitolo Elsevier 2025 e IDEAL 2026 |
| C3 | Teaching | "12 bachelor theses and 6 master theses" | Allineare al CV: oltre 10 triennali e 8 magistrali, più un dottorando co-supervisionato |
| C4 | Teaching | Solo attività da teaching assistant | Aggiungere il corso da titolare: Elements of Computational Mathematics (2025-26, 2026-27) e Theoretical Computer Science 2026-27 |
| C5 | Teaching | Refuso "Machine on Machine and Deep learning" | "Machine and Deep Learning" |
| C6 | Tutte | Cognome | Verificare che "Nisticò" sia in UTF-8 ovunque, incluso il CV scaricabile |
| C7 | Home | Link "Download short CV" | Sostituire con il CV aggiornato (PDF, nome file stabile, es. `/cv/Nistico_CV.pdf`) |

**Da aggiungere**

1. **Header**: una frase di ricerca (fornita dalla titolare), foto, affiliazione, icone con link a Google Scholar, ORCID, DBLP, Scopus, GitHub, LinkedIn ed email.
2. **Publications**: generate da un file BibTeX unico; per ogni voce PDF (versione accettata), DOI, codice, slide, BibTeX copiabile; filtri per tipo e anno; voci in evidenza ("featured").
3. **News**: elenco datato, più recente in alto; ultime 5 in homepage.
4. **Service**: organizzazione di workshop, program committee, attività di reviewer, ruoli editoriali.
5. **Group / Opportunities**: dottorandi e tesisti (attuali e passati), tesi disponibili, contatti per collaborazioni.
6. **Projects**: FAIR con ruolo e work package; spazio per i progetti futuri.
7. **Talks**: elenco con link alle slide.
8. **Pagina in italiano** (opzionale): versione breve per studenti e terza missione.

## Criteri di accettazione

Il lavoro è concluso quando tutte le verifiche qui sotto passano.

- [ ] `curl -s https://simona-nistico.github.io/` restituisce HTML che contiene nome, frase di ricerca, link ai profili e le ultime pubblicazioni (T1).
- [ ] Ogni pagina (es. `/publications/`, `/teaching/`) risponde 200 caricata direttamente; `/home` reindirizza alla homepage (T2).
- [ ] Ogni pagina ha `title`, `meta description` e `canonical` propri (T3, T4).
- [ ] L'anteprima del link su LinkedIn Post Inspector e opengraph.xyz mostra titolo, descrizione e immagine (T4).
- [ ] Lo strumento Rich Results Test di Google valida il JSON-LD `Person` senza errori (T5).
- [ ] `sitemap.xml` e `robots.txt` raggiungibili; sitemap inviata in Search Console; nessun errore di copertura dopo 2 settimane (T6).
- [ ] Lighthouse mobile ≥ 90 su Performance, Accessibility, Best Practices e SEO (T7).
- [ ] Contenuti C1-C7 aggiornati e approvati dalla titolare.
- [ ] README nel repository che spiega come aggiungere una news, una pubblicazione (BibTeX) e sostituire il CV senza toccare codice.

## Fonti

- HTML grezzo di [simona-nistico.github.io](https://simona-nistico.github.io/), letto il 3 dicembre 2026.
- Pagina [Teaching](https://simona-nistico.github.io/teaching) nella versione indicizzata dal motore di ricerca.
- [Pagina personale DIMES](https://people.dimes.unical.it/simonanistico).
- CV della titolare, versione novembre 2026.
