# Portale "Quaderno": design

Sito accademico di Simona Nisticò, rifatto in Angular con contenuti in Firebase e un'area admin, pubblicato su GitHub Pages.

Riferimenti:

- bozza di Simona: `Design_Quaderno_per_sviluppo.md`, cioè le specifiche dello stile "Quaderno" con token, componenti, modello dati e regole;
- mock-up approvato: <https://claude.ai/artifact/PJvKNUzQ4RedhHZrqcZtCT>, con tre tavole (Homepage, Publications, Service) e i contenuti veri.

Dove questo documento e la bozza divergono, vale questo documento.

## Perché

Simona è una ricercatrice a metà carriera (post-doc, DIMES, Università della Calabria) e vuole che il sito le porti collaborazioni e incarichi: editor di rivista, visiting researcher, comitati, workshop.

Chi arriva sul sito deve capire in pochi secondi due cose:

- **è versatile:** ha più linee di ricerca, tenute insieme dalla spiegabilità e dall'affidabilità dell'AI;
- **è rigorosa e punta alla qualità:** sedi di pubblicazione, continuità sui temi, servizio alla comunità.

La grafica precedente era "triste, priva di personalità". Lo stile Quaderno (carta a quadretti, evidenziatore, appunti a mano, disegni a mano) è la risposta scelta.

Simona vuole aggiornare i contenuti da un'area admin con moduli, senza toccare file e senza nuovo deploy. Il sito deve però restare su GitHub Pages.

## Obiettivi

- **Pagine pubbliche:** Homepage, Publications, Service e Teaching, in inglese (`lang="en"`). Le prime tre seguono il mock-up; Teaching segue lo stesso stile (vedi sotto).
- **Contenuti dinamici:** tutti i contenuti di testo stanno in Firestore e si modificano da `/admin`. Le modifiche sono visibili ai visitatori appena salvate.
- **File nel repository:** foto profilo, CV in PDF ed eventuali immagini delle linee di ricerca restano nel repository. Si sostituiscono da GitHub e il sito si ripubblica da solo in circa due minuti. È una scelta di Simona, per non collegare una carta di pagamento a Firebase.
- **Area admin:** un solo utente (Simona), con email e password tramite Firebase Auth.
- **Pubblicazioni:** si aggiungono anche incollando una voce BibTeX, che viene letta e mostrata in anteprima prima del salvataggio. È il modo in cui Simona lavora oggi.
- **Indicizzazione:** il sito resta leggibile da motori di ricerca e anteprime social. Le pagine pubbliche escono dal build già complete di contenuto.
- **Deploy:** su GitHub Pages, all'indirizzo `https://simona-nistico.github.io/`.

## Non obiettivi

- Più utenti admin, ruoli, registrazione.
- **Servizi Firebase esclusi:** niente Firebase Hosting, Cloud Functions, Firebase Storage o piano a pagamento. Si resta nel piano gratuito (Spark) e dal browser si usano solo Firestore e Auth. Nei progetti nuovi Storage richiede il piano Blaze con carta collegata, e Simona ha scelto di non usarlo.
- Caricare file dall'area admin.
- Blog o pagine di dettaglio per singola pubblicazione o linea di ricerca.
- Import automatico delle metriche da Scholar, OpenAlex o ORCID: per ora si inseriscono a mano, con il campo `source`.
- Versione italiana.

## Cose da non fare

- Sezioni o titoli numerati, intestazioni in stile commento di codice.
- Contenuti inventati. Quello che manca resta vuoto o segnaposto nell'admin, mai nel sito pubblico: una sezione senza voci non si mostra.
- Niente Angular Material, emoji o gradienti decorativi.
- Niente animazioni automatiche, tranne quelle che rispettano `prefers-reduced-motion`.
- Evidenziatore giallo e cerchio rosso sono rari: il cerchio rosso compare solo sull'h-index.
- Niente push e niente pubblicazione finché Simona non lo chiede.

## Vincoli

- **Hosting:** GitHub Pages serve solo file statici, quindi niente server e niente riscritture di URL.
- **Dipendenze:** solo versioni pubblicate da almeno due settimane, fissate esatte. Angular: l'ultima versione stabile che rispetta la regola.
- **Qualità:**
  - Lighthouse almeno 90 in tutte e quattro le categorie, da mobile, sulle pagine pubbliche;
  - contrasto almeno 4,5:1;
  - aree di tocco di almeno 44 px;
  - focus visibile;
  - una sola `h1` per pagina.
- **Configurazione Firebase:** sta nel codice client. È pubblica per natura e la sicurezza la danno le regole. Nessun segreto nel repository.
- **Account Firebase:** il progetto Firebase lo crea Simona, nel piano gratuito. Le serviranno istruzioni passo passo nel README: creazione del progetto, abilitazione di Firestore e di Auth con email/password, creazione dell'utente admin, dominio `simona-nistico.github.io` tra quelli autorizzati, regole incollate nella console Firebase.

## Approcci considerati

1. **Angular + Firebase con area admin** (scelto). Contenuti in Firestore, modificabili da moduli e visibili subito. È il progetto più grande: login, regole di sicurezza, pagine admin, migrazione dei dati.
2. **Sito statico su GitHub Pages**, contenuti in file modificati dal browser di GitHub. Più semplice e senza account, ma senza moduli.
3. **Statico con CMS basato su Git** (area admin che scrive file nel repository). Su GitHub Pages serve un servizio OAuth esterno, e le modifiche compaiono solo dopo la ripubblicazione.

Simona ha scelto la 1, chiedendo di mantenere GitHub Pages invece di Firebase Hosting e di tenere i file nel repository invece che su Firebase Storage.

## Architettura

### Rendering e aggiornamento

Problema: GitHub Pages serve file statici, e un'app che carica tutto da Firestore nel browser apparirebbe vuota a motori di ricerca, anteprime social e Lighthouse. La soluzione ha tre parti:

- **Prerender al build.** Angular genera l'HTML di `/`, `/publications/`, `/service/` e `/teaching/`. Il build legge i contenuti da Firestore; se Firestore non risponde, usa un file di dati di riserva (`seed.json`) nel repository.
- **Aggiornamento dal vivo.** Nel browser, l'app si idrata e apre i listener Firestore: le modifiche dell'admin compaiono subito ai visitatori, anche prima del rebuild. Dal 2026-12-22, per non rallentare la prima visualizzazione, le pagine pubbliche leggono prima i contenuti una volta con la versione leggera dell'SDK e aprono i listener dopo 10 secondi.
- **Rebuild periodico.** Un workflow GitHub Actions ricostruisce e ripubblica a ogni push su `main`, ogni notte e a mano (`workflow_dispatch`). Così l'HTML prerenderizzato, quello che vedono i motori di ricerca, insegue i contenuti entro 24 ore.

Le rotte `/admin` non vengono prerenderizzate. `404.html` è una copia dell'app, in modo che i link diretti all'admin funzionino su GitHub Pages.

### Rotte

| Rotta | Contenuto |
|---|---|
| `/` | Homepage |
| `/publications/` | Elenco completo con filtri |
| `/teaching/` | Corsi e tesi seguite |
| `/service/` | Workshop, comitati di programma, revisioni |
| `/admin/login`, `/admin/...` | Area admin, protetta da guard |

- **Ancore:** in homepage sono `#work`, `#news` e `#contact`.
- **Vecchi indirizzi:** `/cv/`, `/research/...` e `/projects/...` del sito precedente non esistono più. Finiscono sulla pagina 404, nello stile Quaderno, che rimanda alla homepage.

### Stack

- **Angular:** componenti standalone, signals, controllo del flusso nativo.
- **Firebase:** AngularFire per Firestore e Auth.
- **Stili:** CSS con variabili, senza framework UI.
- **Font:** Google Fonts (Bricolage Grotesque, Literata, Caveat), con `display=swap`.
- **Codice esistente:** l'app Angular sostituisce il codice Next.js del branch. Restano i file di dati che servono alla migrazione, il parser BibTeX con i suoi test e lo script `check-site` da adattare.

## Design

Si seguono i token, la tipografia, i componenti e le regole responsive della bozza (§3, §4, §6, §8, §9), con le differenze qui sotto. I testi in inglese sono quelli del mock-up.

### Header (tutte le pagine)

- **Nome del sito:** "Simona Nisticò's notebook".
- **Link in homepage:** Work, Publications, Teaching, Service, News, Contact. Work, News e Contact sono ancore nella pagina.
- **Link nelle altre pagine:** Home, Publications, Teaching, Service, Contact (`mailto:`). La pagina attuale è segnata con `aria-current` e il colore `--pen`.

### Homepage, dall'alto verso il basso

1. **Apertura.**
   - Appunto a mano, H1 e presentazione con le parole chiave evidenziate.
   - Due pulsanti: Download CV (`/cv/Nistico_CV.pdf` nel repository) e Google Scholar.
   - Ritratto con nastro adesivo (`/images/profile.jpg`).
2. **Riquadro "Open to collaborations"** (`#contact`), subito sotto l'apertura.
   - Nota gialla leggermente ruotata, con titolo, frase e pulsante email.
   - Una riga "find me on" con pillole per Google Scholar, ResearchGate, DBLP, Scopus, ORCID e LinkedIn. Si mostrano solo le pillole con un URL.
   - Questo riquadro con le pillole compare solo in homepage.
3. **Work.**
   - In testa, la linea principale (`featured`): disegno, "Since {anno}", titolo evidenziato, testo, sedi in corsivo.
   - Sotto, le altre linee in schede piccole, ciascuna con il suo disegno sopra il titolo.
4. **Selected publications.** Solo le pubblicazioni con `featured: true`, più un pulsante "All {n} publications" verso `/publications/`.
5. **News.** Le note adesive più recenti, al massimo 6 tra quelle visibili.

### Publications

- **Apertura:** appunto a mano, H1 "Publications" e la riga delle metriche (numero di lavori calcolato dai dati, citazioni, h-index cerchiato). Le metriche senza valore non si mostrano.
- **Filtri e elenco:** linguette per tema con conteggi ("All (20)"), poi l'elenco. Ordine per anno decrescente; il nome di Simona è in grassetto.
- **Link per voce:** DOI, PDF e Code, quando presenti.
- **BibTeX:** pulsante "BibTeX" che apre la voce e permette di copiarla.

### Service

- **Apertura:** appunto a mano, H1 "Service" e una frase introduttiva.
- **Workshop organisation:** schede con data scritta a mano, titolo, descrizione con il ruolo e link.
- **Programme committees:** elenco di conferenze con gli anni.
- **Reviewing for journals:** note adesive.
- **Chiusura:** un riquadro "Open to collaborations" con l'email, senza pillole.
- **Sezioni vuote:** le sezioni senza voci non si mostrano.

### Teaching

Nel mock-up non c'è una tavola per questa pagina: segue le altre per analogia.

- **Apertura:** appunto a mano, H1 "Teaching" e una frase introduttiva.
- **Ordine delle sezioni** (dal 2026-12-22): PhD co-supervision, Thesis supervision, Courses, Available thesis topics. Sotto i numeri delle tesi, se ci sono argomenti disponibili, un collegamento porta al loro riquadro.
- **Courses:** elenco nello stile dell'elenco pubblicazioni, cioè riquadro bianco e righe tratteggiate.
  - Ogni riga ha a sinistra gli anni accademici in `--pen`, poi il nome del corso (con link alla pagina del corso, se c'è), il corso di laurea e l'istituzione in corsivo.
  - Il ruolo ("Teacher" o "Teaching assistant") compare come etichetta piccola.
  - Prima i corsi da docente, poi gli altri; dentro ciascun gruppo, dall'anno più recente.
- **Thesis supervision:**
  - il numero di tesi triennali e magistrali seguite, come metriche grandi nello stile della riga metriche;
  - i dottorandi co-seguiti come note adesive (nome, tema, anni).
  - Senza voci, il blocco non si mostra.
- **Available thesis topics** (aggiunto il 2026-12-22): riquadro bianco con titolo, descrizione e livello di ogni argomento, dalla collezione `theses` gestita nell'admin. Senza voci visibili, il blocco non si mostra.
- **Chiusura:** un riquadro "Open to collaborations" senza pillole, con un testo per gli studenti: "Interested in a thesis on these topics? Write to me."

### Pagina 404

- **Contenuto:** stile Quaderno, con un appunto a mano, una frase che dice che la pagina non esiste e un pulsante verso la homepage.
- **Admin:** la stessa copia dell'app avvia anche le rotte `/admin` (vedi Rendering).

### Disegni a mano

Le quattro illustrazioni del mock-up diventano componenti SVG nel codice, con il filtro "tratto a mano" (`feTurbulence` più `feDisplacementMap`, `seed` diverso per ciascuna):

- `explain-models`
- `anomalies`
- `federated`
- `audio`

Ogni linea di ricerca sceglie il suo disegno con il campo `illustration`. In alternativa, `imagePath` indica un'immagine nel repository (`/images/research/...`) o un URL esterno, e ha la precedenza. I disegni hanno `role="img"` e un `aria-label`; le scritte nei disegni non sono contenuti di Firestore.

## Modello dati (Firestore)

```
site/profile     { name, siteTitle, role, department, university, lab,
                   heroNote, headline, intro, highlights:[string],
                   portraitPath, cvPath,                  // percorsi nel repository
                   collab:{ title, text },
                   links:{ email, scholar, researchgate, dblp, scopus, orcid, linkedin } }
site/theme       { palette, tokens:{ pen, marker, lilac, circle } }
site/metrics     { citations, hIndex, source, updatedAt }        // articles: calcolato
site/supervision { bachelor, master, phd:[{ name, topic, years }] }
research/{id}    { title, since, text, venues, illustration, imagePath,
                   featured:boolean, order }
publications/{id}{ key, year, title, authors:[string], venue, type, topic,
                   doi, url, pdf, code, bibtex, featured:boolean, visible }
topics/{id}      { label, order }
news/{id}        { date, text, url, visible }
workshops/{id}   { title, description, role, date, url, urlLabel, order }
committees/{id}  { venue, years:[number], order }
reviewing/{id}   { journal, publisher, order }
courses/{id}     { name, degree, institution, role:'Teacher'|'Teaching Assistant',
                   url, academicYears:[string], order }
theses/{id}      { title, description, level:''|'Bachelor'|'Master', visible, order }
```

- **Il nome di Simona tra gli autori** si riconosce confrontando la forma abbreviata ("S. Nisticò") con `profile.name`, ignorando gli accenti. La regola è in una funzione testata.
- **Linea principale:** una sola linea di ricerca ha `featured: true`. Se nessuna lo ha, si usa la prima per `order`.
- **News:** `date` è una data completa; il sito mostra mese e anno ("Oct 2025"). `text` è testo semplice, con al più un link (`url`) che vale per tutta la nota. È una scelta di chi scrive il design: niente markdown da sanificare. Nella migrazione, il testo delle news perde la sintassi dei link e il primo link diventa `url`.
- **`collab`:** il campo di `site/profile` con titolo e testo del riquadro "Open to collaborations".

## Area admin

- **Accesso:** su `/admin/login` con email e password. La guard rimanda al login chi non è autenticato. C'è un pulsante "Sign out".
- **Viste:**
  - Profilo: testi, link e riquadro "collab";
  - Research;
  - Publications;
  - Topics;
  - News;
  - Service: workshop, comitati, revisioni;
  - Teaching: corsi, tesi;
  - Metrics;
  - Theme.
- **Pubblicazioni:** elenco con ricerca, modifica e nuova voce. "Import BibTeX" accetta una o più voci incollate, le legge con il parser già scritto (`src/lib/bibtex.ts`, decodifica LaTeX compresa), mostra l'anteprima e chiede il tema prima di salvare. Le chiavi già presenti vengono segnalate e non duplicate.
- **Modifica:**
  - ogni modulo ha un pulsante "Save" che scrive su Firestore;
  - conferme ed errori sono chiari, nel tono dell'interfaccia: "Saved", oppure cosa non è andato e come rimediare;
  - le eliminazioni si confermano.
- **File:** nessun caricamento dall'admin. La vista Profilo mostra la foto e il CV attuali e spiega in una riga come sostituirli: caricare su GitHub un file con lo stesso nome in `public/images/` o in `public/cv/`. Accanto c'è il link diretto alla cartella nel repository.
- **Stile:** lo stesso del sito pubblico, ma più sobrio: niente rotazioni, niente note adesive.

## Sicurezza

- **Firestore:** lettura pubblica delle collezioni del sito; scrittura solo se `request.auth.uid` corrisponde all'UID admin, scritto nelle regole.
- **Test:** le regole si provano sul progetto Firebase vero, prima di caricare i contenuti e di mettere online il sito, con uno script che usa solo documenti di prova e li elimina. Niente emulatore, perché richiederebbe Java (decisione di Simona).

## Migrazione dei contenuti

Uno script (`scripts/seed`) costruisce i dati iniziali da ciò che c'è già sul branch:

- **Pubblicazioni:** da `src/data/publications.bib`, con i temi assegnati nel mock-up.
- **News:** dai file in `src/contents/news`.
- **Service:** da `src/data/service.ts`.
- **Corsi e tesi:** da `src/data/teaching.ts`.
- **Linee di ricerca e profilo:** dai testi del mock-up.

Lo script scrive un file `seed.json`, che fa da dati di riserva per il build. Con le credenziali admin, lo stesso script carica i dati su Firestore. Foto e CV restano in `public/` come oggi.

Le voci senza dati restano vuote, senza segnaposto: comitati e revisioni, ResearchGate, citazioni e h-index. Simona le compila dall'admin.

## Verifica

- **Test unitari:**
  - parser BibTeX (si riusano i test esistenti);
  - riconoscimento del nome tra gli autori;
  - filtri e conteggi delle pubblicazioni;
  - selezione della linea principale e delle news;
  - ordinamento dei corsi;
  - formattazione delle date;
  - conversione delle news nella migrazione.
- **Prova delle regole** di sicurezza sul progetto Firebase vero, prima della messa online.
- **Controllo dell'HTML prerenderizzato** (`check-site`, adattato):
  - titolo, descrizione, canonical e metadati social per ogni pagina;
  - una sola `h1` e foto profilo presente una sola volta in homepage;
  - nessun titolo numerato;
  - nessun segnaposto `[...]` nelle pagine pubbliche.
- **Lighthouse CI** sulle quattro pagine pubbliche.

## Lasciato a chi sviluppa

- La struttura delle cartelle Angular, i nomi dei componenti e la libreria di test (con la preferenza di riusare vitest per la logica pura).
- Come caricare i dati al build: Firebase JS SDK in Node, oppure REST.
- Gli skeleton di caricamento: semplici, in CSS.
- I dettagli visivi dell'admin e della pagina Teaching, entro lo stile descritto.
- Le palette alternative del tema: oltre a "Quaderno", 2 o 3 set di `pen`, `marker`, `lilac` e `circle` con contrasto verificato.
