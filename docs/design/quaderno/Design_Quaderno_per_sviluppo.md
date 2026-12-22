# Portale ricercatrice, stile "Quaderno": specifiche per lo sviluppo

Documento per Claude Code. Descrive design, struttura, dati e regole per realizzare il portale. I testi del mock-up sono di esempio (Chiara Valenti è inventata).

## 1. Obiettivo
Portale di presentazione di una ricercatrice universitaria. Tutto il contenuto è modificabile a runtime da un'area admin, senza nuovo deploy. Il visitatore legge in sola lettura; scrive solo l'unico utente admin.

## 2. Stack proposto
- Angular (standalone components, signals), **senza Angular Material** (lo stile è proprio).
- Firebase: Firestore (contenuti, listener in tempo reale), Auth email/password (un solo utente), Storage (immagini, CV), Hosting.
- AngularFire per l'accesso a Firebase.
- Stili: CSS con variabili (design token), niente framework UI.
- Animazioni di caricamento: skeleton semplici in CSS; Lottie solo se richiesto in seguito (`lottie-web`).

## 3. Design token (CSS variables in `:root`)
```css
:root{
  --paper:#FBFBFF; --grid:#DCE0F5; --ink:#1F2340; --ink-2:#4A4F78;
  --pen:#4B2FC0; --marker:#FFE45C; --sticky:#FFF4A8; --lilac:#E5E0FB;
  --lilac-shadow:#E2DDFA; --circle:#E5484D; --white:#FFFFFF;
  --font-head:'Bricolage Grotesque',sans-serif;
  --font-body:Literata,serif;
  --font-hand:Caveat,cursive;
  --maxw:1200px; --pad:40px;
}
body{
  margin:0;background:var(--paper);
  background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);
  background-size:32px 32px;
}
```
Font da Google Fonts: Bricolage Grotesque (400, 700, 800, asse opsz 12..96), Caveat (600, 700), Literata (400, 600).

Le palette alternative (3-4) sono set diversi degli stessi token: `--pen`, `--marker`, `--lilac`, `--circle`. Il tema attivo si salva su Firestore e si applica impostando le variabili su `:root`.

## 4. Tipografia
| Uso | Font | Dimensione | Peso |
|---|---|---|---|
| H1 | head | 84px, interlinea 1, spaziatura -2px | 800 |
| H2 sezione | head | 48px | 800 |
| H3 scheda principale | head | 40px | 800 |
| H3 schede piccole | head | 26px | 700 |
| Titolo pubblicazione | head | 23px, interlinea 1,25 | 700 |
| Corpo presentazione | body | 22px, interlinea 1,55 | 400 |
| Corpo scheda | body | 17-19px, interlinea 1,55-1,6 | 400 |
| Autori, sede | body | 16px (sede in corsivo, colore `--ink-2`) | 400 |
| Appunto a mano | hand | 28px, interlinea 1 | 700 |
| Etichette, pulsanti | head | 17px | 700 |

Mobile (sotto 700px): H1 44px, H2 34px, H3 principale 28px, padding laterale 20px.

## 5. Struttura della pagina
Contenitore centrato `max-width:1200px`, padding `40px`. Sezioni in quest'ordine, con ancore:

1. **Header**: a sinistra "Quaderno di {nome}", a destra link `#lavori #pubs #news #contatti`. Flex con wrap.
2. **Apertura (hero)**, padding verticale 56px 0 48px, flex con wrap:
   - Colonna testo (flex 1 1 560px): appunto a mano ruotato -2° ("ciao, sono {nome}!"), H1, presentazione con parole evidenziate, tre pulsanti.
   - Ritratto: 280×340, bordo 2px `--ink`, ruotato 2°, ombra `0 8px 0 #D6D0F4`, nastro giallo 110×30 sopra (posizione assoluta, `top:-12px; left:90px`, ruotato -4°, opacità .85).
3. **Lavori** (`#lavori`): H2, appunto a mano ("partire da qui, il resto è dopo"), scheda principale, poi riga di schede piccole (flex wrap, gap 28px).
4. **Pubblicazioni** (`#pubs`): riga con H2 e tre metriche; linguette filtro; elenco in riquadro bianco.
5. **Novità** (`#news`): note adesive in flex wrap (gap 24px).
6. **Contatti** (`#contatti`): H2, frase, email grande, nota "Contenuti di esempio" (da rimuovere in produzione).

Padding verticale tra sezioni: 64px (72px prima di Contatti).

## 6. Componenti

### Evidenziatore (`.hl`)
```css
.hl{background:linear-gradient(transparent 55%,var(--marker) 55%,var(--marker) 92%,transparent 92%);padding:0 4px}
```
Si applica a: parole chiave nella presentazione e titolo del lavoro principale. Le parole chiave arrivano da Firestore (array `highlights`) e vanno evidenziate nel testo.

### Pulsanti (pillole)
- Principale: sfondo `--pen`, testo bianco, `border-radius:999px`, padding `12px 24px`, font head 700 17px.
- Secondario: sfondo bianco, bordo 2px `--ink`, testo `--ink`, padding `10px 22px`.
- Altezza minima 44px; focus visibile `outline:3px solid var(--pen); outline-offset:3px`.

### Scheda lavoro
- Bianca, bordo 2px `--ink`.
- Principale: padding 32px, ombra `8px 8px 0 var(--lilac-shadow)`, flex wrap: immagine (flex 1 1 320px, rapporto 16/10, bordo 2px) e testo (flex 1 1 340px).
- Piccola: padding 24px, flex 1 1 320px, nessuna ombra.
- Immagine mancante: riquadro `--lilac` con testo di segnaposto.

### Metriche (riga in Pubblicazioni)
Numero in head 800 40px + etichetta in body. **L'h-index è cerchiato**: bordo 3px `--circle`, `border-radius:50%`, padding `4px 14px`. È l'unico elemento con questo colore.

### Linguette filtro
- Una per tema più "Tutti", con conteggio: `Tutti (7)`.
- Bordo 2px `--ink`, angoli alti `10px 10px 0 0`, padding `10px 16px`, altezza min 44px, head 700 17px.
- Attiva: sfondo `--marker`; le altre bianche. Sono `<button>` con `aria-pressed`.
- Riga delle linguette con bordo inferiore 2px `--ink`.

### Elenco pubblicazioni
Riquadro bianco con bordo 2px `--ink` (senza bordo in alto, per attaccarsi alle linguette), padding `8px 28px`. Ogni riga: padding `20px 0`, bordo inferiore `1px dashed #9BA2CC`, flex wrap:
- Anno: 60px, head 800 22px, colore `--pen`.
- Titolo (head 700 23px); sotto: **nome della ricercatrice in grassetto**, poi gli altri autori; sotto ancora la sede in corsivo.
- Ordinamento: anno decrescente. Il filtro agisce sul campo `topic`.

### Nota adesiva (novità)
Flex 1 1 300px, padding 22px, bordo 2px `--ink`, rotazione per elemento (-1°, 1°, -0,5°). Sfondi a rotazione: `--sticky`, `--lilac`, bianco. Data in font hand, testo in body 19px.

## 7. Comportamento
- Filtro pubblicazioni: stato locale (signal); cambia l'elenco senza ricaricare. I conteggi per tema si calcolano dai dati.
- Caricamento: skeleton per scheda e righe finché Firestore non risponde.
- Aggiornamenti: listener in tempo reale; le modifiche dell'admin compaiono subito.
- Nessuna animazione automatica. Se aggiunte, rispettare `prefers-reduced-motion`.
- Navigazione ad ancore con scorrimento; attributo `lang="it"`.

## 8. Responsivo
- Sotto 900px: hero a colonna (ritratto sopra o sotto il testo), schede piccole a colonna.
- Sotto 700px: tipografia ridotta (vedi §4), metriche in riga con wrap, linguette con scorrimento orizzontale.
- Mai larghezze fisse in px per i contenitori di contenuto.

## 9. Accessibilità
- Contrasto testo almeno 4,5:1 (già verificato con la palette sopra).
- Elementi reali: `button`, `a`, `nav`, `main`, `section` con `aria-labelledby`, una sola `h1`.
- Immagini con `alt`; gli elementi decorativi (nastro, quadretti, cerchio) con `aria-hidden`.
- Area di tocco minima 44px; focus sempre visibile.

## 10. Modello dati Firestore
```
site/profile          { name, role, department, university, intro, highlights:[string],
                        portraitUrl, links:{cv, scholar, orcid, email}, heroNote }
site/theme            { palette:'quaderno'|'...', tokens:{pen, marker, lilac, circle} }
site/metrics          { articles, citations, hIndex, source, updatedAt }
projects/{id}         { title, year, description, imageUrl, featured:boolean, order, url }
publications/{id}     { year, title, authors:[string], venue, topic, url, doi, visible }
news/{id}             { date, type:'Articolo'|'Viaggio'|'Tesi'|'Novità', text, visible }
topics/{id}           { label, order }
```
- Il nome della ricercatrice in `authors` si riconosce confrontando con `profile.name` (per metterlo in grassetto).
- Un solo progetto con `featured:true` (il lavoro principale).
- Le metriche possono essere inserite a mano; in futuro importate da ORCID/OpenAlex.

## 11. Regole di sicurezza
- Lettura pubblica su `site`, `projects`, `publications`, `news`, `topics`.
- Scrittura solo se `request.auth.uid` è l'UID dell'admin (salvato in una costante delle regole).
- Storage: lettura pubblica, scrittura solo admin, dimensione massima per file e tipi ammessi (immagini, PDF).

## 12. Area admin (fuori dal mock-up, da disegnare con lo stesso stile)
- Accesso su `/admin` con email e password (Firebase Auth; "username" = un'email dedicata). Un solo utente.
- Viste: Profilo, Lavori, Pubblicazioni, Metriche, Novità, Tema (scelta palette).
- Modifica con anteprima; salvataggio immediato su Firestore; messaggi di conferma ed errore chiari.
- Rotta protetta con guard; reindirizza al login se non autenticato.

## 13. Cosa non fare
- Niente Material, niente emoji, niente gradienti decorativi.
- L'evidenziatore giallo e il cerchio rosso restano rari: se compaiono ovunque, l'attenzione si perde.
- Niente testi fissi nel codice: tutto viene da Firestore (con valori di riserva).

## 14. Riferimento visivo
Mock-up: https://claude.ai/artifact/UFkemixHYBuWcfctDcoHU6 (quarta tavola, "4 Quaderno"). I sorgenti dell'artboard sono in `Quaderno.dc.html`; per i valori esatti fare riferimento a questo documento.
