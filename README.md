# Sito personale di Simona Nisticò

Il sito <https://simona-nistico.github.io/> è fatto con [Angular](https://angular.dev). I contenuti stanno in un
database [Firebase](https://firebase.google.com) e si modificano dalla pagina `/admin` del sito, con email e password.
GitHub Pages ospita le pagine.

Finché Firebase non è configurato il sito funziona lo stesso, con i contenuti iniziali di `src/data/seed.json`, e
`/admin` avvisa che manca la configurazione.

## Modificare i contenuti

1. Aprire <https://simona-nistico.github.io/admin> e accedere.
2. Scegliere la sezione, modificare e premere **Save**. Chi visita il sito vede la modifica subito.

| Sezione | Cosa contiene |
| --- | --- |
| Profile | testi della homepage, riquadro "Open to collaborations", link ai profili |
| Research | linee di ricerca; una sola è quella principale |
| Publications | elenco, ricerca e importazione da BibTeX |
| Topics | linguette della pagina Publications |
| News | note della homepage |
| Service | workshop, comitati di programma, riviste |
| Teaching | argomenti di tesi disponibili, corsi, tesi seguite e dottorandi |
| Metrics | citazioni e h-index |
| Theme | colori del sito |

Le sezioni senza voci non compaiono sul sito.

**Aggiungere una pubblicazione:** in Publications incollare la voce BibTeX (da DBLP, Scholar o dall'editore), premere
**Read the entries**, scegliere il tema e salvare. Le voci già presenti vengono riconosciute e saltate. Per mostrarla
in homepage, aprirla con **Edit** e spuntare **Selected**.

Le pagine salvate su GitHub Pages, quelle che leggono i motori di ricerca, si aggiornano ogni notte. Per aggiornarle
subito: su GitHub, scheda **Actions → Deploy to GitHub Pages → Run workflow**.

## Sostituire la foto o il CV

Su GitHub aprire la cartella `public/images/` (foto, `profile.jpg`) o `public/cv/` (CV, `Nistico_CV.pdf`), scegliere
**Add file → Upload files**, caricare un file con lo **stesso nome** e premere **Commit changes**. Il sito si aggiorna
in pochi minuti.

## Vedere il sito in locale

Serve Node.js 22.23 o successivo (con [nvm](https://github.com/nvm-sh/nvm): `nvm use`) e pnpm, che si attiva con
`corepack enable`. Poi:

```bash
pnpm install
```

```bash
pnpm dev
```

Il sito è su <http://localhost:4200/>.

| Comando | Cosa fa |
| --- | --- |
| `pnpm test:logic` | prova la logica e gli script |
| `pnpm test:ui` | prova le pagine e l'area admin |
| `pnpm typecheck`, `pnpm lint` | controlla il codice |
| `pnpm build` | genera il sito in `out/` e ne controlla le pagine |
| `pnpm seed` | rigenera `src/data/seed.json` dai file di `src/data` e `src/contents` |

## Configurare Firebase la prima volta

Prima serve il sito in locale (sezione precedente). Basta il piano gratuito (Spark), senza carta di credito.
I nomi dei menu possono cambiare leggermente.

1. **Progetto.** Su <https://console.firebase.google.com> creare un progetto. Google Analytics non serve.
2. **Database.** Aprire **Firestore Database → Create database**, scegliere una posizione in Europa e la modalità
   **production**.
3. **Accesso.** Aprire **Authentication → Get started → Email/Password** e attivare solo la prima opzione.
4. **Il tuo utente.** In **Authentication → Users → Add user** inserire email e una password robusta, usata solo qui.
   Copiare lo **User UID** che compare nell'elenco.
5. **Niente altri utenti.** In **Authentication → Settings → User actions** togliere la spunta a
   **Enable create (sign-up)**. In **Authorized domains** aggiungere `simona-nistico.github.io`.
6. **Configurazione.** In **Project settings → Your apps** aggiungere un'app web (icona `</>`), senza Hosting. Copiare
   i valori di `firebaseConfig` in `src/firebase.config.ts`, al posto di `null`:

   ```ts
   export const firebaseConfig: FirebaseOptions | null = {
     apiKey: '…',
     authDomain: '…',
     projectId: '…',
     appId: '…',
   }
   ```

   Questi valori non sono segreti: a proteggere i dati sono le regole del punto seguente. La password invece non va
   mai scritta in un file.
7. **Regole.** In `firestore.rules` sostituire `REPLACE_WITH_ADMIN_UID` con lo User UID. Copiare tutto il file in
   **Firestore Database → Rules** e premere **Publish**.
8. **Prova delle regole.** Creare in **Authentication → Users** un secondo utente provvisorio, poi lanciare il comando
   qui sotto. Chiede le due password, che non vengono mostrate né salvate, e usa solo documenti di prova che poi
   elimina.

   ```bash
   pnpm check:rules
   ```

   Se tutto è `ok`, eliminare l'utente provvisorio. Se compare `FAILED`, non pubblicare il sito.
9. **Contenuti iniziali.** Caricarli una volta sola:

   ```bash
   pnpm seed:upload
   ```

   Se il database ha già dei contenuti il comando si ferma, per non cancellare le modifiche fatte da `/admin`.

10. **Messa online.** Le modifiche a `src/firebase.config.ts` e `firestore.rules` valgono solo su questo computer
    finché non arrivano su GitHub. Seguire la sezione qui sotto.

## Mettere online questa versione

1. **Revocare il vecchio token di GitHub** salvato nell'indirizzo del repository su questo computer: chi lo legge può
   modificare i repository. Si fa su GitHub, in **Settings → Developer settings → Personal access tokens**. Poi
   toglierlo dall'indirizzo:

   ```bash
   git remote set-url origin https://github.com/simona-nistico/simona-nistico.github.io.git
   ```

   e accedere in un altro modo, per esempio con [GitHub CLI](https://cli.github.com):

   ```bash
   gh auth login
   ```

2. Su GitHub esistono solo `develop` e `gh-pages`: creare `main`, da cui il sito viene pubblicato.

   ```bash
   git push -u origin main
   ```

3. Nelle impostazioni del repository su GitHub:
   - **General → Default branch:** scegliere `main`. Senza, l'aggiornamento notturno non parte.
   - **Environments → github-pages → Deployment branches:** aggiungere `main`.
4. Pubblicare il branch con la nuova versione:

   ```bash
   git push -u origin quaderno
   ```

5. Su GitHub aprire una pull request da `quaderno` a `main` e aspettare che i controlli siano verdi.
6. In **Settings → Pages** cambiare la sorgente da `gh-pages` a **GitHub Actions**, poi unire la pull request.
7. Quando **Deploy to GitHub Pages** ha finito (scheda **Actions**), aprire
   <https://simona-nistico.github.io/admin> e accedere.

Il sito precedente resta nel branch `gh-pages`: per tornare indietro basta rimetterlo come sorgente in
**Settings → Pages** (**Deploy from a branch**).

## Se qualcosa non va

- **Un'esecuzione è rossa in Actions:** aprirla e guardare il passo in rosso. Il sito online resta quello precedente.
- **`Firestore could not be read` nel deploy:** il database non ha risposto. Rilanciare il workflow più tardi.
- **L'aggiornamento notturno si è fermato:** GitHub sospende i lavori programmati dopo 60 giorni senza attività nel
  repository. In **Actions → Deploy to GitHub Pages** premere **Enable workflow**.
- **Password dimenticata:** in Firebase, **Authentication → Users**, menu dell'utente, **Reset password**.

## Licenza

Il codice è distribuito con licenza AGPL-3.0 (file `LICENSE`).
