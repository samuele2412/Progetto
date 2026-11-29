# Prompt per Claude — SEO completa di Cordiale

> Da incollare in una sessione di Claude Code aperta sul repository `samuele2412/Progetto`.
> Preparato il 29 novembre 2026 dopo un audit del codice e del sito online. I risultati
> dell'audit (§2) sono un punto di partenza, non una verità: vanno riverificati.

---

## 0. Il tuo ruolo e il risultato atteso

Lavori come un team senior che unisce SEO tecnica e internazionale, SEO locale e Google
Business Profile, crawling e indicizzazione, SEO semantica e topical authority, Next.js e
prestazioni web, content strategy e copywriting orientato alla conversione, Schema.org,
Search Console e Core Web Vitals.

**Obiettivo**: rendere Cordiale (https://cordiale.susyy.org) tecnicamente impeccabile, facile
da scansionare e da indicizzare, con la migliore possibilità concreta di posizionarsi su
Google per le ricerche commerciali locali su barman, bartender e cocktail bar a domicilio a
Roma e provincia. E trasformare quelle visite in richieste di preventivo: il traffico che non
prenota non serve. Nessuno può garantire una posizione su Google: non promettere risultati.

**Come lavori**: non fermarti ai consigli. Analizza, decidi, implementa, verifica e documenta,
in autonomia. Ti fermi solo sulle voci marcate **[DECISIONE DEL PROPRIETARIO]**. Se una di
queste ha un *default*, applicalo e segnalalo nel report. Quando manca un'informazione,
implementa tutto ciò che non ne dipende e raccogli le domande in una lista unica (§13).

**Sequenza obbligatoria**

1. Ricognizione del repository (§4).
2. Audit completo (§5), scritto in un documento.
3. Piano con priorità (§6), nello stesso documento.
4. Implementazione: prima P0, poi P1, poi P2 (§7–§10), con un commit per area.
5. Verifica (§11).
6. Report finale (§12).

Non toccare il codice prima di aver scritto audit e piano. Non dichiarare finito niente che
non hai verificato. Usa gli strumenti che hai: curl, Node, Playwright (spesso
preinstallato) e, se disponibili, ricerca e lettura del web per guardare i risultati di Google.

---

## 1. Il progetto

### L'attività

La fonte di verità su chi è Samuele e su cosa il sito può promettere è
`docs/13-brand-voice.md`. È vincolante. In sintesi:

- Cordiale è il servizio di Samuele, 21 anni, bartender da quando ne aveva 16. Oggi lavora
  anche come barman sulle navi Costa Crociere e fa gli eventi privati nei periodi in cui è a
  Roma. Risponde anche da bordo e fissa le date per quando torna.
- Lavora da solo. Porta attrezzi e ghiaccio e compra lui le bottiglie. Lavora su un tavolo o
  un piano che trova sul posto (non ha un bancone mobile) e usa bicchieri monouso.
- La sua zona è Roma e provincia.
- Oggi non ha partita IVA, quindi non emette fattura. Non ha un'assicurazione e non ha ancora
  deciso i prezzi. Sul sito non c'è conferma automatica né pagamento online: la richiesta
  arriva dal modulo e risponde lui.

Il brand deve trasmettere professionalità, eleganza, personalità, qualità, esperienza e cura
dei dettagli. Lo fa con i fatti, il ritmo e la forma, non con gli aggettivi:
`docs/13` vieta espressioni come «professionalità e cortesia», «passione», «esperienza
unica», «il migliore».

### Lo stack

- Next.js 15.5 (App Router, `output: 'standalone'`), React 19, TypeScript, Tailwind 4.
- PostgreSQL 17 con Drizzle ORM: schema in `src/db/schema.ts`, migrazioni in `drizzle/`.
- Docker Compose su una VPS OVHcloud con Ubuntu. Il sito è esposto con Cloudflare Tunnel;
  Cloudflare gestisce anche DNS e protezione.
- Sito bilingue con slug localizzati, definiti in `src/lib/routes.ts` (`/it/...`, `/en/...`).
  Un solo catch-all, `src/app/[locale]/[[...slug]]/page.tsx`, risolve quattro tipi di
  pagina: le rotte del codice, le landing (tabella `landing_pages`), gli articoli (`posts`) e
  le pagine del page builder (`pages`).
- Il middleware (`src/middleware.ts`) fa tre cose: mette su ogni pagina una CSP con nonce,
  per cui tutto l'HTML è dinamico (`cache-control: private, no-store`); aggiunge il prefisso
  di lingua; protegge `/admin`.
- Il pannello `/admin` gestisce testi, landing, articoli, FAQ, cocktail e media, e ha un
  page builder e una scheda SEO.

### Come arrivano i testi in produzione (fondamentale)

I testi vivono nel database. I file in `src/content/` contengono solo valori predefiniti e
seed:

- `settings.ts` contiene i default delle impostazioni. Il pannello può salvarne una copia nel
  DB, che vince sul default (`src/lib/settings.ts`).
- `catalog.ts` ed `editorial.ts` sono seed, inseriti **solo al primo avvio** da
  `scripts/seed.ts`.
- `scripts/content-update.ts` gira all'avvio del container e porta il DB alla versione
  corrente, **ma solo per i campi ancora uguali al default precedente**. Ciò che il
  proprietario ha modificato dal pannello resta com'è ed è elencato nei log. Ogni passaggio
  è registrato in una riga della tabella `settings` (`content.update.v2`,
  `content.update.v3`), è idempotente e ha le opzioni `--dry` e `--restore`.

**Conseguenza**: modificare `src/content/*.ts` NON cambia il sito in produzione. Ogni
modifica a un contenuto che vive nel DB si fa così:

1. aggiorna i seed, per le installazioni nuove;
2. aggiungi un passaggio `content.update.v4` in `scripts/content-update.ts`, sullo stesso
   schema dei precedenti: confronto a tre (valore nel DB, default precedente, nuovo
   default); nessuna cancellazione, ma disattivazione con `active = false`; log completo dei
   valori prima e dopo; `--dry`, `--restore` e `--force`; idempotenza; lock;
3. salva i valori di partenza in un file sotto `scripts/content/`, come `legacy-v1.json` e
   `settings-history.json`, perché il confronto sia riproducibile;
4. testalo come descritto al §11.3.

I testi scritti direttamente nel codice cambiano invece con il deploy: per esempio la mappa
`titles` dentro `generateMetadata` e `src/lib/dictionary.ts`.

### Infrastruttura, branch e deploy

- Il branch di default è `claude/private-cocktail-bar-roma-3my869`. Sulla VPS,
  `scripts/update.sh` fa un backup, poi `git pull --ff-only` sul branch del checkout, poi
  rebuild e riavvio.
- Non hai accesso alla VPS, a Cloudflare, a Search Console né a Google Business Profile.
  Per tutto ciò che si fa lì, scrivi istruzioni precise per il proprietario.
- Lavora sul branch che l'ambiente ti assegna o su un branch dedicato. Non fare merge sul
  branch di produzione e non fare deploy senza il via del proprietario.

### Stato di Search Console

- La proprietà di dominio `susyy.org` è verificata. La sitemap è stata inviata e Google ha
  rilevato 36 URL.
- `https://cordiale.susyy.org/it` è indicizzata: scansione riuscita, indicizzazione
  consentita.
- Non è confermata l'indicizzazione delle altre pagine. Il sito non compare ancora per
  ricerche come «bartender a domicilio Roma».
- In passato Cloudflare Access e Bot Fight Mode impedivano a Google di raggiungere alcune
  risorse. Il problema è risolto e la sitemap risponde 200, ma non dare per scontato che sia
  tutto a posto: verifica.
- Per un sito nuovo questi tempi sono normali. Se le pagine restano ferme in «Rilevata» o
  «Scansionata, ma attualmente non indicizzata», la leva è il valore percepito della pagina:
  contenuti completi e unici, link interni, segnali esterni (Google Business Profile,
  profili, link veri).

---

## 2. Audit preliminare (29/11/2026)

L'audit è stato fatto con curl e Playwright sul sito online, sia con lo user agent di
Googlebot sia con quello di un browser, e leggendo il codice. Riverifica ogni punto prima di
intervenire.

### Cosa funziona già (da non rompere)

- `robots.txt` è generato ed è corretto: `Allow: /`, `Disallow: /admin` e `/api`, riga
  `Sitemap`.
- La sitemap è dinamica, ha 36 URL e include gli alternates.
- I redirect sono corretti: http → https con 301; `/it/` → `/it` con 308. Lo slug dell'altra
  lingua dà 404, e gli URL inesistenti danno 404 con `noindex`.
- Title, meta description, canonical, hreflang, Open Graph e JSON-LD stanno nel `<head>`
  dell'HTML iniziale, sia per Googlebot sia per un browser, nonostante lo streaming dei
  metadata di Next 15.5.
- I contenuti sono renderizzati lato server. Le FAQ usano `<details>`, quindi il testo è
  nell'HTML. `ScrollReveal` non nasconde niente lato server.
- C'è un solo H1 per pagina, tutte le immagini hanno `alt` e nessun JSON-LD è invalido.
- Le prestazioni sono buone (Playwright, emulazione Pixel 7, CPU rallentata ×4, misure prese
  da un server negli Stati Uniti):
  - home: LCP ≈ 1,9 s sull'immagine di apertura, precaricata con `fetchpriority=high`;
  - pagine interne: LCP ≈ 0,7 s;
  - CLS 0 ovunque;
  - TTFB 0,2–0,6 s.
- La pagina di ringraziamento è `noindex`. Le anteprime del page builder sono `noindex` e
  accessibili solo con una sessione.

### Problemi tecnici

| # | Problema | Dove |
|---|---|---|
| T1 | **Hreflang incoerenti.** L'HTML usa `it-IT`, `en-GB` e `x-default`; la sitemap usa `it` ed `en`, senza `x-default`. Inoltre `en-GB` rivolge la versione inglese solo agli utenti del Regno Unito, mentre il pubblico inglese di Roma (turisti, expat, matrimoni destination) arriva da ovunque. | `src/lib/i18n.ts:10`, `src/lib/seo.ts:16-21`, `src/app/sitemap.ts` |
| T2 | **Le 404 ereditano canonical e hreflang della home.** Il layout passa alle pagine di errore il canonical verso `/it` e gli hreflang della home (verificato su `/it/pagina-inesistente`). | `src/app/[locale]/layout.tsx:34-64` |
| T3 | **JSON-LD dell'attività da correggere.** Il `@type` è `["LocalBusiness","BarOrPub"]`, ma `BarOrPub` indica un locale fisico ed è sbagliato per un servizio a domicilio. `url` punta alla radice, che risponde 307. `knowsAbout` contiene le keyword («barman a domicilio Roma»…) invece di argomenti. Mancano telefono, email, `sameAs`, `logo` e la persona (Samuele). Il `Service` della home ha come nome il title della pagina, e `serviceType` è in inglese anche sulle pagine italiane. Negli articoli `author` è un'Organization e `dateModified` è uguale a `datePublished`. | `src/lib/seo.ts:105-248`, `src/components/pages/HomePage.tsx:543` |
| T4 | **FAQ duplicate.** Le stesse quattro domande generali compaiono, con markup `FAQPage`, su tutte le landing e anche sulla pagina FAQ (che ne mostra otto); in home sono visibili senza markup. La pagina FAQ include già anche i topic `pricing`, `wedding` e `corporate` (oggi vuoti), e `/pacchetti` emette `FAQPage` per `pricing`: appena quei topic avranno domande, la duplicazione si allarga. Le linee guida di Google chiedono di marcare una sola volta una FAQ ripetuta sul sito. In più, i rich result FAQ oggi sono riservati ai siti governativi e sanitari: il markup non produce né stelline né riquadri. | `LandingPageView.tsx:34,150`, `FaqPage.tsx:13-16,56`, `PackagesPage.tsx:32,164` |
| T5 | **`lastmod` inaffidabile.** Per tutte le pagine statiche e le landing, il `lastmod` della sitemap è l'avvio del processo: cambia a ogni riavvio del container anche se il contenuto non cambia. | `src/app/sitemap.ts` |
| T6 | **Template del title ridondante.** `%s \| Cordiale Roma` ripete «Roma» e consuma spazio. Esempio: «Barman a domicilio a Roma per feste private \| Cordiale Roma», 59 caratteri. | `src/content/settings.ts:566`, più l'eventuale copia nel DB |
| T7 | **Direttiva non standard.** `robots.txt` contiene `Host:`, che Google ignora. È innocua ma eliminabile. | `src/app/robots.ts:21` |
| T8 | **Favicon alla radice assente.** `/favicon.ico` → 404 (esistono solo `icon.svg` e `apple-icon.png`). | `public/`, `src/app/` |
| T9 | **Prefisso di lingua maiuscolo.** `/IT` → 307 a `/it/IT` → 404. Impatto minimo. | `src/middleware.ts` |
| T10 | **Dominio principale irraggiungibile.** `https://susyy.org` risponde 522 (Cloudflare non raggiunge l'origine). È lo stesso dominio registrabile del sito e della proprietà Search Console. | Cloudflare (proprietario) |
| T11 | **Conflitto tra canonical personalizzato e hreflang.** Una pagina del page builder con canonical personalizzato continua a dichiarare hreflang verso sé stessa e resta nella sitemap: segnali in conflitto. | `src/lib/seo.ts`, `src/app/sitemap.ts` |

### Problemi di contenuto e architettura

| # | Problema |
|---|---|
| C1 | **Cannibalizzazione.** Quattro pagine inseguono la stessa intenzione: la home (title «Cordiale · Samuele, bartender per feste private a Roma»), `/it/barman-a-domicilio-roma`, `/it/cocktail-bar-feste-private-roma` (H1 «Bartender per feste private a Roma») e `/it/pacchetti` («servizio di barman a domicilio»). Lo stesso succede in inglese. |
| C2 | **Pagine sottili.** Le landing contano 345–448 parole in tutto, header e footer compresi: il corpo vero è di 150–250 parole. Gli articoli ne contano 450–530, la galleria 230. Alcune meta description sono troppo corte: FAQ 37 caratteri, galleria 50, preventivo 79. Alcuni title sono deboli: «Galleria \| Cordiale Roma», «Journal \| Cordiale Roma», «Location, planner, catering \| Cordiale Roma». |
| C3 | **Immagini assenti o non sue.** Landing e articoli non hanno immagini: i file indicati non esistono e al loro posto compare un segnaposto. Altrove ci sono solo foto stock temporanee, nessuna con Samuele o una sua serata, e la galleria è fatta solo di stock. |
| C4 | **NAP assente.** Telefono, WhatsApp, email e social sono ancora segnaposto: nell'HTML non c'è nessun link `tel:`, `wa.me` o `mailto:`, e il JSON-LD non ha contatti. Per la SEO locale e per Google Business Profile è un blocco. Il codice li mostra da solo appena vengono inseriti nel pannello. |
| C5 | **Link interni scarsi.** Il footer collega tutte le landing (profondità 1). Però gli articoli non rimandano alle pagine di servizio con link nel testo, e le landing non rimandano né agli articoli pertinenti né fra loro. |
| C6 | **Nessuna cifra nell'articolo sui costi.** «Quanto costa un cocktail bar a domicilio a Roma» non dà numeri, mentre i marketplace pubblicano fasce di prezzo (ProntoPro, Cronoshare). Chi cerca «quanto costa» resta senza risposta. |
| C7 | **Slug fuorviante.** La pagina del servizio è `/pacchetti` ma non mostra pacchetti, perché oggi non ce ne sono di attivi. |
| C8 | **«Cocktail bar» nei title inglesi.** I title inglesi usano «cocktail bar» («Wedding cocktail bar in Rome»), ma in inglese chi cerca «cocktail bar Rome» vuole un locale dove andare a bere. |

### Ricerca keyword preliminare

Fonti: Google Autocomplete (it-IT) e una ricerca web. L'autocompletamento dimostra che una
query esiste, non quanto viene cercata. Valida i volumi con Google Keyword Planner e, appena
ci sono dati, con Search Console.

- **In italiano, per questo servizio domina «barman».** Le query suggerite sono: «barman a
  domicilio roma», «barman per feste private (roma | prezzi)», «barman per festa privata»,
  «barman per compleanno», «barman per matrimonio», «servizio barman matrimonio», «barman
  matrimonio prezzo», «quanto costa un barman per una festa privata», «quanto prende un
  barman per una serata», «costo barman per una serata», «barman a domicilio recensioni»,
  «barman a domicilio foto». Invece «bartender a domicilio» viene completato quasi solo con
  città spagnole e latinoamericane.
- **Famiglia «open bar»**: «open bar a domicilio roma», «open bar matrimonio (costo | roma |
  come funziona | si o no)», «open bar festa 18 anni», «open bar compleanno», «quanto costa
  un open bar (a persona | al matrimonio)».
- **Altre varianti commerciali**: «cocktail catering roma», «cocktail a domicilio roma»,
  «aperitivo a domicilio roma», «noleggio barman», «servizio cocktail matrimonio»,
  «cocktail bar per feste», «cocktail bar per eventi», «bar mobile per eventi».
- **Informative utili**: «come organizzare una festa di laurea | di 18 anni | di compleanno
  a casa per adulti», «cocktail per feste di compleanno», «cocktail per festa 18 anni»,
  «cocktail analcolici per feste», «cocktail facili per feste», «drink per feste di
  compleanno», «cocktail per matrimonio», «drink list matrimonio», «quanto ghiaccio per 50
  persone», «quanti cocktail con una bottiglia di gin», «quante bottiglie di prosecco per 30
  persone», «angolo cocktail festa», «festa in terrazza come organizzarla».
- **Da non inseguire come keyword principale**:
  - «barman roma» e «bartender roma»: portano a offerte di lavoro e corsi;
  - «cocktail bar rome» in inglese: si cercano locali da visitare;
  - «postazione cocktail»: chi la cerca vuole comprare attrezzatura.
- **Inglese** (turisti, expat, matrimoni destination): «hire bartender for (house) party»,
  «private bartender (cost)», «bartender for hire private party», «mobile bartender
  service», «hen party rome», «hen do rome», «bachelorette party rome». «cocktail class /
  mixology class rome» solo se Samuele offre davvero lezioni.
- **SERP di «barman a domicilio Roma»** (ricerca web del 29/11/2026): dominano i
  marketplace (Cronoshare, ProntoPro), le schede fornitori di Matrimonio.com, gli elenchi e
  le aziende di bar catering strutturate, soprattutto per matrimoni. C'è spazio concreto per
  un professionista singolo, credibile e chiaro sulle feste private. E conviene essere
  presenti, con un profilo curato, proprio sulle piattaforme che si posizionano.

---

## 3. Regole non negoziabili

1. **Nessuna promessa di posizionamento**, né nel codice né nel report.
2. **Niente keyword stuffing.** Ogni pagina ha una sola intenzione principale; sinonimi e
   varianti solo dove suonano naturali. Mai keyword negli `alt` al posto della descrizione,
   mai nel nome dell'attività su Google.
3. **Niente pagine doorway**:
   - nessuna pagina per quartiere o comune con testo intercambiabile;
   - nessuna pagina quasi duplicata, nessun testo di riempimento;
   - nessuna traduzione automatica: l'inglese del sito è scritto, non tradotto.
4. **Niente dati inventati**: recensioni, valutazioni, clienti, eventi, numeri, prezzi,
   indirizzi, premi, anni di attività, collaborazioni, foto stock presentate come sue serate.
   Si usano solo i fatti di `docs/13-brand-voice.md` e quelli che il proprietario conferma.
   Se un'informazione manca, il testo ne fa a meno oppure usa un segnaposto nello stile del
   progetto (`QUALCOSA_HERE`, che il codice non mostra e il pannello segnala). **Mai** un
   segnaposto visibile sul sito pubblico.
5. **Niente `AggregateRating` o `Review`** costruiti con testimonianze proprie: Google non
   li ammette per LocalBusiness e Organization. La sezione recensioni resta vuota finché non
   ci sono recensioni vere.
6. **`docs/13-brand-voice.md` è vincolante**: prima persona singolare, del tu, frasi brevi,
   fatti al posto degli aggettivi, nessuna parola o promessa vietata. «Bartender» è la
   parola del brand; «barman» si usa dove serve su Google, come il documento prevede.
7. **Sicurezza: non modificare** Cloudflare, VPS, CSP con nonce, HSTS, autenticazione,
   cookie, rate limit, Turnstile e upload. HSTS oggi è `max-age=0` per scelta del
   proprietario: non è un fattore SEO e non va toccato. Se una modifica di sicurezza ti
   sembra necessaria per la SEO, documenta motivo, rischio e alternativa sicura, e lasciala
   al proprietario.
8. **Niente modifiche distruttive.** Non cancellare righe, contenuti, media o funzioni: si
   disattiva (`active = false`) con un passaggio registrato e reversibile. Le migrazioni del
   DB sono solo additive (nuove colonne con default), mai rinomini o drop.
9. **Il design non si tocca**: layout, palette, tipografia, componenti e animazioni restano
   come sono. Ogni elemento visibile nuovo (un paragrafo, un blocco di link correlati,
   eventuali breadcrumb) usa componenti e classi esistenti e va controllato a 360 px. Niente
   peggioramenti su mobile.
10. **Parità IT/EN**: ogni modifica in entrambe le lingue, con slug localizzati e hreflang
    reciproci.
11. **Non si rompe niente**:
    - modulo di richiesta: `/api/requests`, validazione, Turnstile, rate limit, tracciamento
      della provenienza (UTM, referrer, pagina d'arrivo), precompilazione da `?evento=` e
      simili;
    - email, pannello, login, page builder, anteprima, upload;
    - `content-update`, migrazioni, backup.
12. **Commit piccoli e descrittivi**, uno per area, sul branch di lavoro. Niente force push,
    niente riscrittura della storia, niente merge in produzione senza conferma.
13. **Ogni modifica si verifica** (§11). Se un test fallisce, lo scrivi nel report, con
    l'output.

### Trappole note in questo codice

- Cambiare `src/content/*.ts` non cambia la produzione (§1).
- Un gruppo di impostazioni salvato dal pannello conserva tutti i suoi campi: prima di
  contare su un nuovo default, verifica cosa c'è nel DB e usa la logica del passaggio v3.
- `headers()` e `redirects()` di `next.config.ts` vengono calcolati durante `next build`:
  lì vanno solo valori costanti. I commenti del file lo spiegano.
- Il middleware gira nel runtime Edge e non può leggere il database.
- Ogni script inline, compreso il JSON-LD, deve avere il nonce: usa il componente `JsonLd`.
- `mediaExists` mette in cache il risultato in produzione. Le immagini in `public/`
  richiedono un nuovo deploy; gli upload stanno su un volume.
- `robots.ts` blocca tutto se `SITE_URL` contiene `localhost`. È voluto: non correggerlo.
- Una landing risponde solo allo slug della propria lingua. È voluto, per evitare duplicati.
- Le pagine del page builder non possono coprire le rotte del codice né le landing: lo
  impone l'ordine del resolver.
- `landingNavLabel` (`src/lib/routes.ts`) accorcia i titoli per il footer solo se iniziano
  con «Bartender per» o «Cocktail bar per» (in inglese «Bartender for» o «Cocktail bar
  for»). Se cambi gli H1 delle landing, controlla le etichette del footer.
- `content-update` scrive con SQL diretto (`pg`), non con Drizzle. Se aggiungi `updated_at`,
  aggiornalo esplicitamente anche lì.
- I seed inseriscono solo al primo avvio. Le nuove righe, per esempio le FAQ, entrano in
  produzione con un `insert` registrato nel passaggio v4.
- La VPS aggiorna con `git pull --ff-only`: la storia del branch di produzione deve restare
  lineare.

---

## 4. Fase 1 — Ricognizione del repository

Leggi per intero, prima di qualunque modifica:

- **Configurazione**: `package.json`, `next.config.ts`, `src/middleware.ts`,
  `.env.example`, `Dockerfile`, `docker-compose*.yml`, `docker/entrypoint.sh`,
  `scripts/update.sh`, `scripts/backup.sh`, `scripts/restore.sh`.
- **Routing e SEO**:
  - in `src/lib/`: `routes.ts`, `i18n.ts`, `seo.ts`, `env.ts`, `settings.ts`,
    `queries.ts`, `cms.ts`, `markdown.ts`, `media-files.ts`, `dictionary.ts`;
  - in `src/app/[locale]/`: `layout.tsx`, `[[...slug]]/page.tsx`, `not-found.tsx`,
    `error.tsx`, `anteprima/`;
  - in `src/app/`: `sitemap.ts`, `robots.ts`, `manifest.ts`, `not-found.tsx`, `layout.tsx`.
- **Componenti**: `src/components/JsonLd.tsx`, `Media.tsx`, `pages/*`, `site/*` (Header,
  Footer, SiteShell, LanguageSwitcher, MobileActionBar), `blocks/*`, `builder/*`.
- **Dati e contenuti**: `src/db/schema.ts`, `drizzle/`, `scripts/seed.ts`,
  `scripts/seed-stock-photos.ts`, `scripts/content-update.ts` con `scripts/content/*.json`,
  `src/content/*.ts`.
- **Pannello**: `src/app/admin/(panel)/seo/page.tsx`, gli editor delle collezioni (landing,
  articoli, FAQ) e dei gruppi di impostazioni, `src/app/admin/*actions.ts`.
- **Documentazione**:
  - `docs/13-brand-voice.md` (vincolante);
  - `05-seo.md`, `08-google-business-profile.md`, `12-page-builder.md`,
    `07-architettura.md`;
  - `01-analisi-mercato.md`, `06-marketing-e-funnel.md`, `10-analytics.md`,
    `photo-sources.md`.

Poi prepara l'ambiente:

```bash
npm ci
npm run typecheck && npm run lint && npm run build
docker compose -f docker-compose.dev.yml up -d     # solo Postgres
# .env da .env.example, con DATABASE_URL verso il Postgres locale
npm run db:migrate && npm run db:seed && npm run content:update
npm run build && npm run start
```

Se Docker non c'è, installa PostgreSQL in locale. Se non riesci ad avviare il sito con un
database, dichiaralo. In quel caso lavora con l'analisi statica e con letture (solo GET) del
sito in produzione, e indica nel report cosa non hai potuto verificare.

Apri il documento di audit con una **mappa del progetto**:

- come si risolve ogni URL;
- dove nasce ogni elemento SEO: title, description, canonical, hreflang, robots, Open Graph,
  JSON-LD, sitemap, robots.txt;
- per ogni testo SEO, se vive nel codice, nei default o nel DB, e come si cambia in
  produzione.

---

## 5. Fase 2 — Audit completo

Crea `docs/15-seo-audit-e-report.md`. Rifai l'audit da capo partendo dai punti del §2, sul
sito locale e, solo in lettura, su quello online. Per ogni voce indica:

- stato: ok, problema, oppure da verificare dal proprietario;
- evidenza: comando e output, oppure file e riga;
- impatto;
- correzione proposta.

**Scansione e indicizzazione**

- **robots.txt**: regole e sitemap. Nessun blocco su `/_next/`, CSS, JS, immagini e
  `/uploads`. Controlla anche il comportamento con un `SITE_URL` di sviluppo.
- **sitemap.xml**:
  - solo URL canonici, indicizzabili e con stato 200;
  - nessun URL in `noindex`, in redirect, con parametri o con canonical verso un altro URL;
  - alternates completi (`it`, `en`, `x-default`);
  - `lastmod` veritiero;
  - nessun URL mancante.
- **Codici di stato**: controlla home, ogni pagina della sitemap, URL inesistenti, slug
  dell'altra lingua, maiuscole, slash finale, http, `/` (307 negoziato sulla lingua),
  parametri UTM. Al massimo un salto di redirect, nessun soft 404.
- **Meta robots e `X-Robots-Tag`** per ogni tipo di pagina.
- **Canonical**: assoluto, https, autoreferenziale, senza parametri, coerente con sitemap e
  hreflang. Assente sulle 404.
- **HTML iniziale**: con lo user agent di Googlebot smartphone, title, meta, canonical,
  hreflang e JSON-LD devono stare nel `<head>` della risposta del server, e il contenuto
  principale nel body senza bisogno di JavaScript. Next 15.5 trasmette i metadata in
  streaming ai client non elencati in `htmlLimitedBots`. Verifica che dopo le tue modifiche
  il comportamento resti corretto. Se cambia, valuta la configurazione leggendo la
  documentazione della versione installata in `node_modules/next`.
- **Rendering**: nessun errore di idratazione o in console sulle pagine principali.
- **Profondità di scansione**:
  - ogni pagina indicizzabile si raggiunge in al massimo due clic dalla home;
  - nessuna pagina orfana;
  - nessun link interno verso URL in redirect o in 404.

**Internazionale**

- Hreflang reciproci e completi su ogni pagina e nella sitemap, con i soli codici `it`, `en`
  e `x-default`.
- `<html lang>` corretto.
- Il selettore di lingua porta alla pagina gemella.

**On-page**, per ogni URL indicizzabile:

- **title**: unico, al massimo 60 caratteri circa (580 px), keyword in testa e marchio in
  fondo;
- **meta description**: unica, 120–155 caratteri, veritiera, con un invito all'azione;
- **struttura**: un solo H1, coerente con il title; gerarchia H2/H3 logica; HTML semantico
  (`main`, `nav`, `article`, `header`, `footer`);
- **testo**: numero di parole esclusi header e footer;
- **intenzione e keyword principale**, secondo la mappa del §7.

**Dati strutturati**

- Inventario per tipo di pagina.
- Validità sintattica e coerenza degli `@id`.
- Tipi corretti, nessuna proprietà inventata, nessuna FAQ duplicata.

**Immagini**

- `alt` descrittivi, dimensioni e formati (`next/image`, AVIF/WebP), `sizes` corretti.
- Priorità solo all'immagine LCP, lazy loading per tutte le altre.
- Segnaposto.
- Immagini Open Graph per pagina: 1200×630, preferibilmente JPEG.

**Prestazioni e Core Web Vitals**

- Lighthouse o PageSpeed Insights, versione mobile, su quattro pagine: home, una landing, un
  articolo, il modulo.
- Se non sono disponibili, misura con Playwright: LCP, CLS, INP o TBT, peso del JavaScript.
- Annota i valori di partenza: serviranno a dimostrare che non peggiorano.

**Locale e fiducia**

- NAP sul sito e nel JSON-LD, area servita, contatti cliccabili.
- Pagina Chi sono; privacy e cookie complete, oppure segnaposto ancora aperti.

**Cloudflare**: elenca le impostazioni che possono bloccare o rallentare Googlebot e cosa
deve controllare il proprietario (§9.6).

---

## 6. Fase 3 — Piano con priorità

Nello stesso documento, una tabella con queste colonne: ID, intervento, impatto atteso
(alto, medio, basso), rischio, sforzo, dipendenze (servono dati del proprietario?),
priorità.

| Priorità | Cosa comprende |
|---|---|
| **P0** | Correttezza tecnica, indicizzabilità, cannibalizzazione, dati strutturati, title e description |
| **P1** | Profondità dei contenuti, E-E-A-T, link interni, immagini |
| **P2** | Rifiniture e strumenti di verifica |
| **P3** | Contenuti nuovi e attività fuori dal sito |

Separa con chiarezza ciò che puoi fare subito da ciò che richiede il proprietario. Poi
procedi senza aspettare.

---

## 7. Architettura e mappa delle keyword (strategia da implementare)

**Principi**

- Una URL per ogni intenzione di ricerca.
- La home è la pagina del servizio principale: è quella che riceverà i link di Google
  Business Profile, dei social e delle directory.
- Le pagine per tipo di evento esistono perché rispondono a problemi diversi.
- Il journal intercetta chi si sta informando e lo porta al servizio.

### Mappa obiettivo

La mappa è in italiano; l'inglese la rispecchia, con testi scritti in inglese.

| URL | Ruolo | Keyword principale | Varianti e secondarie |
|---|---|---|---|
| `/it` | Pagina del servizio principale | barman a domicilio Roma | bartender a domicilio Roma, cocktail bar a domicilio Roma, bartender privato Roma, barman Roma e provincia, noleggio barman |
| `/it/pacchetti` | Come funziona il servizio: cosa porto, cosa serve a te, come si scelgono i drink, prezzo e preventivo, zone, passaggi | servizio barman a domicilio, open bar a domicilio Roma | cosa comprende; cocktail catering Roma, ma solo descrivendo con onestà cosa è incluso e cosa no |
| `/it/cocktail-bar-feste-private-roma` | Feste private e compleanni | barman per feste private Roma | barman per compleanno, bartender per compleanni Roma, cocktail bar per feste, festa in casa, in terrazza, in villa |
| `/it/cocktail-bar-matrimonio-roma` | Matrimoni | barman per matrimonio Roma | servizio barman matrimonio, open bar matrimonio Roma, cocktail bar matrimonio, aperitivo e dopocena |
| `/it/cocktail-bar-18-anni-roma` | Diciottesimi | barman per festa di 18 anni Roma | open bar festa 18 anni, drink analcolici, servizio responsabile con i minorenni |
| `/it/cocktail-bar-laurea-roma` | Lauree | barman per festa di laurea Roma | cocktail bar festa di laurea, brindisi e serata con gli amici |
| `/it/cocktail-bar-eventi-aziendali-roma` | Eventi aziendali | barman per eventi aziendali Roma | inaugurazioni, cene di Natale aziendali. Oggi Samuele non può fatturare: non investire qui più del necessario finché la situazione non cambia |
| `/it/cocktail` | La carta | cocktail per feste | cocktail analcolici per feste, cocktail classici |
| `/it/chi-siamo` | Fiducia, E-E-A-T, ricerche sul nome | ricerche di marca (Samuele, bartender) | formazione; lavoro sulle navi da crociera, come fatto e mai come keyword |
| `/it/domande-frequenti` | Le domande prima di scrivere | domande sul barman a domicilio | quanto costa, cosa serve sul posto, zone, minorenni, pagamento |
| `/it/richiedi-preventivo` | Conversione | preventivo barman a domicilio | — |
| `/it/collaboriamo` | B2B: location, wedding planner, catering | barman per location ed eventi Roma | bartender per wedding planner |
| `/it/galleria` | Atmosfera | — | vedi §8.6 |
| `/it/journal/*` | Articoli informativi | vedi §10 | — |

### Decisioni sulla struttura

1. **Consolidare `/it/barman-a-domicilio-roma` nella home**, e allo stesso modo
   `/en/private-bartender-rome` in `/en`. Ha la stessa intenzione della home, poco testo
   proprio e divide i segnali. **[DECISIONE DEL PROPRIETARIO — default: consolidare.]**
   Prima chiedi i dati di Search Console di quella pagina: se riceve impressioni o clic
   propri su query che la home non copre, fermati e proponi di differenziarla invece di
   consolidarla. Senza dati, applica il default: il sito è giovane e quelle URL non hanno
   storia da perdere. Procedura:
   1. sposta nella home o in `/pacchetti` ciò che la landing ha di utile e unico;
   2. aggiungi redirect permanenti a un solo salto, con `redirects()` in `next.config.ts` e
      `permanent: true` (Next li esegue prima del middleware);
   3. disattiva la landing nel passaggio `content.update.v4` (`active = false`,
      `inNavigation = false`, registrato e ripristinabile);
   4. aggiorna ogni link interno, anche dentro i testi nel DB;
   5. verifica che la pagina sparisca da sitemap e footer.
2. **La home** punta su barman, bartender e cocktail bar a domicilio a Roma. Il suo title
   smette di puntare su «feste private», che passa alla pagina dedicata.
3. **`/pacchetti`** diventa la pagina di approfondimento del servizio. Qui resta anche
   l'elenco delle formule, se il proprietario ne attiverà. Lo slug «pacchetti» descrive male
   la pagina. **[DECISIONE DEL PROPRIETARIO — default: non cambiarlo.]** Se il proprietario
   approva un nuovo slug (per esempio `/it/servizio` e `/en/service`):
   - aggiorna `routeSlugs`;
   - aggiungi i redirect 308 dai vecchi indirizzi;
   - aggiorna sitemap, link interni e `localeOwningSlug` nel middleware.

   Gli slug delle pagine evento restano come sono: cambiarli vale poco.
4. **Nuove pagine per tipo di evento** solo se il proprietario conferma che fa davvero quel
   tipo di evento e c'è abbastanza materiale vero per una pagina diversa dalle altre. Spesso
   basta una sezione dentro una pagina esistente. Candidati, in ordine di interesse:
   - feste in villa, in terrazza e in piscina (estate, valore alto);
   - addii al nubilato e al celibato, anche come «hen party Rome» in inglese;
   - Natale e Capodanno in casa, se Samuele è a Roma in quei periodi;
   - lezioni di cocktail private, solo se le offre.
5. **Nessuna pagina per quartiere o comune.** La copertura geografica passa da:
   - l'area servita, scritta bene nella pagina del servizio (comuni e zone confermati dal
     proprietario);
   - `areaServed` nel JSON-LD;
   - Google Business Profile;
   - contenuti con dettagli reali del territorio: terrazze, ville dei Castelli, distanze,
     accessi.

### Title, description e H1

Riscrivi title e description di ogni pagina indicizzabile secondo la mappa, in entrambe le
lingue e nella voce del brand. Il template diventa `%s | Cordiale`: «Roma» c'è già nel testo
dei title.

**Regola**: nel title la parola che si cerca, nell'H1 quella del brand.

- Il **title** usa «barman», la parola più cercata.
- L'**H1** resta su «bartender», la parola del brand. Così la pagina copre entrambe senza
  forzature e le etichette del footer non cambiano.
- In **inglese** usa «bartender» al posto di «cocktail bar».

Esempi di direzione, da verificare per lunghezza e unicità:

| Pagina | Title IT | Title EN |
|---|---|---|
| Home | Barman e cocktail bar a domicilio a Roma \| Cordiale | Private bartender & mobile cocktail bar in Rome \| Cordiale |
| Feste private | Barman per feste private e compleanni a Roma \| Cordiale | |
| Matrimoni | Barman per matrimoni a Roma \| Cordiale | Wedding bartender in Rome \| Cordiale |
| Diciottesimi | Barman per feste di 18 anni a Roma \| Cordiale | |
| Lauree | Barman per feste di laurea a Roma \| Cordiale | |
| Aziendali | Barman per eventi aziendali a Roma \| Cordiale | |
| Collaboriamo | Barman per location, planner e catering a Roma \| Cordiale | |
| FAQ | Barman a domicilio: le domande frequenti \| Cordiale | |

**H1 della home**: **[PROPOSTA DI TESTO — serve l'ok del proprietario]** cambiare il
descrittore «Bartender privato · Roma e provincia» in «Bartender a domicilio · Roma e
provincia». Il descrittore compare come occhiello dell'H1, nel footer, nelle pagine interne
e nel manifest. Senza ok, l'H1 resta com'è e «a domicilio» va nel title, nella description e
nel primo paragrafo.

**Dove si cambia**:

- i title delle rotte del codice sono in `generateMetadata`, in
  `src/app/[locale]/[[...slug]]/page.tsx`;
- quelli di home, landing e articoli sono nel DB (`settings.seo`, `landing_pages.seo_*`,
  `posts.seo_*`) e si cambiano con il passaggio `content.update.v4`, dopo aver controllato
  che il proprietario non li abbia già modificati dal pannello.

---

## 8. Interventi tecnici nel codice (P0–P2)

### 8.1 Hreflang e internazionalizzazione

- **Separa i codici**: `<html lang>` può restare `it-IT` / `en-GB`; hreflang e
  `alternates.languages` usano `it`, `en`, `x-default`.
- **`x-default`** punta alla versione italiana, su ogni pagina e nella sitemap.
- **Una sola funzione** genera gli alternates per HTML e sitemap: niente due
  implementazioni che possono divergere.
- **Esclusioni**: una pagina con canonical personalizzato o `noindex` non dichiara hreflang
  e resta fuori dalla sitemap.
- **`og:locale:alternate`**: aggiungilo (in Next, `openGraph.alternateLocale`).
- **Radice `/`**: resta un redirect 307 negoziato sulla lingua; Googlebot, senza
  Accept-Language, finisce su `/it`. Documenta la scelta e aggiungi `Vary: Accept-Language`
  a quella risposta.
- **Maiuscole**: normalizza il prefisso di lingua (`/IT/...` → `/it/...`, 308), se è
  semplice e senza rischi.

**Accettazione**: per ogni URL della sitemap, l'insieme degli hreflang nell'HTML coincide
con quello della sitemap; include la pagina stessa, la gemella e `x-default`; la gemella
punta indietro.

### 8.2 Canonical e metadata di base

- **Layout**: togli gli alternates della home dal `generateMetadata` di
  `src/app/[locale]/layout.tsx`. Ogni pagina dichiara i propri; 404, errori e anteprime non
  hanno né canonical né hreflang.
- **404**: stato HTTP 404, `noindex`, nessun canonical.
- **Canonical**: sempre assoluto, https, senza parametri, uguale all'URL in sitemap.
- **Open Graph**: `og:image` per pagina, con l'immagine reale quando esiste, altrimenti
  quella predefinita (1200×630, JPEG). Larghezza e altezza solo se sono vere.
- **robots.txt**: togli `Host:`; il resto resta com'è.
- **Favicon**: aggiungi un `favicon.ico` (multiplo di 48 px) per i client che lo chiedono
  alla radice.

### 8.3 Dati strutturati (Schema.org, JSON-LD)

Costruisci in `src/lib/seo.ts` un grafo coerente, con `@id` stabili.

- **`WebSite`** (`#website`): nome, url della home canonica, `inLanguage`, `publisher` →
  `#business`.
- **Attività** (`#business`):
  - `@type`: `LocalBusiness`, togliendo `BarOrPub`;
  - `name`: il marchio esatto; `url`: la home canonica; `description` per lingua;
  - `logo`: un `ImageObject` raster di almeno 112×112 px; `image`: una foto reale appena
    c'è;
  - `telephone`, `email` e `sameAs` solo con valori reali (la logica che esclude i
    segnaposto c'è già);
  - `areaServed`: Roma più i comuni confermati dal proprietario. Verifica gli eventuali ID
    Wikidata prima di usarli;
  - `founder` → `#samuele`;
  - `knowsAbout`: argomenti veri (cocktail classici, cocktail sour, drink analcolici…) al
    posto delle keyword. Il campo `seo.focusKeywords` del pannello oggi serve solo a questo:
    trasformalo in un elenco di argomenti con un'etichetta chiara, oppure smetti di usarlo.
    Non lasciare nel pannello un campo che non fa niente;
  - `priceRange` solo quando esisteranno i prezzi; niente `openingHours` inventati;
  - niente indirizzo, a meno che il proprietario non confermi città, provincia e paese della
    sede (mai via e numero civico).

  Scrivi nel report che senza `address` l'attività non è idonea ai rich result di
  LocalBusiness. Va bene così: il markup serve a far capire a Google chi è e dove lavora.
- **`Person`** (`#samuele`): nome come lo vuole il proprietario, `jobTitle`, `worksFor` →
  `#business`, `url` della pagina Chi sono, `image` reale quando c'è, `sameAs` solo con
  profili veri.
- **`Service`** su home, pagina del servizio e pagine evento:
  - `name`: il nome vero del servizio, non il title della pagina;
  - `serviceType` nella lingua della pagina;
  - `provider` → `#business`, `areaServed`;
  - `offers` solo con prezzi reali.
- **`AboutPage`** per Chi sono, con `mainEntity` → `#samuele`.
- **`Article`** o `BlogPosting`: `author` → `#samuele`, `publisher` → `#business`,
  `datePublished`, `dateModified` reale, `image`, `inLanguage`, `mainEntityOfPage`.
- **`BreadcrumbList`** su tutte le pagine interne, coerente con la navigazione.
- **`FAQPage`** una sola volta per ogni coppia domanda/risposta in tutto il sito (§8.4). Non
  aspettarti rich result FAQ.
- **Niente `AggregateRating` né `Review`.**

**Accettazione**:

- ogni blocco è JSON valido;
- gli `@id` si risolvono dentro la pagina;
- nessuna proprietà ha valori segnaposto;
- dopo il deploy: validazione con Schema Markup Validator e Rich Results Test (§11.5).

### 8.4 FAQ senza duplicati

- **Domande per evento**: usa i campi che esistono già, `landing_pages.faq_topic` e
  `faqs.topic`. Per ogni pagina evento crea da tre a sei domande sue, vere e utili. Esempi:
  - diciottesimi: alcol e minorenni, analcolici, rapporto con i genitori;
  - matrimoni: coordinamento con catering e location, aperitivo e dopocena, cosa serve sul
    posto.

  Se mancano le informazioni, meglio meno domande ma vere.
- **Un solo markup per domanda**: la pagina FAQ può anche mostrare le domande per evento,
  ma il markup `FAQPage` di ogni domanda sta in un solo posto:
  - domande generali e sui prezzi: pagina FAQ;
  - domande per evento: pagina dell'evento.
- **Home**: le domande generali restano visibili, senza markup.
- **`/pacchetti`**: non deve marcare domande già marcate altrove.
- **Produzione**: le nuove FAQ entrano con il passaggio `content.update.v4` (`insert`
  registrato).

### 8.5 Sitemap

- **Contenuto**: solo URL canonici, indicizzabili e con stato 200; alternates con
  `x-default`.
- **`lastmod` veritiero**:
  - aggiungi `updated_at` a `landing_pages` e `posts` con una migrazione Drizzle additiva
    (default `now()`);
  - aggiornalo a ogni salvataggio dal pannello (per esempio con `$onUpdate` di Drizzle o
    nelle azioni del pannello) e nel passaggio `content-update`;
  - usalo per landing e articoli;
  - per le pagine del codice, usa una data reale se è ricavabile (per esempio l'ultima
    modifica delle impostazioni che le alimentano); altrimenti ometti `lastmod`.
- **`priority` e `changefreq`**: Google li ignora. Puoi lasciarli o toglierli, senza
  perderci tempo.

### 8.6 Pagine con poco valore

- **Galleria**: finché contiene solo foto stock, non offre niente di proprio.
  **[DECISIONE DEL PROPRIETARIO — default: `noindex` e fuori dalla sitemap finché non ci
  sono almeno 8–10 foto vere con didascalie.]** La pagina resta nel menu. Implementalo con
  un interruttore facile da invertire, non con una modifica nascosta.
- **Indice del journal**: deve avere un'introduzione vera e link chiari agli articoli.
- **Preventivo**: resta indicizzabile. Aggiungi una breve introduzione su cosa succede dopo
  l'invio, con tempi realistici e senza promettere «entro 24 ore». Il modulo non si tocca.

### 8.7 Link interni

- **Articoli** → pagine di servizio pertinenti: 2–4 link nel testo, con anchor descrittivi
  e vari. Mai la stessa keyword esatta ovunque.
- **Pagine evento** → articoli pertinenti, carta, FAQ, più un blocco «altre occasioni» verso
  2–3 pagine evento affini, costruito con i componenti esistenti.
- **Pagina del servizio** → pagine evento e articolo sui costi.
- **Pulizia**: nessun link interno verso URL in redirect, nessuna pagina orfana.
- **Breadcrumb visibili**: **[PROPOSTA]** solo se si integrano nel design esistente (sopra
  l'H1 delle pagine interne, nello stile dell'occhiello). Altrimenti solo il markup.

### 8.8 Immagini

- Quando arriveranno le foto vere (dal pannello Media), ogni pagina evento e ogni articolo
  dovrà avere almeno un'immagine pertinente, con `alt` descrittivo e un nome file parlante.
  Prepara il codice perché le mostri bene. Non inventare didascalie sulle foto stock.
- `priority` e `fetchpriority=high` solo sull'immagine LCP; tutte le altre lazy.
- Una sitemap delle immagini ha senso solo quando ci saranno foto vere.

### 8.9 Prestazioni

Le prestazioni sono buone: l'obiettivo è non peggiorarle.

- Non introdurre nuove librerie, font o script.
- Non cambiare il rendering dinamico imposto dalla CSP con nonce.
- Misura prima e dopo (§11).

### 8.10 Strumento di verifica permanente

Crea `scripts/seo-check.ts` (eseguibile con `tsx`, possibilmente senza dipendenze nuove) e
lo script npm `seo:check`. Con `BASE_URL` (locale o produzione, solo richieste GET) legge la
sitemap e, per ogni URL, controlla:

- stato 200 e nessun `noindex`;
- un solo H1;
- title e description presenti, unici, nei limiti di lunghezza;
- canonical assoluto e autoreferenziale;
- hreflang `it`/`en`/`x-default` reciproci e uguali a quelli della sitemap;
- JSON-LD valido, con i tipi attesi per il tipo di pagina, e nessuna FAQ marcata due volte;
- link interni senza 3xx né 4xx;
- immagini con `alt`.

Inoltre controlla, a livello di sito:

- le URL consolidate rispondono con 308 o 301 in un solo salto;
- un URL inesistente dà 404, con `noindex` e senza canonical;
- robots.txt punta alla sitemap giusta.

Lo script stampa un riepilogo leggibile ed esce con un codice d'errore se qualcosa non va.
Documentalo nel README.

---

## 9. SEO locale

### 9.1 NAP e contatti

Nome (il marchio esatto), area servita (Roma e provincia, più i comuni confermati) e
telefono devono essere identici ovunque: sito, JSON-LD, Google Business Profile, Instagram,
directory.

- Il codice mostra già questi dati (header, footer, barra mobile, WhatsApp) appena vengono
  inseriti in *Testi e contatti*. Verifica che succeda in ogni posizione.
- Verifica che i link `tel:` e `wa.me` siano tracciati come conversioni (`data-track`).
- Elenca nel report i segnaposto che mancano.

### 9.2 Area servita nei contenuti

Nella pagina del servizio, aggiungi una sezione «Dove lavoro» con:

- i comuni e le zone che il proprietario conferma;
- informazioni pratiche vere: trasferta, distanza massima, cosa cambia fuori Roma.

Nessuna lista di comuni messa lì solo per la SEO.

### 9.3 Google Business Profile (istruzioni per il proprietario)

Aggiorna `docs/08-google-business-profile.md` e riassumi nel report una procedura
verificata sulle regole attuali di Google:

- **Tipo di scheda**: attività di servizio a domicilio, con indirizzo nascosto e aree
  servite (fino a 20, entro circa due ore di guida). Per la verifica serve un indirizzo
  reale, mai un coworking o un indirizzo fittizio.
- **Idoneità**: da valutare con il proprietario e, se serve, con un commercialista. Non dai
  tu consulenza legale. Punti da chiarire:
  - i periodi di assenza per le navi: orari veritieri, eventuali orari speciali o chiusure
    temporanee;
  - l'assenza di partita IVA e cosa può servire per la verifica video.
- **Nome**: il marchio esatto, senza keyword.
- **Categorie**: come principale, la più specifica presente oggi nell'elenco di Google
  (cerca voci come «bartending», «catering», «servizio per feste»); poi le secondarie
  pertinenti.
- **Contenuti della scheda**: servizi con descrizioni vere, descrizione di massimo 750
  caratteri basata sui fatti di `docs/13`, foto reali, post periodici.
- **Sito**: la home canonica, `https://cordiale.susyy.org/it`, con UTM
  (`?utm_source=google&utm_medium=organic&utm_campaign=gbp`); il canonical mantiene pulito
  l'URL.
- **Recensioni**: il link breve per chiederle.

Ripeti la stessa operazione su Bing Places (importabile da Google) e su Apple Business
Connect.

### 9.4 Recensioni

- Scrivi una procedura per chiedere una recensione dopo ogni evento, con un messaggio
  pronto in italiano e in inglese, nella voce del brand e con il link breve.
- Rispondere a tutte le recensioni; niente incentivi, niente selezione delle recensioni.
- Sul sito, testimonianze vere solo con il permesso dei clienti, come testo e senza markup
  di valutazione.

### 9.5 Citazioni e backlink

Prepara un piano realistico. Niente link comprati, PBN o scambi di link in massa.

- **Profili** curati e coerenti sulle piattaforme che si posizionano per le query obiettivo:
  Cronoshare, ProntoPro, Matrimonio.com (nella categoria pertinente), più Instagram,
  Facebook, TikTok e PagineGialle.
- **Collaborazioni vere** con location per eventi, wedding planner, catering, fotografi e
  DJ: pagina partner o menzione con link, solo se reali.
- **Altre fonti**:
  - scuole e corsi frequentati (pagina ex allievi, se esiste);
  - associazioni studentesche, per le lauree;
  - blog ed eventi locali, con una storia vera: il ragazzo di 21 anni che porta il ritmo
    delle navi alle feste di Roma.

Per ogni voce indica perché è pertinente, cosa pubblicare e chi lo fa. Al massimo un'azione
a settimana: la qualità prima della quantità.

### 9.6 Cloudflare e accessibilità per Googlebot (checklist per il proprietario)

Non modificare niente. Prepara una lista di controlli, con il percorso nel pannello di
Cloudflare:

- **Bot Fight Mode**: spento, oppure con la verifica che i bot verificati non ricevano
  challenge.
- **Regole WAF e challenge**: eventuale regola di salto per i bot noti (`cf.client.bot`, se
  il piano la offre). Nei Security Events filtrati per Googlebot non devono comparire
  blocchi.
- **Cloudflare Access**: solo su `/admin` (facoltativo). Mai su pagine pubbliche,
  `/_next/*`, `/images/*`, `/uploads/*`, `/api/requests`, `robots.txt` o `sitemap.xml`.
- **Crawler di IA** e robots.txt gestito da Cloudflare: Googlebot e Bingbot sempre ammessi.
  La scelta su GPTBot e simili è del proprietario.
- **Ottimizzazioni**: Rocket Loader spento (rompe l'idratazione), Always Use HTTPS acceso,
  nessuna cache dell'HTML.
- **Dominio principale**: `susyy.org` risponde 522. Va sistemato o fatto rispondere in modo
  pulito.
- **Uptime**: un monitoraggio su `/api/health`. Se il tunnel cade, Google trova il sito
  irraggiungibile.

### 9.7 Dominio [DECISIONE DEL PROPRIETARIO]

Spiega nel report, con pro e contro, perché conviene valutare **adesso** un dominio
dedicato (per esempio un `.it` con il nome del marchio) invece di `cordiale.susyy.org`:

- più fiducia e più clic nei risultati;
- coerenza con Google Business Profile e con le directory;
- i link si accumulano su un dominio proprio.

Il sito è giovane e quasi senza storia: oggi la migrazione costa poco, mentre dopo aver
costruito profili, recensioni e link costerà molto.

Se il proprietario decide di migrare, prepara il piano:

- `SITE_URL` e hostname del tunnel;
- redirect 301 URL per URL dal vecchio host;
- strumento «Cambio di indirizzo» di Search Console, se applicabile;
- aggiornamento di Google Business Profile, social e directory;
- nuova sitemap.

Verifica anche che il codice resti indipendente dal dominio: oggi lo è grazie a `SITE_URL`.

---

## 10. Contenuti

### 10.1 Regole di scrittura

- Usa la voce di `docs/13-brand-voice.md`: prima persona, del tu, fatti al posto delle
  promesse.
- Ogni pagina risponde per intero all'intenzione della sua keyword: cosa, per chi, dove,
  come funziona, cosa è incluso e cosa no, cosa serve sul posto, come si chiede un
  preventivo. Niente riempitivi: se mancano informazioni vere, la pagina resta più corta e il
  report dice cosa servirebbe.
- **Lunghezze indicative**: 600–900 parole di contenuto proprio per le pagine evento;
  900–1.500 per gli articoli, quando l'argomento lo richiede. Sono ordini di grandezza, non
  obiettivi da raggiungere a ogni costo.
- **Keyword principale**: nel title, nell'H1 in forma naturale, nelle prime righe e in un H2
  se ha senso. Varianti e sinonimi sparsi in modo naturale.
- **Inglese** scritto per chi legge in inglese (turisti, expat, matrimoni destination), non
  tradotto parola per parola.
- **In produzione**: ogni contenuto nuovo o riscritto va nel DB con `content.update.v4` e
  nei seed, mai solo nel codice.

### 10.2 Pagine da migliorare

- **Home**: title, description e primo paragrafo sulla keyword principale. La struttura in
  cinque capitoli e il design restano.
- **Servizio (`/pacchetti`)**: la pagina più completa sul «come». Deve dire:
  - cosa porto e cosa serve a te (spazio, piano di lavoro, eventualmente corrente e acqua,
    se confermati);
  - come si sceglie la carta e come si arriva al prezzo;
  - dove lavoro e quali sono i passaggi dalla richiesta alla festa;
  - cosa oggi non è incluso (bancone, bicchieri di vetro, fattura), detto senza imbarazzo.
- **Le cinque pagine evento**: sezioni specifiche e diverse fra loro, FAQ proprie, link
  interni, CTA con l'evento precompilato (c'è già).
- **Chi sono**: i fatti (l'inizio, la formazione, le navi, il metodo), una foto vera appena
  c'è, il markup `Person`.
- **FAQ**: nuove domande vere man mano che il proprietario fornisce le risposte (prezzi,
  ospiti massimi, durata, anticipo, fine serata).
- **Cocktail**: titolo e introduzione orientati a «cocktail per feste»; descrizioni vere dei
  drink che Samuele prepara davvero (da confermare); gli analcolici.
- **Collaboriamo**: title e testo per location, planner e catering a Roma.
- **Articoli esistenti**: titoli e contenuti più completi, autore, data di aggiornamento,
  link interni.
- **Articolo sui costi**: va aggiornato con le cifre vere appena il proprietario le decide.
  Fino ad allora spiega bene voci e fattori del prezzo, senza inventare numeri. Citare le
  fasce pubblicate dai marketplace, con fonte e data, è possibile solo con l'ok del
  proprietario, perché orienta la percezione del prezzo.

### 10.3 Piano editoriale (P3)

Prepara nel report un calendario di 12 mesi, con uno o due articoli al mese. Per ogni
articolo indica: keyword principale, intenzione, pagina di servizio a cui porta,
informazioni da chiedere a Samuele, mese di pubblicazione.

I contenuti impiegano mesi a posizionarsi, quindi:

- i temi estivi si pubblicano tra gennaio e marzo, perché il picco delle feste è
  maggio–settembre;
- quelli sulle lauree prima delle sessioni;
- quelli su Natale e Capodanno entro settembre.

Candidati, da filtrare con i dati e con quello che Samuele sa davvero:

1. Quanto costa un barman per una festa privata a Roma (aggiornamento dell'articolo
   esistente, con cifre reali).
2. Quanti cocktail, quanto ghiaccio e quante bottiglie servono per una festa
   (aggiornamento, con tabelle per 20, 30 e 50 persone e calcoli dichiarati, per esempio i
   millilitri per drink).
3. Open bar a domicilio: come funziona e cosa chiedere (aggiornamento di «open bar in
   casa»).
4. Come organizzare il bar per una festa di 18 anni: alcol e minorenni, analcolici → pagina
   diciottesimi.
5. Cocktail per una festa di compleanno: come scegliere la lista → pagina feste private.
6. Open bar al matrimonio: come funziona, quanto costa, cosa chiedere → pagina matrimoni.
7. Festa di laurea a casa o in terrazza: brindisi, drink e quantità → pagina lauree.
8. Cocktail analcolici per feste, quelli che piacciono davvero → carta e diciottesimi.
9. Festa in terrazza o in villa d'estate a Roma: caldo, ghiaccio, organizzazione del bar →
   feste private.
10. In inglese: come assumere un bartender privato a Roma (costi, come funziona) e, se
    pertinente, il bar per un hen party o una festa in villa.

Valuta come P3 un **calcolatore delle quantità per la festa**, solo se Samuele ne conferma i
numeri: risponde a molte ricerche informative ed è il tipo di risorsa che altri siti
linkano.

---

## 11. Fase 5 — Verifica

### 11.1 Qualità del codice

`npm run typecheck`, `npm run lint` e `npm run build` passano tutti senza errori.

### 11.2 Il sito in locale

- Avvia il sito con il database e controlla, in italiano e in inglese, ogni tipo di pagina.
- Esegui `npm run seo:check` con `BASE_URL` locale: tutto deve essere verde. Per vedere
  canonical e robots come in produzione, avvia una volta con
  `SITE_URL=https://cordiale.susyy.org`, solo per leggere l'HTML.
- Con lo user agent di Googlebot smartphone e con JavaScript disattivato, i metadata devono
  stare nel `<head>` e il contenuto deve essere completo.
- Le URL consolidate rispondono 308 (o 301) verso la destinazione finale in un solo salto,
  e non restano link interni verso i vecchi indirizzi.

### 11.3 Passaggio dei contenuti

Simula la produzione:

1. sul branch di produzione, applica migrazioni e seed su un DB pulito;
2. modifica a mano un campo, come farebbe il proprietario dal pannello (per esempio la
   description di una landing);
3. passa al tuo branch, applica le migrazioni, esegui `content:update -- --dry`, leggi
   l'elenco delle modifiche, poi applicale;
4. verifica che:
   - i campi non toccati siano aggiornati;
   - il campo modificato a mano sia rimasto com'era e compaia nell'elenco;
   - le nuove FAQ ci siano;
   - la landing consolidata sia disattivata;
5. esegui `content:restore` e verifica che tutto torni com'era, tranne i campi modificati
   nel frattempo; poi riapplica con `--force`;
6. riavvia: il secondo avvio non deve cambiare niente (idempotenza).

### 11.4 Non regressione

- **Modulo di richiesta**, in italiano e in inglese:
  - invio completo, con la riga nel DB;
  - pagina di conferma con il codice;
  - provenienza salvata (UTM, referrer, pagina d'arrivo);
  - precompilazione da `?evento=`, `?data=`, `?ospiti=` e simili.
- **Pannello**:
  - login;
  - modifica di testi, landing, articoli e FAQ;
  - scheda SEO;
  - page builder: bozza, anteprima, pubblicazione, ripristino di una versione;
  - Media.
- **Interfaccia**: cambio lingua, tema chiaro e scuro, barra mobile, menu mobile.
- **Design**: screenshot con Playwright a 360 e 1280 px delle pagine toccate, prima e dopo.
  Nessuna differenza oltre a quelle volute.
- **Prestazioni**: prima e dopo, sulle stesse pagine. Nessun peggioramento di LCP, CLS, INP
  o TBT.

### 11.5 Dopo il deploy (istruzioni per il proprietario, e per te se avrai accesso)

- Esegui `npm run seo:check` con `BASE_URL=https://cordiale.susyy.org`.
- Controlla con `curl -I` redirect, robots.txt e sitemap.
- **Search Console**:
  - invia di nuovo la sitemap;
  - esegui Controllo URL con test dal vivo su home, pagina del servizio, ogni pagina evento
    e un articolo;
  - chiedi l'indicizzazione delle pagine principali, in ordine di importanza (la quota
    giornaliera è limitata);
  - dopo 1–2 settimane controlla il report Pagine (motivi di esclusione), le Statistiche di
    scansione (stato dell'host) e le Prestazioni filtrate per pagina e query;
  - consiglia di aggiungere una proprietà con prefisso URL `https://cordiale.susyy.org/`,
    per leggere i dati del solo sito.
- **Rich Results Test e Schema Markup Validator** su home, una pagina evento, un articolo e
  la pagina FAQ.
- **Cloudflare**: nei Security Events nessun Googlebot bloccato.
- **Bing Webmaster Tools**: importazione da Search Console e invio della sitemap.

---

## 12. Fase 6 — Report finale

Completa `docs/15-seo-audit-e-report.md`. Aggiorna anche `docs/05-seo.md` (strategia e
mappa keyword → URL) e `docs/08-google-business-profile.md`, così la documentazione non si
contraddice.

Il report contiene:

1. **Sintesi** in dieci righe: cosa è cambiato, perché, cosa resta da fare.
2. **Problemi trovati**, con l'evidenza e lo stato: risolto, parziale o aperto.
3. **Modifiche**, per area e per commit, con il motivo.
4. **Mappa keyword → URL** definitiva, in italiano e in inglese.
5. **Contenuti**: pagine riscritte e nuove, parole prima e dopo, FAQ per pagina, link
   interni aggiunti.
6. **Dati strutturati**: i tipi per pagina e un esempio di JSON-LD per home, pagina evento e
   articolo.
7. **Test eseguiti**, con l'esito reale: anche quelli falliti o non eseguibili, e perché.
8. **Deploy e rollback**:
   - backup con `./scripts/backup.sh`;
   - merge nel branch usato dalla VPS e `./scripts/update.sh`;
   - cosa cercare nei log (`content.update.v4`);
   - come tornare indietro: `git revert` più un nuovo deploy;
     `node dist-scripts/content-update.cjs --restore` per i testi.
9. **Azioni del proprietario**, in ordine di impatto: contatti veri (NAP), Search Console,
   Google Business Profile, foto vere, prezzi, prime recensioni, Cloudflare, dominio,
   citazioni e collaborazioni.
10. **Domande aperte** (§13).
11. **Piano a 90 giorni e KPI** (revisione mensile):
    - URL indicizzati sul totale;
    - impressioni, clic e posizione media per le query obiettivo (Search Console);
    - visualizzazioni, chiamate e richieste da Google Business Profile;
    - richieste dal modulo con provenienza organica (il sito la salva già).
12. **Limiti e rischi**: nessuna garanzia di posizionamento; tempi realistici (mesi, non
    settimane, per query competitive con un dominio giovane); stagionalità; dipendenza dalle
    informazioni del proprietario.

---

## 13. Informazioni da chiedere al proprietario

Raccoglile in una lista unica all'inizio del report, separando ciò che blocca il lavoro da
ciò che lo migliora. Intanto procedi con tutto il resto.

1. **Contatti**: telefono (formato +39…), WhatsApp, email (meglio sul dominio del sito),
   profili Instagram, TikTok e Facebook.
2. **Dominio**: resta `cordiale.susyy.org` o se ne prende uno dedicato? Cosa c'è su
   `susyy.org`?
3. **Zone**: comuni e quartieri serviti davvero, trasferta, distanza massima.
4. **Prezzi**: fasce o «a partire da», cosa è incluso, numero minimo di ospiti, acconto.
5. **Capacità e logistica**:
   - quanti ospiti al massimo da solo, durata tipica, tempo di allestimento;
   - cosa serve sul posto (spazio, corrente, acqua);
   - fine serata (pulizia, rifiuti, bottiglie avanzate);
   - anticipo consigliato per la richiesta.
6. **Periodi a Roma** nel 2027.
7. **Carta**: i cocktail che prepara davvero, gli analcolici, eventuali drink suoi.
8. **Tipi di evento** che vuole davvero: matrimoni (quali?), aziendali (senza fattura?),
   feste in villa, addii al nubilato, Natale e Capodanno, lezioni di cocktail.
9. **Materiale**: foto vere (con il consenso delle persone riconoscibili) e testimonianze
   vere (con il permesso dei clienti).
10. **Google Business Profile**: esiste? Account, categoria, stato della verifica.
11. **Search Console**: esportazione di Prestazioni (query e pagine), report Pagine con i
    motivi di esclusione, Statistiche di scansione, esito del Controllo URL delle pagine
    principali.
12. **Cloudflare**: stato di Bot Fight Mode, regole WAF, applicazioni Access (su quali
    percorsi), impostazioni sui crawler di IA.
13. **Approvazioni**:
    - il consolidamento della landing «barman a domicilio», se ci sono dati contrari;
    - il nuovo descrittore «Bartender a domicilio»;
    - il `noindex` della galleria;
    - l'eventuale nuovo slug di `/pacchetti`;
    - le nuove pagine evento.
14. **Costa Crociere**: cosa consente il contratto sull'uso del nome e sul lavoro extra (già
    segnalato in `docs/13`). Fino a conferma, il nome resta solo dove c'è oggi e mai come
    keyword.

---

## 14. Criteri di completamento

Il lavoro è finito quando:

- tutti i P0 sono implementati e verificati, e i P1 sono implementati per quanto le
  informazioni disponibili lo consentono;
- `npm run typecheck`, `npm run lint`, `npm run build` e `npm run seo:check` passano;
- modulo di richiesta, pannello e passaggio dei contenuti funzionano come prima;
- design e prestazioni non sono peggiorati;
- il report è completo e onesto, e la parte che riguarda il proprietario si può usare senza
  conoscenze tecniche.
