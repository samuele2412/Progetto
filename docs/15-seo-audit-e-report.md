# 15 — SEO: audit, piano e report

Lavoro fatto sul branch `ccr-0e2fc5c7-h9xvex` a partire dal prompt
[`14-prompt-seo.md`](14-prompt-seo.md), il 29 novembre 2026.

- **Stato del documento**: audit e piano (§1–§5) scritti **prima** di toccare il
  codice. Il report finale (§6 in poi) si completa man mano che gli interventi
  vengono implementati e verificati.
- **Fonti**: lettura del codice; sito locale avviato con PostgreSQL e dati di
  seed; sito online letto **solo con richieste GET**, con lo user agent di
  Googlebot smartphone e con quello di un browser.
- **Nessuna promessa di posizionamento.** Questo documento descrive cosa rende il
  sito più facile da capire e da indicizzare per Google, non dove comparirà.

---

## 1. Domande per il proprietario

Raccolte qui, in un posto solo. Intanto il lavoro va avanti su tutto ciò che non
ne dipende; dove una decisione aveva un *default*, è applicato e segnalato.

### Bloccano qualcosa

| # | Domanda | Cosa sblocca |
|---|---|---|
| 1 | **Contatti veri**: telefono (+39…), numero WhatsApp, email (meglio sul dominio del sito), profili Instagram, TikTok, Facebook. | NAP, link `tel:`/`wa.me`/`mailto:`, `telephone`/`email`/`sameAs` nel JSON-LD, Google Business Profile. Il codice li mostra da solo appena li inserisci in *Testi e contatti*. |
| 2 | **Zone**: comuni e quartieri serviti davvero, trasferta, distanza massima. | La sezione «Dove lavoro» della pagina del servizio e `areaServed` oltre a «Roma» e «Città metropolitana». |
| 3 | **Prezzi**: fasce o «a partire da», cosa è incluso, minimo di ospiti, acconto. | Le cifre nell'articolo sui costi, `priceRange` e `offers` nel JSON-LD. Senza prezzi nessun numero compare. |
| 4 | **Google Business Profile**: esiste? Account, categoria, stato della verifica. | La procedura del §11 e della `docs/08`. |
| 5 | **Search Console**: esportazione di *Prestazioni* (query e pagine) e del report *Pagine*, *Statistiche di scansione*, esito del *Controllo URL* delle pagine principali. | Confermare o rivedere il consolidamento della landing «barman a domicilio» (§5, A7) e misurare i KPI. |

### Migliorano il lavoro

| # | Domanda |
|---|---|
| 6 | **Dominio**: resta `cordiale.susyy.org` o se ne prende uno dedicato (es. un `.it` con il marchio)? Cosa deve rispondere su `susyy.org`, che oggi dà errore 522? (§11.6) |
| 7 | **Capacità e logistica**: quanti ospiti al massimo da solo, durata tipica, tempo di allestimento; cosa serve sul posto oltre al tavolo (spazio, corrente, acqua); fine serata (pulizia, rifiuti, bottiglie avanzate); con quanto anticipo conviene scriverti. |
| 8 | **Periodi a Roma nel 2027.** |
| 9 | **Carta**: i cocktail che prepari davvero, gli analcolici, eventuali drink tuoi. |
| 10 | **Tipi di evento** che vuoi davvero: matrimoni (quali?), aziendali (senza fattura?), feste in villa/terrazza/piscina, addii al nubilato e al celibato, Natale e Capodanno, lezioni di cocktail. |
| 11 | **Materiale**: foto vere (con il consenso delle persone riconoscibili) e testimonianze vere (con il permesso dei clienti). |
| 12 | **Cloudflare**: stato di Bot Fight Mode e delle *JavaScript detections*, regole WAF, applicazioni Access (su quali percorsi), impostazioni sui crawler di IA. |
| 13 | **Costa Crociere**: cosa permette il contratto sull'uso del nome e sul lavoro extra (già segnalato in `docs/13`). Fino a conferma il nome resta solo dove c'è oggi, mai come parola chiave. |

### Approvazioni (con il default applicato)

| # | Decisione | Default applicato |
|---|---|---|
| 14 | Consolidare `/it/barman-a-domicilio-roma` e `/en/private-bartender-rome` nella home. | **Consolidate** (redirect 308, landing disattivata e ripristinabile). Se Search Console mostra che quella pagina ha impressioni o clic propri su query che la home non copre, si torna indietro con `--restore` e si differenzia invece di consolidare. |
| 15 | Nuovo descrittore «Bartender **a domicilio** · Roma e provincia» al posto di «Bartender privato · Roma e provincia» (occhiello della home, footer, pagine interne, manifest). | **Non applicato**: l'H1 resta com'è; «a domicilio» va in title, description e primo paragrafo. |
| 16 | `noindex` della galleria finché non ci sono 8–10 foto vere con didascalie. | **Applicato**, con un interruttore nel pannello (*Pagine → Galleria → SEO → Escludi dai motori di ricerca*). |
| 17 | Nuovo slug per `/pacchetti` (es. `/it/servizio`, `/en/service`). | **Non applicato**: lo slug resta. |
| 18 | Nuove pagine per tipo di evento (villa/terrazza, addii al nubilato, Natale…). | **Non create**: servono la tua conferma e materiale vero. |
| 19 | Breadcrumb visibili sopra l'H1. | **Non applicati**: solo il markup `BreadcrumbList`. Visibili, prenderebbero il posto dell'occhiello del brand. |
| 20 | Citare nell'articolo sui costi le fasce di prezzo dei marketplace. | **Non applicato**: orienta la percezione del prezzo, serve il tuo ok. |

---

## 2. Mappa del progetto

### 2.1 Come si risolve un URL

1. **`next.config.ts`** — header di sicurezza costanti e cache di `/fonts` e
   `/images`. Oggi nessun `redirects()`.
2. **Middleware** (`src/middleware.ts`, runtime Edge, senza database):
   - asset, `/api`, `/uploads`, `/_next`: passano, con il solo HSTS;
   - ogni altra risposta riceve la CSP con nonce (per questo tutto l'HTML è
     dinamico, `cache-control: private, no-store`);
   - `/admin*` senza cookie di sessione → `/admin/login`;
   - un path senza prefisso di lingua → **307** verso `/it/...` o `/en/...`: la
     lingua dello slug, se è uno slug noto, altrimenti `Accept-Language`,
     altrimenti l'italiano. È il caso di `/` → `/it`.
3. **Layout di lingua** `src/app/[locale]/layout.tsx`: `<html lang="it-IT|en-GB">`,
   metadata di base, header/footer (`SiteShell`), JSON-LD dell'attività e del sito.
4. **Un solo catch-all** `src/app/[locale]/[[...slug]]/page.tsx`, che prova in
   quest'ordine:
   1. rotte del codice (`routeSlugs` in `src/lib/routes.ts`): home, servizio,
      cocktail, galleria, chi sono, collaboriamo, FAQ, preventivo, conferma,
      journal, privacy, cookie;
   2. landing (`landing_pages`, solo `active`), **solo con lo slug della propria
      lingua**;
   3. pagine del page builder (`pages`, pubblicate e `managed`);
   4. articoli: `/{lang}/journal/{slug}` (`posts`, solo `published`).
   Altrimenti `notFound()` → 404.
5. **404**: `src/app/[locale]/not-found.tsx` (e `src/app/not-found.tsx` come
   ultima risorsa). Con Next 15.5 l'HTML del server di una 404 lanciata da una
   pagina è la "shell d'errore" (`<html id="__next_error__">`): vedi N1.

### 2.2 Dove nasce ogni elemento SEO

| Elemento | Dove nasce oggi |
|---|---|
| `<title>` | Home: `settings.seo.defaultTitle` (title *absolute*). Rotte del codice: mappa `titles` in `generateMetadata` del catch-all + template `settings.seo.titleTemplate`. Landing e articoli: `seo_title` nel DB. Pagine del builder: snapshot pubblicato. |
| Meta description | Home: `settings.seo.defaultDescription`. Rotte del codice: per lo più l'introduzione visibile della pagina (impostazioni). Landing/articoli/builder: DB. |
| Canonical, hreflang | `alternates()` in `src/lib/seo.ts`, chiamata da `buildMetadata`; **anche dal layout** con i valori della home. |
| Robots (meta) | `buildMetadata({ noIndex })`: conferma, privacy, cookie, pagine del builder con `noIndex`, anteprime, 404. Nessun `X-Robots-Tag`. |
| Open Graph / Twitter | `buildMetadata`: immagine della pagina se il file esiste, altrimenti `settings.seo.ogImagePath`; larghezza e altezza **sempre** dichiarate 1200×630. |
| JSON-LD | Layout: `LocalBusiness` + `WebSite`. Home e servizio: `Service`. Landing: `Service`, `FAQPage`, `BreadcrumbList`. FAQ: `FAQPage`. Servizio: `FAQPage` sui prezzi. Articoli: `Article`, `BreadcrumbList`. Il componente `JsonLd` aggiunge il nonce. |
| Sitemap | `src/app/sitemap.ts`, dinamica: rotte del codice (tranne conferma e legali), landing attive, pagine del builder non `noIndex`, articoli pubblicati. |
| robots.txt | `src/app/robots.ts`, dinamico; `Disallow: /` se `SITE_URL` contiene `localhost` (voluto). |

### 2.3 Dove vivono i testi SEO e come si cambiano in produzione

| Testo | Dove vive | Come cambia in produzione |
|---|---|---|
| Title e description delle rotte del codice (servizio, cocktail, chi sono, FAQ, preventivo, journal…) | Codice (`generateMetadata`) e, per le descrizioni, impostazioni | Con il deploy; le impostazioni con `content.update`. |
| Title, description e template della home | `settings.seo` (default in `src/content/settings.ts`, copia nel DB se salvata dal pannello) | `content.update.v4` (confronto a tre: si sposta solo ciò che è ancora uguale a un default già pubblicato). |
| Testi della home (apertura, servizio…) | `settings.*` | Come sopra. |
| Landing (H1, sottotitolo, corpo, punti, title, description, tema FAQ) | `landing_pages` (seed in `src/content/editorial.ts`) | `content.update.v4`, campo per campo. |
| Articoli | `posts` | `content.update.v4`. |
| FAQ | `faqs` | `content.update.v4` (insert registrati). |
| Etichette fisse (menu, pulsanti) | `src/lib/dictionary.ts` | Con il deploy. |
| SEO delle pagine del codice dal pannello (*Pagine → … → SEO*) | `pages` | **Oggi ignorata dal sito**: vedi N2. |

---

## 3. Audit

Legenda dello stato: **ok** · **problema** · **proprietario** (da verificare o
fare fuori dal codice). I numeri T/C sono quelli del prompt; N sono problemi
nuovi trovati in questo audit.

### 3.1 Scansione e indicizzazione

| Voce | Stato | Evidenza | Impatto | Correzione |
|---|---|---|---|---|
| robots.txt | ok, con una riga inutile | Online: `Allow: /`, `Disallow: /admin`, `Disallow: /api`, `Host: https://cordiale.susyy.org`, `Sitemap: …/sitemap.xml`. Nessun blocco su `/_next/`, CSS, JS, `/images`, `/uploads`. Con `SITE_URL=http://localhost:3000` risponde `Disallow: /` (voluto). | `Host:` è ignorata da Google (T7). | Togliere `Host:` (A3). |
| Sitemap: contenuto | problema | 36 URL, tutti 200 (verificato uno per uno). Codici `it`/`en`, **senza `x-default`** (T1). `lastmod` = avvio del processo per rotte e landing: online `2026-11-29T01:13:21Z` su 30 URL su 36 (T5). Una pagina del builder con canonical personalizzato resterebbe in sitemap (T11). | Segnali deboli o contraddittori; `lastmod` che cambia a ogni riavvio insegna a Google a ignorarlo. | A1, A4. |
| Codici di stato | ok, con due eccezioni | `http://` → **301** `https://`; `/` → **307** `/it` (lingua negoziata); `/it/` → **308** `/it`; `/it/pacchetti/` → **308**; `/pacchetti` → **307** `/it/pacchetti`; `/it/packages` e `/en/pacchetti` → **404**; `/it?utm_source=…` → **200** con canonical pulito; URL inesistente → **404** con `noindex`. Eccezioni: `/IT` → 307 `/it/IT` → 404 (T9); `/favicon.ico` → 404 (T8). | Minimo. | A11 (favicon), A12 (maiuscole). |
| `Vary` sulla radice | problema (N5) | `curl -I /` → `307`, `location: …/it`, **nessun** `Vary: Accept-Language`, anche se la destinazione dipende da quell'header. | Una cache intermedia potrebbe servire a tutti la lingua del primo visitatore. Basso. | A12. |
| Meta robots / `X-Robots-Tag` | ok | `noindex` su conferma (`noindex, nofollow`), privacy, cookie, anteprime, 404. Nessun `X-Robots-Tag`. | — | Galleria: vedi B6. |
| Canonical | problema | Assoluto, https, autoreferenziale e senza parametri su tutte le pagine indicizzabili. **Ma la 404 eredita il canonical della home** (`/it/pagina-inesistente` → `<link rel="canonical" href="https://cordiale.susyy.org/it">` e gli hreflang della home), perché il layout li dichiara per tutti (T2). | Una 404 che dichiara un canonical è un segnale sporco. | A2. |
| HTML iniziale | ok | Con Googlebot smartphone e con un browser: `title`, description, canonical e hreflang nel `<head>`; JSON-LD e contenuto principale nel `<body>` già dal server; FAQ in `<details>`. | — | Da riverificare dopo le modifiche (§9). |
| 404 nell'HTML del server | da sapere (N1) | Ogni 404 lanciata da una pagina risponde con la "shell d'errore" di Next: `<html id="__next_error__">`, senza `lang` e senza H1; il testo della 404 lo disegna il browser. Riprodotto in un'app Next 15.5 minima e standard: è il comportamento del framework, non del progetto. | Nessuno sulla SEO: lo stato è 404 e c'è `noindex`. | Nessuna correzione; si toglie solo il canonical (A2). |
| Rendering | ok | Playwright, 15 pagine a 360 e 1280 px: nessun errore in console e nessun avviso di idratazione. | — | — |
| Profondità | ok | Dalla home: tutte le pagine della sitemap a 1 clic, gli articoli a 2. Nessuna pagina orfana; nessun link interno verso 3xx o 4xx. | — | Più link contestuali (B1–B3). |

### 3.2 Internazionale

| Voce | Stato | Evidenza | Correzione |
|---|---|---|---|
| Codici hreflang | problema (T1) | HTML: `it-IT`, `en-GB`, `x-default`. Sitemap: `it`, `en`, niente `x-default`. Due implementazioni separate (`alternates()` e `sitemap.ts`). `en-GB` rivolge l'inglese al solo Regno Unito. | A1: una funzione, codici `it`, `en`, `x-default`. |
| Reciprocità | ok | Ogni pagina punta alla gemella e viceversa; la gemella esiste e risponde 200. | Mantenere. |
| Esclusioni | problema (T11) | Una pagina con canonical personalizzato o `noindex` dichiara comunque hreflang verso sé stessa. | A1. |
| `<html lang>` | ok | `it-IT` / `en-GB`. | Resta. |
| `og:locale:alternate` | problema | Assente su tutte le pagine. | A1. |
| Selettore di lingua | ok | Porta alla pagina gemella anche per landing e articoli (coppie di slug passate dal server). | — |

### 3.3 On-page (sito online, Googlebot)

Parole = testo dentro `<main>` (esclusi header e footer, inclusi FAQ e blocco
finale). «Link nel main» esclude i pulsanti verso il preventivo.

| URL | Title (car.) | Descr. (car.) | H1 | Parole | Link nel main |
|---|---|---|---|---|---|
| `/it` | 54 — «Cordiale · Samuele, bartender per feste private a Roma» | 156 | occhiello + «Il cocktail bar, a casa tua.» | 676 | 11 |
| `/it/pacchetti` | 63 — «Come funziona il servizio di barman a domicilio \| Cordiale Roma» | 124 | Come funziona il servizio | 212 | 1 |
| `/it/cocktail` | 56 | 111 | La carta | 305 | 0 |
| `/it/galleria` | **24** — «Galleria \| Cordiale Roma» | **50** | Galleria | 125 | 0 |
| `/it/chi-siamo` | 57 | 149 | Sono Samuele. | 241 | 0 |
| `/it/collaboriamo` | **43** — «Location, planner, catering \| Cordiale Roma» | **173** | Location, planner, catering | **92** | 0 |
| `/it/domande-frequenti` | **33** — «Domande frequenti \| Cordiale Roma» | **37** | Domande frequenti | 229 | 0 |
| `/it/richiedi-preventivo` | 39 | **79** | Raccontami la tua festa | 160 | 0 |
| `/it/journal` | **23** — «Journal \| Cordiale Roma» | 103 | Journal | 183 | 3 |
| `/it/barman-a-domicilio-roma` | 59 | 150 | Barman a domicilio a Roma | 284 | 1 |
| `/it/cocktail-bar-feste-private-roma` | 53 | 153 | Bartender per feste private a Roma | 292 | 1 |
| `/it/cocktail-bar-matrimonio-roma` | 49 | 152 | Bartender per matrimoni a Roma | 276 | 1 |
| `/it/cocktail-bar-18-anni-roma` | 52 | 146 | Bartender per diciottesimi a Roma | 271 | 1 |
| `/it/cocktail-bar-laurea-roma` | 55 | **162** | Bartender per feste di laurea a Roma | 245 | 1 |
| `/it/cocktail-bar-eventi-aziendali-roma` | 56 | 157 | Bartender per eventi aziendali a Roma | 235 | 1 |
| `/it/journal/organizzare-open-bar-in-casa` | **67** | 130 | Open bar in casa: come organizzarlo senza impazzire | 383 | 3 |
| `/it/journal/quanti-cocktail-servono-per-una-festa` | **67** | 138 | Quanti cocktail servono per una festa di 30 persone | 386 | 3 |
| `/it/journal/quanto-costa-cocktail-bar-a-domicilio-roma` | **63** | 135 | Quanto costa un cocktail bar a domicilio a Roma | 339 | 3 |

L'inglese ha gli stessi problemi, con title che usano «cocktail bar» («Wedding
cocktail bar in Rome»), che in inglese indica un locale (C8). Nessun title e
nessuna description duplicati; un solo H1 per pagina; HTML semantico corretto
(`header`, `nav`, `main`, `article` sugli articoli, `footer`).

Problemi:

- **Cannibalizzazione (C1)**: home, `/barman-a-domicilio-roma`,
  `/cocktail-bar-feste-private-roma` e `/pacchetti` inseguono la stessa
  intenzione; la home punta su «feste private», che è la pagina dedicata.
- **Template (T6)**: `%s | Cordiale Roma` ripete «Roma» e spinge 4 title oltre i
  60 caratteri (articoli).
- **Pagine sottili (C2)**: il corpo vero delle landing è di 150–250 parole; FAQ,
  galleria, preventivo, collaboriamo e journal hanno title o description deboli.
- **Link interni (C5)**: gli articoli non rimandano alle pagine di servizio nel
  testo; le landing non rimandano né agli articoli né fra loro.
- **Articolo sui costi (C6)**: nessuna cifra (corretto finché i prezzi non ci
  sono), ma nemmeno cosa oggi non è compreso.
- **Slug `/pacchetti` (C7)**: la pagina non mostra pacchetti.

### 3.4 Dati strutturati

Tutti i blocchi sono JSON valido. Problemi (T3, T4):

| Tipo | Problema | Correzione |
|---|---|---|
| `LocalBusiness` | `@type` con `BarOrPub` (un locale fisico); `url` alla radice, che risponde 307; `knowsAbout` = le parole chiave («barman a domicilio Roma»…); niente `logo`, niente persona; `image` = immagine social. Telefono, email e `sameAs` mancano perché sono ancora segnaposto (la logica che li esclude funziona). | A5 |
| `WebSite` | `url` alla radice (307); `inLanguage` con i codici regionali. | A5 |
| `Service` (home) | `name` = il title della pagina; `serviceType` sempre «Cocktail catering», in inglese anche in italiano; `areaServed` solo «Roma». | A5 |
| `Article` | `author` è un'`Organization` con il nome del marchio; `dateModified` = `datePublished`; `image` = immagine social. | A5 |
| `FAQPage` | Le 4 domande generali sono marcate **7 volte per lingua** (6 landing + pagina FAQ); `/pacchetti` marca il tema `pricing`, che la pagina FAQ marca a sua volta. I rich result FAQ oggi sono riservati a siti governativi e sanitari: il markup non porta stelline né riquadri. | A6 |
| `BreadcrumbList` | Solo su landing e articoli. | A5 |
| `AboutPage`, `Person` | Assenti. | A5 |

### 3.5 Immagini

| Voce | Stato | Evidenza |
|---|---|---|
| `alt` | ok | Tutte le immagini hanno `alt`; l'apertura della home ha `alt=""` perché è uno sfondo decorativo. |
| Formati | ok | `next/image` con AVIF e WebP, `sizes` coerenti. |
| Priorità | ok | `priority` + `fetchpriority=high` solo sull'immagine dell'apertura (home) e sulle immagini di testata (pagine interne, articoli, chi sono); tutte le altre `loading=lazy`. |
| Segnaposto | ok | Landing e articoli: i file indicati non esistono e il codice non li mostra (nessun segnaposto in testata). Foto stock segnate come temporanee nel pannello (C3). |
| Immagine social | problema (N3, N4) | Online `og:image` = `/images/stock/hero-bancone.webp` (2400×1350, WebP), dichiarata **1200×630**. È un residuo del seed delle foto stock del commit `010feaa`, rimosso dal codice in `a868a8c` ma mai riportato indietro nel DB. Il file giusto, `og-default.jpg`, è 1200×630 JPEG. | 

### 3.6 Prestazioni (valori di partenza)

**Lighthouse 12.8.2, mobile (throttling simulato), sito online:**

| Pagina | Performance | SEO | Accessibilità | Best practices | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Home | 92 | 100 | 100 | 82 | 3,0 s | 150 ms | 0 |
| Landing matrimoni | 97 | 100 | 100 | 82 | 1,9 s | 180 ms | 0 |
| Articolo costi | 95 | 100 | 100 | 82 | 2,2 s | 230 ms | 0 |
| Preventivo | 96 | 100 | 100 | 82 | 2,1 s | 190 ms | 0 |

*Best practices 82*: l'unico avviso è una API deprecata nello script
`/cdn-cgi/challenge-platform/scripts/jsd/main.js`, che **Cloudflare inietta in
ogni pagina** (JavaScript detections / Bot Fight Mode). Non dipende dal codice.

**Playwright in locale** (Pixel 7, CPU ×4, mediana di 3 misure; servono solo
come base per il confronto prima/dopo, perché in locale non c'è rete):

| Pagina | LCP | CLS | TBT | JS (compresso) |
|---|---|---|---|---|
| Home | 244 ms (immagine di apertura) | 0 | 102 ms | 131 KB |
| Landing matrimoni | 164 ms (H1) | 0 | 44 ms | 131 KB |
| Articolo costi | 192 ms (paragrafo) | 0 | 49 ms | 131 KB |
| Preventivo | 188 ms (H1) | 0 | 84 ms | 131 KB |

PageSpeed Insights non era usabile (quota dell'API esaurita).

### 3.7 Locale e fiducia

| Voce | Stato | Evidenza |
|---|---|---|
| NAP | proprietario (C4) | Telefono, WhatsApp, email, Instagram e TikTok sono segnaposto (`PHONE_NUMBER_HERE`…): nell'HTML nessun `tel:`, `wa.me` o `mailto:`; il JSON-LD non ha contatti. Il codice li mostra da solo in header, footer, barra mobile, pagina preventivo, conferma e collaboriamo appena vengono inseriti; `tel:` e `wa.me` hanno già `data-track`. |
| Area servita | parziale | «Roma e provincia» nel footer e nei testi; nessun elenco di comuni confermati. |
| Chi sono | ok | Pagina con i fatti di `docs/13`; manca il markup `Person`. |
| Privacy e cookie | proprietario | Bozze con segnaposto `[[…]]` dichiarati in pagina; `noindex`. |

### 3.8 Cloudflare (solo osservazioni dall'esterno)

- Le risposte passano da Cloudflare (`server: cloudflare`, `cf-cache-status:
  DYNAMIC`): l'HTML non è in cache, come deve.
- Cloudflare **inietta lo script delle JavaScript detections** in ogni pagina:
  Bot Fight Mode o le detections sono attive. Non blocca Googlebot se i bot
  verificati sono esclusi, ma va controllato (§11.5).
- `https://susyy.org` → **522** dopo 20 s (T10): Cloudflare non raggiunge
  l'origine del dominio principale.
- La lista completa dei controlli è nel §11.5.

### 3.9 Problemi nuovi trovati in questo audit

| # | Problema | Evidenza | Correzione |
|---|---|---|---|
| N1 | 404 servite come "shell d'errore" di Next. | §3.1. | Nessuna (framework). |
| N2 | **La scheda SEO delle pagine del codice non fa niente.** In *Pagine* si possono scrivere titolo e descrizione per Google, titolo e immagine social, canonical e `noindex` di home, servizio, FAQ… ma il sito non li legge: `generateMetadata` usa solo il codice. In più «Pubblica» rifiuta una pagina senza sezioni, quindi quei valori non arrivano mai nemmeno allo snapshot. `docs/12` promette il contrario. | `src/app/[locale]/[[...slug]]/page.tsx`, `src/app/admin/cms-actions.ts:305`. | A9: le pagine del codice leggono quei campi, che valgono subito al salvataggio. |
| N3 | Immagine social stock rimasta nel DB. | §3.5. | A10, con `content.update.v4`. |
| N4 | `og:image:width/height` dichiarati 1200×630 per qualsiasi immagine. | `src/lib/seo.ts`. | A10: dimensioni lette dal file, o omesse. |
| N5 | Nessun `Vary: Accept-Language` sul redirect della radice. | §3.1. | A12. |
| N6 | *Affida questa pagina al Page Builder* non cambia niente sul sito: il resolver serve sempre la rotta del codice prima di guardare il builder. | Ordine in `resolve()`. | **Non toccato**: è fuori dalla SEO e cambierebbe pagine pubblicate; segnalato al proprietario (§13). |

---

## 4. Piano con priorità

Impatto e rischio: alto/medio/basso. Sforzo: S (ore), M (mezza giornata), L
(giornata o più). «Proprietario» = servono dati o azioni sue.

| ID | Intervento | Impatto | Rischio | Sforzo | Dipendenze | Priorità |
|---|---|---|---|---|---|---|
| A1 | Hreflang da una sola funzione, codici `it`/`en`/`x-default` in HTML e sitemap; esclusioni per canonical personalizzato e `noindex`; `og:locale:alternate`. | medio | basso | S | — | P0 |
| A2 | Layout senza alternates: 404, errori e anteprime senza canonical né hreflang. | medio | basso | S | — | P0 |
| A3 | robots.txt senza `Host:`. | basso | nullo | S | — | P0 |
| A4 | Sitemap: solo URL canonici e indicizzabili, `x-default`, `lastmod` vero (`updated_at` su landing e articoli con migrazione additiva; data delle impostazioni per le rotte del codice). | medio | basso | M | — | P0 |
| A5 | Grafo JSON-LD con `@id` stabili: `WebSite`, `LocalBusiness` (senza `BarOrPub`), `Person`, `Service`, `AboutPage`, `BlogPosting`, `BreadcrumbList` su tutte le pagine interne; `knowsAbout` con argomenti veri. | medio | basso | M | contatti (proprietario) per `telephone`/`sameAs` | P0 |
| A6 | FAQ: un solo markup per domanda; domande proprie per ogni pagina evento; pagina FAQ con il markup delle generali e dei prezzi; home e `/pacchetti` senza markup duplicato. | medio | basso | M | — | P0 |
| A7 | Consolidamento di `/barman-a-domicilio-roma` e `/private-bartender-rome` nella home: redirect 308, landing disattivata in `content.update.v4`, link aggiornati. | alto | medio | M | dati Search Console (default applicato) | P0 |
| A8 | Title, description e template di ogni pagina indicizzabile, IT ed EN: «barman» nel title, «bartender» nell'H1, «bartender» al posto di «cocktail bar» in inglese; template `%s \| Cordiale`. | alto | basso | M | — | P0 |
| A9 | La scheda SEO delle pagine del codice funziona (N2). | medio | basso | S | — | P0 |
| A10 | Immagine social: `og-default.jpg` al posto della foto stock rimasta (v4); dimensioni dichiarate solo se vere. | basso | nullo | S | — | P0 |
| A11 | `favicon.ico` alla radice. | basso | nullo | S | — | P2 |
| A12 | Prefisso di lingua maiuscolo → 308 minuscolo; `Vary: Accept-Language` sul redirect della radice. | basso | basso | S | — | P2 |
| B1 | Pagine evento più complete e diverse fra loro, con FAQ proprie, link agli articoli, alla carta e alle FAQ, blocco «Altre occasioni». | alto | basso | L | dettagli logistici (proprietario) per completarle | P1 |
| B2 | Articoli: 2–4 link nel testo verso le pagine di servizio, autore Samuele, data di aggiornamento; quantità con i conti per 20, 30 e 50 persone; costi con cosa oggi non è compreso. | medio | basso | M | prezzi (proprietario) per le cifre | P1 |
| B3 | Pagina del servizio: cosa non è incluso, detto chiaro; «Dove lavoro»; link alle pagine evento e all'articolo sui costi. | medio | basso | M | zone (proprietario) | P1 |
| B4 | Indice del journal: introduzione vera e title proprio. | basso | nullo | S | — | P1 |
| B5 | Preventivo: due righe su cosa succede dopo l'invio, senza tempi promessi. | basso | nullo | S | — | P1 |
| B6 | Galleria `noindex` e fuori dalla sitemap, con interruttore nel pannello. | basso | nullo | S | approvazione (default applicato) | P1 |
| B7 | Carta orientata a «cocktail per feste»; chi sono con `Person`; collaboriamo con title e testo per location e planner. | medio | basso | S | carta confermata (proprietario) | P1 |
| C1 | `scripts/seo-check.ts` e `npm run seo:check`, documentati nel README. | medio | nullo | M | — | P2 |
| D1 | Contatti veri nel pannello (NAP). | alto | nullo | S | **proprietario** | P3 |
| D2 | Google Business Profile, Bing Places, Apple Business Connect. | alto | basso | M | **proprietario** | P3 |
| D3 | Foto vere nelle pagine evento, negli articoli e in galleria. | alto | nullo | M | **proprietario** | P3 |
| D4 | Prezzi → articolo sui costi, `priceRange`, `offers`. | medio | basso | S | **proprietario** | P3 |
| D5 | Recensioni dopo ogni evento. | alto | nullo | continuo | **proprietario** | P3 |
| D6 | Controlli Cloudflare (§11.5). | medio | basso | S | **proprietario** | P3 |
| D7 | Dominio dedicato (§11.6). | medio | medio | M | **decisione del proprietario** | P3 |
| D8 | Citazioni e collaborazioni vere (§11.4). | medio | nullo | continuo | **proprietario** | P3 |
| D9 | Piano editoriale a 12 mesi (§12). | medio | nullo | continuo | informazioni da Samuele | P3 |
| D10 | Nuove pagine evento (villa/terrazza, addii al nubilato…) e calcolatore delle quantità. | medio | basso | M | **conferma del proprietario** | P3 |

**Si fa subito**: A1–A12, B1–B7, C1, la documentazione di D1–D10.
**Serve il proprietario**: i dati del §1, D1–D10.

Ordine di lavoro e commit: un commit per area — documento di audit; hreflang,
canonical e sitemap (A1–A4, A11–A12); dati strutturati e FAQ (A5–A6);
architettura, metadata e `content.update.v4` (A7–A10, B1–B7); strumento di
verifica (C1); report e documentazione.

<!-- Il report finale continua dal §5 in poi. -->
