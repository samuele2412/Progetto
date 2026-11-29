# 15 — SEO: audit, piano e report

Lavoro fatto sul branch `ccr-0e2fc5c7-h9xvex` a partire dal prompt
[`14-prompt-seo.md`](14-prompt-seo.md), il 29 novembre 2026.

- **Stato del documento**: completo. Audit e piano (§1–§4) sono stati scritti
  **prima** di toccare il codice (commit `b506a21`) e lasciati com'erano; il
  report finale va dal §5 al §15, la sintesi è qui sotto.
- **Fonti**: lettura del codice; sito locale avviato con PostgreSQL e dati di
  seed; sito online letto **solo con richieste GET**, con lo user agent di
  Googlebot smartphone e con quello di un browser.
- **Nessuna promessa di posizionamento.** Questo documento descrive cosa rende il
  sito più facile da capire e da indicizzare per Google, non dove comparirà.

## 0. Sintesi

1. **Segnali tecnici coerenti**: hreflang `it`/`en`/`x-default` identici nella pagina e nella sitemap; canonical puliti, e nessuno sulle 404; sitemap con i soli URL indicizzabili e `lastmod` veri; robots.txt senza righe inutili; favicon; `/IT` e `Vary` sistemati.
2. **Dati strutturati** riscritti come un grafo (sito, attività, Samuele; servizio, articoli, breadcrumb): niente `BarOrPub`, niente segnaposto, e ogni domanda è marcata una volta sola in tutto il sito.
3. **Architettura**: la pagina «barman a domicilio» è confluita nella home (redirect 308 a un salto). Ogni pagina ha un title suo: «barman» nel title, «bartender» nell'H1, template `| Cordiale`. La scheda SEO del pannello per le pagine del codice, che prima il sito ignorava, ora funziona.
4. **Contenuti**: le cinque pagine evento sono più complete, diverse fra loro e hanno domande proprie. La pagina del servizio dice cosa oggi non è incluso e dove lavori. Gli articoli hanno link nel testo e conti dichiarati. Tutto con i soli fatti di `docs/13`.
5. **In produzione** i testi arrivano con `content.update.v4`: confronto a tre, nessuna cancellazione, ripristinabile. È stato provato su una copia del database di produzione con modifiche fatte "dal proprietario".
6. **Due difetti preesistenti corretti** strada facendo: la provenienza delle richieste, che perdeva gli UTM se il visitatore non arrivava direttamente sul modulo, e l'immagine social stock rimasta nel database.
7. **Verificato**: typecheck, lint e build passano. Il nuovo `npm run seo:check` passa dai 239 problemi di partenza a zero. Modulo, pannello e interfaccia funzionano; design e prestazioni sono invariati (§9).
8. **Da sapere subito**: per le regole attuali di Google un'attività legata all'alcol non può avere una scheda come attività a domicilio senza una sede aperta al pubblico. La scheda Google Business Profile va chiarita con Google prima di crearla ([`08`](08-google-business-profile.md), §8.1).
9. **Resta al proprietario**: contatti veri, Search Console, deploy, foto vere, prezzi, zone, prime recensioni, controlli Cloudflare, decisione sul dominio (§11).
10. **Nessuna garanzia di posizionamento**. Per un dominio giovane, sulle ricerche competitive, i tempi si misurano in mesi (§15).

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
| 4 | **Google Business Profile**: esiste? Account, categoria, stato della verifica. E soprattutto: Google la ammette per un'attività che serve alcol senza una sede aperta al pubblico? Le regole attuali dicono di no (verificato durante il lavoro: `docs/08`, §8.1). | Se e come aprire la scheda (§11.3). |
| 5 | **Search Console**: esportazione di *Prestazioni* (query e pagine) e del report *Pagine*, *Statistiche di scansione*, esito del *Controllo URL* delle pagine principali. | Confermare o rivedere il consolidamento della landing «barman a domicilio» (§4, A7) e misurare i KPI. |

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

---

# Report finale

## 5. Modifiche, per area e per commit

Tutti i commit sono sul branch `ccr-0e2fc5c7-h9xvex`, in avanti rispetto al
branch di produzione `claude/private-cocktail-bar-roma-3my869` (fast-forward
possibile: storia lineare, nessuna riscrittura).

| Commit | Area | Cosa | Perché |
|---|---|---|---|
| `b506a21` | Audit | Questo documento, §1–§4, prima di toccare il codice | Sequenza richiesta |
| `91b8491` | Tecnica (A1–A4, A10–A12) | Una funzione per gli hreflang `it`/`en`/`x-default` in pagina e sitemap; layout senza alternates; sitemap con soli URL indicizzabili e `lastmod` vero (migrazione additiva `updated_at` su `landing_pages` e `posts`); `og:image` con dimensioni lette dal file; robots.txt senza `Host:`; `/IT` → 308; `Vary: Accept-Language`; `favicon.ico` | T1, T2, T5, T7, T8, T9, T11, N4, N5 |
| `7ff467e` | Dati strutturati e FAQ (A5–A6) | Grafo `WebSite`/`LocalBusiness`/`Person` con `@id` stabili; `Service`, `AboutPage`, `BlogPosting`, `BreadcrumbList`; `knowsAbout` con argomenti; FAQ marcate una volta sola; campo «Argomenti che conosci» e nuovo campo «nome» nel pannello | T3, T4 |
| `64dd04a` | Architettura (A7–A9) | Landing «barman a domicilio» consolidata nella home con redirect 308 (`src/lib/consolidated.ts`, `next.config.ts`); title e description propri per le rotte del codice; la scheda SEO delle pagine del codice letta dal sito; galleria `noindex` sulle installazioni nuove | C1, C2, C8, N2, B6 |
| `65f64b6` | Contenuti (B1–B5, B7) | Pagine evento, 16 domande per festa, pagina del servizio, articoli, home, carta, preventivo, collaboriamo, journal | C2, C5, C6, C7 (in parte) |
| `0e66b23` | `content.update.v4` | Il passaggio che porta tutto questo nel database di produzione, con i valori di partenza in `scripts/content/seo-v4-baseline.json` | Regola del §1 del prompt |
| `66dc2b1` | Verifica (C1) | `scripts/seo-check.ts`, `npm run seo:check`, anche nel container; README | §8.10 del prompt |
| `39ad684` | Correzione | `--force` riaccende le domande per festa spente da un `--restore` | Trovato nella simulazione §9.4 |
| `4cbafb6` | Correzione | La provenienza delle richieste parte dalla prima pagina della visita | Trovato nei test del modulo §9.5 |
| (ultimo) | Documentazione | Questo report, `05-seo.md`, `08-google-business-profile.md`, allineamenti in `12` e `13` | §12 del prompt |

File principali toccati: `src/lib/seo.ts`, `src/app/sitemap.ts`,
`src/app/robots.ts`, `src/app/[locale]/layout.tsx`,
`src/app/[locale]/[[...slug]]/page.tsx`, `src/middleware.ts`,
`next.config.ts`, `src/lib/consolidated.ts`, `src/lib/queries.ts`,
`src/lib/cms.ts`, `src/lib/media-files.ts`, `src/db/schema.ts` + `drizzle/0004`,
le pagine in `src/components/pages/`, `src/components/site/SiteShell.tsx`, il
pannello (`cms-actions.ts`, `PageWorkspace.tsx`, `settings-groups.ts`),
`src/content/*.ts`, `scripts/content-update.ts`, `scripts/seo-check.ts`,
`scripts/seed.ts`. Nessuna libreria, font o script nuovo nel sito; nessuna
modifica a CSP, HSTS, autenticazione, cookie, rate limit, Turnstile, upload.

---

## 6. Mappa keyword → URL definitiva

Strategia, varianti e parole da non inseguire sono in
[`05-seo.md`](05-seo.md), §5.2. Qui i title definitivi (con il template
`| Cordiale`, misurati in caratteri).

| URL IT | Keyword principale | Title IT | URL EN | Title EN |
|---|---|---|---|---|
| `/it` | barman a domicilio Roma | Barman e cocktail bar a domicilio a Roma \| Cordiale (51) | `/en` | Private bartender & mobile cocktail bar in Rome \| Cordiale (58) |
| `/it/pacchetti` | servizio barman a domicilio | Come funziona il servizio di barman a domicilio \| Cordiale (58) | `/en/packages` | How my private bartender service works \| Cordiale (49) |
| `/it/cocktail-bar-feste-private-roma` | barman per feste private Roma | Barman per feste private e compleanni a Roma \| Cordiale (55) | `/en/private-party-cocktail-bar-rome` | Bartender for private parties in Rome \| Cordiale (48) |
| `/it/cocktail-bar-matrimonio-roma` | barman per matrimonio Roma | Barman per matrimoni a Roma \| Cordiale (38) | `/en/wedding-cocktail-bar-rome` | Wedding bartender in Rome \| Cordiale (36) |
| `/it/cocktail-bar-18-anni-roma` | barman per festa di 18 anni Roma | Barman per feste di 18 anni a Roma \| Cordiale (45) | `/en/18th-birthday-cocktail-bar-rome` | Bartender for 18th birthday parties in Rome \| Cordiale (54) |
| `/it/cocktail-bar-laurea-roma` | barman per festa di laurea Roma | Barman per feste di laurea a Roma \| Cordiale (44) | `/en/graduation-party-cocktail-bar-rome` | Bartender for graduation parties in Rome \| Cordiale (51) |
| `/it/cocktail-bar-eventi-aziendali-roma` | barman per eventi aziendali Roma | Barman per eventi aziendali a Roma \| Cordiale (45) | `/en/corporate-cocktail-bar-rome` | Bartender for corporate events in Rome \| Cordiale (49) |
| `/it/cocktail` | cocktail per feste | Cocktail per feste: classici e analcolici \| Cordiale (52) | `/en/cocktails` | Party cocktails: classics and alcohol-free \| Cordiale (53) |
| `/it/chi-siamo` | Samuele, bartender | Sono Samuele, bartender a domicilio a Roma \| Cordiale (53) | `/en/about` | I’m Samuele, a private bartender in Rome \| Cordiale (51) |
| `/it/domande-frequenti` | domande sul barman a domicilio | Barman a domicilio: le domande frequenti \| Cordiale (51) | `/en/faq` | Private bartender: frequently asked questions \| Cordiale (56) |
| `/it/richiedi-preventivo` | preventivo barman a domicilio | Preventivo gratuito per un barman a domicilio \| Cordiale (56) | `/en/request-a-quote` | Free quote for a private bartender in Rome \| Cordiale (53) |
| `/it/collaboriamo` | barman per location ed eventi Roma | Barman per location, planner e catering a Roma \| Cordiale (57) | `/en/partners` | Bartender for venues and planners in Rome \| Cordiale (52) |
| `/it/journal` | — | Journal: consigli per il bar della tua festa \| Cordiale (55) | `/en/journal` | Journal: practical notes for a party bar \| Cordiale (51) |
| `/it/journal/quanto-costa-…` | quanto costa un barman a domicilio | Quanto costa un barman a domicilio a Roma \| Cordiale (52) | `/en/journal/what-a-private-…` | What a private bartender costs in Rome \| Cordiale (49) |
| `/it/journal/quanti-cocktail-…` | quanti cocktail / quanto ghiaccio | Quanti cocktail e quanto ghiaccio per una festa \| Cordiale (58) | `/en/journal/how-many-…` | How many cocktails and how much ice for a party \| Cordiale (58) |
| `/it/journal/organizzare-open-bar-in-casa` | open bar a domicilio | Open bar a domicilio: come organizzarlo in casa \| Cordiale (58) | `/en/journal/how-to-run-…` | How to run an open bar at home \| Cordiale (41) |

Description: tutte tra 136 e 155 caratteri, uniche, con un invito
all'azione. Il descrittore «Bartender privato · Roma e provincia» (occhiello
dell'H1) **non** è cambiato: la proposta «Bartender a domicilio» aspetta il tuo
ok (§1, domanda 15).

---

## 7. Contenuti

### Parole e link, prima e dopo

Parole = testo dentro `<main>`, comprese le domande e il blocco finale di
contatto. «Link» = link interni nel contenuto, esclusi i pulsanti del
preventivo. «FAQ marcate» = domande con markup `FAQPage` sulla pagina. Prima:
sito online; dopo: sito locale aggiornato.

| Pagina (IT) | Parole prima | Parole dopo | Link prima | Link dopo | FAQ marcate prima | dopo |
|---|---|---|---|---|---|---|
| `/it` | 676 | 682 | 11 | 10 | 0 | 0 |
| `/it/pacchetti` | 212 | 311 | 1 | 7 | 0 | 0 |
| `/it/domande-frequenti` | 229 | 771 | 0 | 5 | 8 | 8 |
| `/it/cocktail-bar-feste-private-roma` | 292 | 452 | 1 | 8 | 4 (duplicate) | 3 (proprie) |
| `/it/cocktail-bar-matrimonio-roma` | 276 | 472 | 1 | 5 | 4 (duplicate) | 4 (proprie) |
| `/it/cocktail-bar-18-anni-roma` | 271 | 368 | 1 | 5 | 4 (duplicate) | 3 (proprie) |
| `/it/cocktail-bar-laurea-roma` | 245 | 377 | 1 | 6 | 4 (duplicate) | 3 (proprie) |
| `/it/cocktail-bar-eventi-aziendali-roma` | 235 | 305 | 1 | 4 | 4 (duplicate) | 3 (proprie) |
| `/it/journal/quanto-costa-…` | 339 | 466 | 3 | 4 | 0 | 0 |
| `/it/journal/quanti-cocktail-…` | 386 | 528 | 3 | 5 | 0 | 0 |
| `/it/journal/organizzare-open-bar-in-casa` | 383 | 460 | 3 | 6 | 0 | 0 |
| `/it/collaboriamo` | 92 | 110 | 0 | 0 | 0 | 0 |
| `/it/richiedi-preventivo` | 160 | 183 | 0 | 0 | 0 | 0 |
| `/it/journal` | 183 | 218 | 3 | 3 | 0 | 0 |

L'inglese ha numeri simili (per esempio `/en/wedding-cocktail-bar-rome` da 319
a 514 parole, `/en/faq` da 286 a 880).

### Cosa è cambiato, pagina per pagina

- **Home**: title, description e primo paragrafo su «a domicilio»; struttura in
  cinque capitoli e design invariati.
- **Servizio (`/pacchetti`)**: nuove sezioni «Cosa oggi non è incluso»
  (bancone, vetro, fattura, secondo bartender, detti senza imbarazzo) e «Dove
  lavoro» con il link a ogni festa; link all'articolo sui costi sotto «Quanto
  costa».
- **Feste private**: compleanni (si parte da cosa beve il festeggiato), casa,
  terrazza e giardino (dove mettere il tavolo, il ghiaccio d'estate).
- **Matrimoni**: cosa porto e cosa no (niente bancone mobile, bicchieri
  monouso, il vetro va chiesto a location o catering), la carta degli sposi,
  quando scrivere (i periodi a terra si sanno mesi prima).
- **Diciottesimi**: gli analcolici, preparati con la stessa cura; cosa serve
  sapere prima (quanti hanno già 18 anni); la regola sui minorenni resta.
- **Lauree**: brindisi e serata con quantità diverse, quando scrivere rispetto
  alle sessioni, data non ancora sicura.
- **Eventi aziendali**: la fattura detta chiaramente (oggi no). Pagina tenuta
  snella, come chiedeva il prompt finché la fattura non c'è.
- **Domande per festa**: 16 nuove (feste private 3, matrimoni 4, diciottesimi
  3, lauree 3, aziendali 3), marcate sulla pagina della festa e mostrate anche
  nella pagina FAQ, senza markup, con il link alla festa.
- **Articoli**: costi (cosa oggi non è compreso, perché non c'è un prezzo
  fisso, nessuna cifra), quantità (ipotesi dichiarate e conti per 20, 30 e 50
  persone), open bar (link a carta, conti, servizio, feste private).
- **Carta, preventivo, collaboriamo, journal**: introduzioni più chiare (il
  preventivo spiega cosa succede dopo l'invio senza promettere tempi;
  collaboriamo nomina location, planner e catering e la nota sulla fattura).

### Link interni aggiunti

- Pagine evento → 2–4 link nel testo (articoli, carta, FAQ, servizio) + la riga
  «Altre occasioni» con 2–3 feste affini.
- Servizio → le cinque feste e l'articolo sui costi.
- Articoli → 3–4 link nel testo verso servizio, feste e modulo, con parole
  diverse ogni volta.
- Pagina FAQ → ogni festa, sotto le sue domande.

### Cosa servirebbe per arrivare alle lunghezze indicative

Le pagine evento hanno 300–500 parole di testo (sotto le 600–900 indicative):
non ho riempito con testo generico. Con queste informazioni si possono
completare con contenuto vero: ospiti massimi da solo, durata tipica, cosa
serve sul posto (corrente, acqua), fine serata, anticipo consigliato, la carta
vera e gli analcolici, i periodi a Roma, foto vere (§1, domande 7–11).

---

## 8. Dati strutturati

| Pagina | Tipi |
|---|---|
| Tutte (dal layout, un solo `@graph`) | `WebSite` `#website`, `LocalBusiness` `#business`, `Person` `#samuele` |
| Home | + `Service` |
| Servizio | + `Service`, `BreadcrumbList` |
| Pagine evento | + `Service`, `FAQPage` (domande della festa), `BreadcrumbList` |
| Pagina FAQ | + `FAQPage` (domande generali e sui prezzi), `BreadcrumbList` |
| Chi sono | + `AboutPage` (`mainEntity` → `#samuele`), `BreadcrumbList` |
| Articoli | + `BlogPosting`, `BreadcrumbList` |
| Carta, collaboriamo, preventivo, journal, pagine del builder | + `BreadcrumbList` |

Senza `address` l'attività **non è idonea ai rich result di LocalBusiness**:
va bene così, il markup serve a far capire a Google chi è e dove lavora.
Telefono, email, `sameAs` e immagini compaiono da soli quando nel pannello ci
sono valori veri (le foto: solo upload non segnati come temporanei). Nessun
`AggregateRating` o `Review`. Gli ID Wikidata di Roma (Q220) e della Città
metropolitana (Q18288160) sono stati verificati su Wikidata.

**Home** (`/it`, con l'URL di produzione):

```json
[
  {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": "https://cordiale.susyy.org/it#service",
    "name": "Bartender a domicilio a Roma e provincia",
    "description": "Barman a domicilio a Roma e provincia: sono Samuele, bartender da quando avevo 16 anni. Porto attrezzi, ghiaccio e bottiglie. Preventivo gratuito.",
    "url": "https://cordiale.susyy.org/it",
    "serviceType": "Servizio di bartender a domicilio",
    "provider": { "@id": "https://cordiale.susyy.org/#business" },
    "areaServed": [
      { "@type": "City", "name": "Roma", "sameAs": "https://www.wikidata.org/wiki/Q220" },
      { "@type": "AdministrativeArea", "name": "Città metropolitana di Roma Capitale", "sameAs": "https://www.wikidata.org/wiki/Q18288160" }
    ]
  },
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://cordiale.susyy.org/#website",
        "name": "Cordiale",
        "url": "https://cordiale.susyy.org/it",
        "inLanguage": ["it", "en"],
        "publisher": { "@id": "https://cordiale.susyy.org/#business" }
      },
      {
        "@type": "LocalBusiness",
        "@id": "https://cordiale.susyy.org/#business",
        "name": "Cordiale",
        "url": "https://cordiale.susyy.org/it",
        "description": "Barman a domicilio a Roma e provincia: sono Samuele, bartender da quando avevo 16 anni. Porto attrezzi, ghiaccio e bottiglie. Preventivo gratuito.",
        "logo": { "@type": "ImageObject", "url": "https://cordiale.susyy.org/apple-icon.png", "width": 180, "height": 180 },
        "areaServed": [
          { "@type": "City", "name": "Roma", "sameAs": "https://www.wikidata.org/wiki/Q220" },
          { "@type": "AdministrativeArea", "name": "Città metropolitana di Roma Capitale", "sameAs": "https://www.wikidata.org/wiki/Q18288160" }
        ],
        "currenciesAccepted": "EUR",
        "founder": { "@id": "https://cordiale.susyy.org/#samuele" },
        "knowsAbout": ["cocktail classici", "cocktail sour", "drink analcolici", "mixology", "servizio bar per feste ed eventi"]
      },
      {
        "@type": "Person",
        "@id": "https://cordiale.susyy.org/#samuele",
        "name": "Samuele",
        "jobTitle": "Bartender",
        "worksFor": { "@id": "https://cordiale.susyy.org/#business" },
        "url": "https://cordiale.susyy.org/it/chi-siamo"
      }
    ]
  }
]
```

**Pagina evento** (`/it/cocktail-bar-matrimonio-roma`, oltre al grafo del
sito):

```json
[
  {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": "https://cordiale.susyy.org/it/cocktail-bar-matrimonio-roma#service",
    "name": "Bartender per matrimoni a Roma",
    "description": "Barman per il tuo matrimonio a Roma e provincia: aperitivo e dopocena, d’accordo con catering, location e wedding planner. Preventivo gratuito.",
    "url": "https://cordiale.susyy.org/it/cocktail-bar-matrimonio-roma",
    "serviceType": "Servizio di bartender a domicilio",
    "provider": { "@id": "https://cordiale.susyy.org/#business" },
    "areaServed": [
      { "@type": "City", "name": "Roma", "sameAs": "https://www.wikidata.org/wiki/Q220" },
      { "@type": "AdministrativeArea", "name": "Città metropolitana di Roma Capitale", "sameAs": "https://www.wikidata.org/wiki/Q18288160" }
    ]
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": "https://cordiale.susyy.org/it/cocktail-bar-matrimonio-roma#faq",
    "url": "https://cordiale.susyy.org/it/cocktail-bar-matrimonio-roma",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "In quale momento del matrimonio lavori?",
        "acceptedAnswer": { "@type": "Answer", "text": "All’aperitivo, quando arrivano gli ospiti, o dopo la cena, quando si comincia a ballare. Possiamo scegliere uno dei due, o tutti e due." }
      },
      {
        "@type": "Question",
        "name": "Ti accordi tu con catering, location e wedding planner?",
        "acceptedAnswer": { "@type": "Answer", "text": "Sì. Prima del matrimonio mi accordo con loro su orari e spazi, così il giorno stesso nessuno deve pensare al bar." }
      }
    ]
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": "https://cordiale.susyy.org/it/cocktail-bar-matrimonio-roma#breadcrumb",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Cordiale", "item": "https://cordiale.susyy.org/it" },
      { "@type": "ListItem", "position": 2, "name": "Bartender per matrimoni a Roma", "item": "https://cordiale.susyy.org/it/cocktail-bar-matrimonio-roma" }
    ]
  }
]
```

(Il `FAQPage` reale contiene le quattro domande della pagina; qui due.)

**Articolo** (`/it/journal/quanto-costa-cocktail-bar-a-domicilio-roma`, oltre
al grafo del sito; le date sono quelle del database locale):

```json
[
  {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": "https://cordiale.susyy.org/it/journal/quanto-costa-cocktail-bar-a-domicilio-roma#article",
    "headline": "Quanto costa un bartender a domicilio a Roma",
    "description": "Cosa c’è dentro un preventivo, cosa sposta davvero il prezzo, cosa oggi non è compreso e le domande da fare prima di scegliere.",
    "image": "https://cordiale.susyy.org/images/og/og-default.jpg",
    "datePublished": "2026-11-29T13:24:00.000Z",
    "dateModified": "2026-11-29T14:25:20.919Z",
    "inLanguage": "it",
    "author": {
      "@type": "Person",
      "@id": "https://cordiale.susyy.org/#samuele",
      "name": "Samuele",
      "url": "https://cordiale.susyy.org/it/chi-siamo"
    },
    "publisher": { "@id": "https://cordiale.susyy.org/#business" },
    "isPartOf": { "@id": "https://cordiale.susyy.org/#website" },
    "mainEntityOfPage": "https://cordiale.susyy.org/it/journal/quanto-costa-cocktail-bar-a-domicilio-roma"
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": "https://cordiale.susyy.org/it/journal/quanto-costa-cocktail-bar-a-domicilio-roma#breadcrumb",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Cordiale", "item": "https://cordiale.susyy.org/it" },
      { "@type": "ListItem", "position": 2, "name": "Journal", "item": "https://cordiale.susyy.org/it/journal" },
      { "@type": "ListItem", "position": 3, "name": "Quanto costa un bartender a domicilio a Roma", "item": "https://cordiale.susyy.org/it/journal/quanto-costa-cocktail-bar-a-domicilio-roma" }
    ]
  }
]
```

Dopo il deploy vanno passati dal Rich Results Test e dallo Schema Markup
Validator (§11.2): servono URL pubblici, e qui non è stato possibile.

---

## 9. Test eseguiti

Ambiente: questo container, Node 22, **PostgreSQL 16 installato in locale**
(Docker non era disponibile; in produzione c'è il 17: le migrazioni sono SQL
standard e additive). Sito avviato con `next build` + `next start`. Il sito
online è stato letto solo con richieste GET.

### 9.1 Qualità del codice

`npm run typecheck`, `npm run lint` e `npm run build`: **passano** sull'ultimo
commit (exit 0). `npm run build:scripts` compila anche `seo-check.cjs`.

### 9.2 `seo:check`

| Contro | Esito |
|---|---|
| Sito locale aggiornato (`SITE_URL` locale) | ✓ 32 pagine, 50 link interni, nessun problema (nota attesa: robots.txt blocca tutto in locale) |
| Sito locale con `SITE_URL=https://cordiale.susyy.org` | ✓ nessun problema, nessuna nota |
| Versione di partenza in locale | ✗ 239 problemi (hreflang, `x-default`, FAQ marcate 7 volte, `Host:`, `BarOrPub`, canonical sulla 404, title lunghi, landing consolidata non reindirizzata…) |
| Sito online oggi, prima del deploy | ✗ 239 problemi, gli stessi; Cloudflare non ha bloccato la verifica |

### 9.3 HTML per Googlebot

- Con lo user agent di Googlebot smartphone e **JavaScript disattivato**, su
  nove pagine (home IT/EN, servizio, matrimoni, 18 anni EN, articolo, FAQ,
  preventivo, chi sono): testo del `<main>` identico a quello con JavaScript,
  un H1, description e canonical nel `<head>`, JSON-LD presente, domande in
  `<details>` già nell'HTML.
- Il comportamento dei metadata in streaming di Next 15.5 non è cambiato:
  title, description, canonical e hreflang restano nel `<head>` sia per
  Googlebot sia per un browser.
- URL consolidate: `/it/barman-a-domicilio-roma` → **308** `/it`, anche con
  UTM e senza prefisso di lingua; con la barra finale sono due salti (prima la
  barra, poi il redirect), accettabile perché Google conosce solo l'URL senza
  barra. Nessun link interno verso gli indirizzi vecchi (lo controlla
  `seo:check`).
- 404: stato 404, `noindex`, nessun canonical, nessun hreflang. L'HTML resta la
  "shell d'errore" di Next (N1): riprodotto in un'app Next 15.5 minima, non
  dipende dal progetto.

### 9.4 Passaggio dei contenuti (simulazione della produzione)

Script ripetibile, su un database pulito:

1. Codice del branch di produzione (`b1cb249`): migrazioni, seed, foto stock,
   `content-update` (v2 e v3 senza modifiche).
2. Modifiche "del proprietario": gruppo SEO salvato dal pannello con un title
   suo e l'immagine social stock; gruppo dell'apertura salvato senza toccare il
   sottotitolo; description della pagina matrimoni riscritta; una riga
   aggiunta al corpo dell'articolo sull'open bar.
3. Codice di questo branch: migrazione `0004` (additiva), `--dry`, poi
   l'aggiornamento vero. Esito: impostazioni 5 campi, landing 21, articoli 12,
   16 domande inserite, galleria `noindex`, landing consolidata spenta. I tre
   campi del proprietario restano com'erano e sono **elencati** nei log
   («lasciati come sono, perché modificati da te»).
4. Un'altra modifica del proprietario dopo l'aggiornamento (il title di una
   landing), poi `--restore`: 54 campi tornano come prima, le domande nuove si
   spengono (non si cancellano), la landing torna attiva, la galleria
   indicizzabile; il campo modificato nel frattempo resta suo ed è elencato.
5. `--force`: riapplica, rispettando anche il nuovo campo del proprietario.
6. Due riavvii (con `tsx` e con lo script compilato che usa il container):
   «già aggiornati — niente da fare». Un secondo ciclo `--restore` + `--force`
   dà lo stesso risultato; le domande restano 24, nessun duplicato.

**Trovato e corretto qui**: nella prima versione, dopo `--restore` un
`--force` lasciava spente le domande per festa (commit `39ad684`).

### 9.5 Non regressione

| Area | Verifica | Esito |
|---|---|---|
| Modulo IT | Arrivo sulla pagina matrimoni con UTM e referrer esterno → pulsante → festa precompilata → tre passaggi → conferma con codice → riga nel DB | ✓ dopo la correzione della provenienza (prima: UTM e pagina d'arrivo persi, difetto preesistente, commit `4cbafb6`) |
| Modulo EN | `?evento=laurea&data=…&zona=roma-nord&ospiti=20-30` → tutti i campi precompilati → invio → conferma | ✓ |
| Pannello | Login; *Testi e contatti* (salvataggio e sito aggiornato); landing (salvataggio, sito e `lastmod` aggiornati); articolo (sito e `dateModified`); FAQ; scheda SEO di una pagina del codice (title applicato subito, inglese invariato, campo svuotato → torna il predefinito); page builder: pagina nuova, sezione, pubblicazione, anteprima con sessione (404 senza), sitemap, seconda pubblicazione, ripristino di una versione come bozza, ritiro dal sito; Media: upload | ✓ 20 controlli, nessun errore JavaScript |
| Interfaccia | Cambio lingua su landing, articolo, servizio e FAQ (pagina gemella); tema chiaro/scuro che resta dopo il ricaricamento; menu mobile (apre e chiude con Esc); barra mobile che compare scorrendo | ✓ 7 controlli |
| Design | Screenshot a 360 e 1280 px di 19 pagine, prima e dopo (movimento ridotto per vedere tutto il contenuto) | ✓ nessun errore in console, nessuno scorrimento orizzontale; differenze solo dove volute (sezioni e testi nuovi, stessi componenti e classi) |
| Email | Invio reale | non eseguito: SMTP non configurato qui (il sito registra comunque la richiesta) |
| Turnstile | — | non eseguito: chiavi non configurate qui |

### 9.6 Prestazioni, prima e dopo

**Lighthouse 12.8.2 mobile**, stessa macchina, sito locale:

| Pagina | Perf. prima → dopo | LCP prima → dopo | TBT prima → dopo | CLS |
|---|---|---|---|---|
| Home (3 misure ciascuna) | 93, 93, 93 → 91, 93, 93 | 3,17–3,19 s → 3,17–3,35 s | mediana 58 → 58 ms | 0 → 0 |
| Landing matrimoni | 96 → 96 | 2,7 → 2,7 s | 90 → 110 ms | 0 → 0 |
| Articolo costi (3 misure) | 97 → 97 | mediana 2,63 → 2,70 s | 50–97 → 53–107 ms | 0 → 0 |
| Preventivo (3 misure) | 98 → 97 | mediana 2,59 → 2,63 s | 39–101 → 70–129 ms | 0 → 0 |

**Playwright** (Pixel 7, CPU ×4, mediana di 5): LCP home 248 → 272 ms,
landing 188 → 196 ms, articolo 188 → 192 ms, modulo 192 → 200 ms; CLS 0
ovunque; JavaScript compresso 131 KB prima e dopo (in tutto +383 byte non
compressi, il componente della provenienza).

Lettura onesta: le differenze stanno dentro la variabilità delle misure (le
stesse pagine, misurate più volte, oscillano di più). L'articolo ha un HTML un
po' più lungo perché ha più testo. Nessun peggioramento strutturale: nessuna
libreria, font o script nuovo, rendering invariato.

### 9.7 Non eseguibili da qui

Rich Results Test e Schema Markup Validator (servono URL pubblici aggiornati);
PageSpeed Insights (quota dell'API esaurita: usato Lighthouse); Search
Console, Cloudflare, VPS e Google Business Profile (nessun accesso); Docker e
PostgreSQL 17 (sostituiti da PostgreSQL 16 locale); prove su telefoni veri.

---

## 10. Deploy e rollback

**Prima**: leggi il §8.1 di [`08`](08-google-business-profile.md) e il §1 di
questo documento; nessuna di queste decisioni blocca il deploy.

1. **Backup** sulla VPS: `./scripts/backup.sh` (lo fa anche `update.sh`).
2. **Porta il codice sul branch di produzione** senza riscrivere la storia:
   il branch di lavoro è un fast-forward di `claude/private-cocktail-bar-roma-3my869`.
   Da GitHub: apri una pull request da `ccr-0e2fc5c7-h9xvex` verso quel
   branch e uniscila con *Rebase and merge*; oppure, da un computer con il
   repository: `git push origin ccr-0e2fc5c7-h9xvex:claude/private-cocktail-bar-roma-3my869`.
3. **Se vuoi vedere prima cosa cambia nei testi**: metti
   `CONTENT_UPDATE_ON_START=false` in `.env`, aggiorna, poi
   `docker compose exec app node dist-scripts/content-update.cjs --dry`, leggi
   l'elenco e applica senza `--dry`. Altrimenti parte da solo all'avvio.
4. **Aggiorna**: `./scripts/update.sh` (backup, `git pull --ff-only`,
   build, riavvio). All'avvio il container applica la migrazione `0004`
   (due colonne nuove con default) e `content.update.v4`.
5. **Cosa cercare nei log**: `docker compose logs app | grep content`. Ti
   aspetti «SEO: titoli, pagine evento, articoli e domande aggiornati: …», una
   riga per ogni campo toccato e, se ci sono, i campi «lasciati come sono,
   perché modificati da te»: rileggili.
6. **Verifica**:
   - `docker compose exec -e BASE_URL=http://127.0.0.1:3000 app node dist-scripts/seo-check.cjs`
   - da un computer con il progetto: `BASE_URL=https://cordiale.susyy.org npm run seo:check`
   - `curl -I https://cordiale.susyy.org/it/barman-a-domicilio-roma` → `308`,
     `location: …/it`; `curl https://cordiale.susyy.org/robots.txt` → senza
     `Host:`; la sitemap con 32 URL e `x-default`.
   - poi i passi di Search Console del §11.2.

**Tornare indietro**, nell'ordine:

1. **Prima i testi**, con l'immagine ancora aggiornata:
   `docker compose exec app node dist-scripts/content-update.cjs --restore`
   (rimette i testi di prima, tranne quelli modificati nel frattempo, che
   elenca). La versione precedente del codice non conosce questo passaggio e
   non saprebbe annullarlo.
2. **Poi il codice**: `git revert` dei commit (dal più recente) sul branch di
   produzione, e di nuovo `./scripts/update.sh`. La migrazione `0004` è
   additiva: il codice vecchio ignora le colonne nuove, non serve toccare il
   database.
3. **Dati**: in ogni caso c'è il backup del punto 1.

---

## 11. Azioni del proprietario, in ordine di impatto

### 11.1 Contatti veri (NAP)

In *Testi e contatti*: **Contatti** (telefono +39…, WhatsApp solo cifre,
email, meglio sul dominio del sito), **Social** (profili veri; vuoto =
nascosto), **Brand** (lascia «Cordiale»). Appena salvati compaiono in header,
footer, barra mobile, pagine del preventivo, conferma e collaboriamo, con i
link `tel:` e `wa.me` già tracciati, e nei dati strutturati. Oggi mancano:
`PHONE_NUMBER_HERE`, `WHATSAPP_NUMBER_HERE`, `EMAIL_HERE`,
`INSTAGRAM_URL_HERE`, `TIKTOK_URL_HERE`, e per privacy e cookie
`LEGAL_NAME_HERE`, `ADDRESS_HERE`, `VAT_NUMBER_HERE`. Nello stesso gruppo, in
*Chi sono*, c'è il nuovo campo con il tuo nome come vuoi che compaia a Google.

### 11.2 Search Console (e Bing)

1. *Sitemap*: invia di nuovo `https://cordiale.susyy.org/sitemap.xml`.
2. *Controllo URL* → *Testa URL live*, poi *Richiedi indicizzazione*, in
   quest'ordine (la quota giornaliera è limitata): home `/it`, `/it/pacchetti`,
   le cinque pagine evento, `/it/journal/quanto-costa-cocktail-bar-a-domicilio-roma`,
   poi `/en`.
3. Aggiungi una proprietà **con prefisso URL** `https://cordiale.susyy.org/`,
   accanto a quella di dominio, per leggere i dati del solo sito.
4. Dopo 1–2 settimane: report *Pagine* (motivi di esclusione: «Rilevata» o
   «Scansionata, ma attualmente non indicizzata» si sbloccano con contenuto,
   link interni e segnali esterni, non con altre richieste), *Statistiche di
   scansione* (stato dell'host: nessun errore di connessione o di DNS),
   *Prestazioni* per pagina e per query.
5. **Rich Results Test** e **Schema Markup Validator** su home, una pagina
   evento, un articolo e la pagina FAQ: ti aspetti dati validi; nessun rich
   result FAQ (Google li mostra solo a siti governativi e sanitari) e nessun
   rich result LocalBusiness (manca l'indirizzo, per scelta).
6. **Bing Webmaster Tools**: importa la proprietà da Search Console e invia la
   sitemap.

### 11.3 Google Business Profile

Leggi prima il §8.1 di [`08-google-business-profile.md`](08-google-business-profile.md):
per le regole attuali, un'attività che serve alcol senza una sede aperta al
pubblico non è ammessa come attività a domicilio. Chiedi a Google prima di
creare la scheda. Se è ammessa, lì trovi la procedura completa (tipo,
indirizzo nascosto, 20 aree, nome, categoria, descrizione già pronta, servizi,
verifica, recensioni) e poi Bing Places e Apple Business Connect.

### 11.4 Citazioni, profili e collaborazioni

Una azione a settimana, la qualità prima della quantità. Niente link
comprati, reti di siti o scambi di link in massa.

| Dove | Perché | Cosa pubblicare | Chi |
|---|---|---|---|
| Instagram | Il canale dove arriva la maggior parte delle persone | Bio con il link alla home e gli UTM (`?utm_source=instagram&utm_medium=bio`), foto e video veri delle serate | Samuele |
| ProntoPro, Cronoshare | Si posizionano su «barman a domicilio Roma» | Profilo con la descrizione dei fatti (la stessa del §8.2 di `08`), zona, foto vere; rispondere alle richieste | Samuele |
| Matrimonio.com | Domina le ricerche sui matrimoni | Scheda fornitore nella categoria più vicina al bar per matrimoni, con le note oneste (bicchieri, bancone) | Samuele |
| Facebook, TikTok | Citazioni coerenti, contenuti brevi | Stesso nome, stessa zona, stesso link | Samuele |
| PagineGialle | Citazione locale | Nome, zona, telefono identici | Samuele |
| Location, wedding planner, catering, fotografi, DJ | Link veri da siti del settore | Una menzione o una pagina partner, **solo dopo aver lavorato insieme** | Samuele, con loro |
| Scuola e corsi frequentati | Link di fiducia | Pagina ex allievi, se esiste | Samuele |
| Associazioni studentesche | Lauree | Contatto in vista delle sessioni | Samuele |
| Blog ed eventi locali | Una storia vera | Il ragazzo di 21 anni che porta il ritmo delle navi alle feste di Roma (Costa nominata solo se il contratto lo consente) | Samuele |

### 11.5 Cloudflare (controlli, senza modificare il sito)

I menu di Cloudflare cambiano nome spesso: i percorsi sono indicativi.

- [ ] **Security → Bots**: *Bot Fight Mode* spento, oppure verifica che i bot
      verificati non ricevano challenge. Oggi Cloudflare inserisce in ogni
      pagina lo script delle *JavaScript detections*
      (`/cdn-cgi/challenge-platform/…`): segno che una protezione dai bot è
      attiva.
- [ ] **Security → WAF → Custom rules**: nessuna regola che blocchi o sfidi i
      bot noti; se il piano lo consente, una regola di salto per
      `cf.client.bot`.
- [ ] **Security → Events**: filtra per Googlebot (user agent o «verified
      bot»): non devono comparire blocchi né challenge.
- [ ] **Zero Trust → Access → Applications**: Access solo su `/admin`
      (facoltativo). **Mai** su pagine pubbliche, `/_next/*`, `/images/*`,
      `/uploads/*`, `/api/requests`, `/robots.txt`, `/sitemap.xml`.
- [ ] **Crawler di IA** (*Block AI bots*, *AI Crawl Control*, robots.txt
      gestito da Cloudflare): Googlebot e Bingbot sempre ammessi; GPTBot e
      simili sono una tua scelta. Se attivi il robots.txt gestito, controlla
      dopo che `https://cordiale.susyy.org/robots.txt` contenga ancora la riga
      `Sitemap`.
- [ ] **Speed → Optimization**: *Rocket Loader* spento (rompe l'idratazione
      di React).
- [ ] **Caching**: nessuna regola che metta in cache l'HTML (oggi
      `cf-cache-status: DYNAMIC`, corretto).
- [ ] **SSL/TLS → Edge Certificates**: *Always Use HTTPS* acceso (oggi
      `http://` → 301, corretto).
- [ ] **Dominio principale**: `https://susyy.org` risponde **522** dopo 20 s.
      Sistema l'origine o fallo rispondere in modo pulito (per esempio con un
      redirect, *Rules → Redirect Rules*).
- [ ] **Uptime**: un monitoraggio su `https://cordiale.susyy.org/api/health`
      (Cloudflare Health Checks o un servizio esterno). Se il tunnel cade,
      Google trova il sito irraggiungibile.

### 11.6 Il dominio (decisione tua)

**Perché valutarlo adesso**: il sito è giovane e quasi senza storia, quindi
oggi una migrazione costa poco; dopo aver costruito profili, recensioni e
link costerà molto di più.

| | Restare su `cordiale.susyy.org` | Dominio dedicato (es. un `.it` con il marchio) |
|---|---|---|
| Fiducia e clic nei risultati | Un sottodominio di un nome che non c'entra; il dominio principale oggi dà errore 522 | Un indirizzo che dice chi sei |
| Coerenza con profili e directory | Va bene, ma lega tutto a `susyy.org` | Lo stesso nome ovunque, anche nell'email |
| Link e segnali | Si accumulano su un sottodominio | Restano tuoi anche se cambi hosting |
| Costo | Nessuno | Il dominio, una configurazione, un periodo di assestamento su Google |

**Se decidi di migrare**:

1. Registra il dominio e aggiungilo a Cloudflare.
2. Aggiungi l'hostname al tunnel e imposta `SITE_URL` sul nuovo dominio
   (`docker compose up -d`): canonical, hreflang, sitemap, robots.txt e dati
   strutturati seguono da soli. Il codice è indipendente dal dominio.
3. Redirect **301 URL per URL** dal vecchio host al nuovo, con lo stesso
   percorso (una *Redirect Rule* di Cloudflare su `cordiale.susyy.org` che
   conserva percorso e query).
4. Search Console: verifica il nuovo dominio, poi lo strumento *Cambio di
   indirizzo* (vale per migrazioni tra domini; se non fosse applicabile al
   sottodominio, bastano i 301 e la nuova sitemap); invia la nuova sitemap.
5. Aggiorna scheda Google (se ammessa), Instagram, TikTok, Facebook, directory
   e firme email.
6. Lancia `seo:check` sul nuovo indirizzo.

### 11.7 Foto, prezzi, zone, recensioni

- **Foto vere** (dal pannello *Media*, con il consenso delle persone
  riconoscibili): almeno una per pagina evento (campo «Immagine hero») e per
  articolo («Immagine di copertina»), con un `alt` che descrive cosa si vede e
  un nome file parlante (es. `bancone-terrazza-trastevere.jpg`). Il codice le
  mostra appena il file esiste, con priorità solo sull'immagine principale.
  Con 8–10 foto vere e didascalie, togli il `noindex` della galleria (*Pagine →
  Galleria → SEO e indirizzo*). Una sitemap delle immagini ha senso solo allora.
- **Prezzi**: appena decisi, si aggiornano l'articolo sui costi (con cifre
  vere), le formule (si riattivano dal pannello) e `priceRange`/`offers` nei
  dati strutturati.
- **Zone**: i comuni che servi davvero, la trasferta e la distanza massima
  vanno in *Testi e contatti → Il servizio → Dove lavori*; poi possono
  entrare in `areaServed`.
- **Recensioni**: la procedura e i messaggi pronti sono nel §8.3 di `08`.

### 11.8 Decisioni aperte

Vedi §1, «Approvazioni», e i punti aperti del §13.

---

## 12. Piano editoriale a 12 mesi

Uno o due articoli al mese, scritti solo con quello che Samuele sa davvero. I
temi estivi escono tra gennaio e marzo (il picco delle feste è
maggio–settembre), le lauree prima delle sessioni, Natale e Capodanno entro
settembre. Ogni articolo porta, con link nel testo, alla sua pagina di
servizio.

| Mese | Articolo | Keyword principale | Intenzione | Porta a | Da chiedere a Samuele |
|---|---|---|---|---|---|
| Dic 2026 | Aggiornamento: quanto costa un barman per una festa privata a Roma, con cifre vere | quanto costa un barman per una festa privata | Prezzo | Servizio, home | I prezzi (o le fasce), cosa è incluso, minimo, acconto |
| Gen 2027 | Festa in terrazza o in villa d'estate a Roma: caldo, ghiaccio, bar | festa in terrazza come organizzarla | Organizzare | Feste private | Feste in villa o in piscina le fa? Cosa serve sul posto (corrente, acqua) |
| Feb 2027 | Il bar per una festa di 18 anni: alcol, minorenni, analcolici | open bar festa 18 anni | Organizzare | Diciottesimi | Gli analcolici che prepara davvero |
| Mar 2027 | Open bar al matrimonio: come funziona e cosa chiedere | open bar matrimonio come funziona | Decidere | Matrimoni | Ospiti massimi da solo, durata, coordinamento con catering |
| Mar 2027 | Aggiornamento: quanti cocktail, quanto ghiaccio, quante bottiglie | quanto ghiaccio per 50 persone | Calcolare | Feste private | Conferma delle quantità (base per un eventuale calcolatore) |
| Apr 2027 | Cocktail analcolici per feste, quelli che piacciono davvero | cocktail analcolici per feste | Ispirazione | Carta, diciottesimi | Le ricette che usa |
| Mag 2027 | Festa di laurea a casa o in terrazza: brindisi, drink, quantità | come organizzare una festa di laurea | Organizzare | Lauree | Durata tipica, come gestisce i due tempi |
| Giu 2027 | Cocktail per una festa di compleanno: come scegliere la lista | cocktail per feste di compleanno | Ispirazione | Feste private, carta | La carta confermata |
| Lug 2027 | (EN) How to hire a private bartender in Rome | hire a private bartender Rome | Decidere | `/en`, servizio EN | Prezzi, zone, lingue in cui lavora |
| Set 2027 | Natale e Capodanno in casa: il bar delle feste | cocktail per Capodanno, festa di Natale a casa | Organizzare | Feste private (e aziendali) | Se a dicembre è a Roma |
| Ott 2027 | Aggiornamento: open bar a domicilio, cosa chiedere prima di scegliere | open bar a domicilio Roma | Decidere | Servizio | Cosa è cambiato nel servizio |
| Nov 2027 | (EN) Hen party or villa party in Rome with a bartender — **solo se lo fa** | hen party Rome | Organizzare | Feste private EN | Se fa addii al nubilato |

Da valutare come P3: un **calcolatore delle quantità** (ospiti, ore, stagione
→ drink, bottiglie, ghiaccio, bicchieri), solo se Samuele conferma i numeri:
risponde a molte ricerche informative ed è il tipo di risorsa che altri siti
linkano.

---

## 13. Stato dei problemi e domande aperte

| # | Problema | Stato |
|---|---|---|
| T1 | Hreflang incoerenti | **Risolto** |
| T2 | 404 con canonical e hreflang della home | **Risolto** |
| T3 | JSON-LD dell'attività | **Risolto** nel codice; telefono, email, profili e foto arrivano con i dati veri |
| T4 | FAQ duplicate | **Risolto** |
| T5 | `lastmod` inaffidabile | **Risolto** |
| T6 | Template del title | **Risolto** (`%s \| Cordiale`; un template salvato dal pannello con un testo diverso resta e viene elencato nei log) |
| T7 | `Host:` in robots.txt | **Risolto** |
| T8 | Favicon alla radice | **Risolto** |
| T9 | Prefisso di lingua maiuscolo | **Risolto** |
| T10 | `susyy.org` risponde 522 | **Aperto**: proprietario, Cloudflare (§11.5) |
| T11 | Canonical personalizzato e hreflang | **Risolto** |
| C1 | Cannibalizzazione | **Risolto**: landing consolidata, title differenziati |
| C2 | Pagine sottili, title e description deboli | **Parziale**: title e description risolti, pagine più complete; per arrivare alle lunghezze indicative servono informazioni vere (§7) |
| C3 | Immagini assenti o stock | **Aperto**: servono foto vere; il codice è pronto |
| C4 | NAP assente | **Aperto**: servono i contatti (§11.1); il codice è pronto |
| C5 | Link interni scarsi | **Risolto** |
| C6 | Nessuna cifra sui costi | **Parziale**: voci, fattori ed esclusioni spiegati; le cifre arrivano con i prezzi |
| C7 | Slug `/pacchetti` | **Aperto per scelta**: default «non cambiarlo» applicato |
| C8 | «Cocktail bar» nei title inglesi | **Risolto** |
| N1 | 404 come shell d'errore di Next | **Documentato**: comportamento del framework, nessun impatto SEO |
| N2 | Scheda SEO delle pagine del codice ignorata | **Risolto** |
| N3 | Immagine social stock nel database | **Risolto** (con `content.update.v4`) |
| N4 | Dimensioni dell'immagine social dichiarate a caso | **Risolto** |
| N5 | `Vary` sulla radice | **Risolto** |
| N6 | *Affida al Page Builder* non cambia la pagina pubblica | **Aperto**: fuori dalla SEO; correggerlo cambierebbe pagine pubblicate. Decidi se vuoi che venga sistemato |
| N7 | Provenienza delle richieste persa se non si arriva sul modulo | **Risolto** (`4cbafb6`) |
| N8 | Scheda Google per un'attività con alcol senza sede | **Aperto**: da chiarire con Google (§11.3) |

**Domande aperte**: quelle del §1 (contatti, zone, prezzi, scheda Google,
Search Console, dominio, logistica, periodi a Roma, carta, tipi di evento,
foto e testimonianze, Cloudflare, Costa Crociere), più due nuove:

- vuoi che la pagina costruita nel Page Builder sostituisca davvero la pagina
  del codice quando premi *Affida questa pagina al Page Builder* (N6)?
- Google ammette la scheda per il tuo caso (N8)?

---

## 14. Piano a 90 giorni e KPI

**Settimane 1–2**

- Deploy (§10), `seo:check` sul sito online, Search Console (§11.2), controlli
  Cloudflare (§11.5).
- Contatti veri nel pannello (§11.1).
- La domanda a Google sulla scheda (§11.3); Bing Webmaster Tools.

**Settimane 3–6**

- Un profilo a settimana: Instagram con UTM, ProntoPro, Cronoshare,
  Matrimonio.com (§11.4).
- Le prime foto vere; la decisione sui prezzi → articolo sui costi.
- La procedura delle recensioni dopo ogni evento (§8.3 di `08`).

**Settimane 7–12**

- I primi articoli del piano (§12): la festa in terrazza o in villa a gennaio,
  i diciottesimi a febbraio.
- Le prime collaborazioni vere con location e planner.
- Revisione mensile dei KPI.

**KPI, ogni mese**

| KPI | Dove | Oggi |
|---|---|---|
| URL indicizzati sul totale della sitemap | Search Console → Pagine | Confermata solo `/it`; la sitemap passa da 36 a 32 URL |
| Impressioni, clic e posizione media sulle query obiettivo (barman/bartender a domicilio, per feste private, matrimonio, 18 anni, laurea; private bartender Rome) | Search Console → Prestazioni, filtro per query e per pagina | Da misurare dopo il deploy |
| Visualizzazioni, chiamate e richieste dalla scheda | Google Business Profile (se ammessa) | Nessuna scheda |
| Richieste dal modulo con provenienza organica | Pannello → Richieste → Provenienza (`utm_source=google`, referrer `google.*`) | Da misurare; da ora la provenienza è affidabile |
| Richieste totali e tasso di conversione | Pannello → dashboard | — |

---

## 15. Limiti e rischi

- **Nessuna garanzia di posizionamento.** Questo lavoro rende il sito chiaro e
  coerente per Google; la posizione dipende anche da segnali esterni.
- **Tempi**: per query competitive e un dominio giovane, mesi, non settimane.
  I marketplace e le aziende di catering occupano oggi i primi risultati.
- **Stagionalità**: le richieste si concentrano tra maggio e settembre;
  quello che si pubblica in inverno lavora per l'estate.
- **Dipendenza dalle informazioni del proprietario**: contatti, prezzi, zone,
  foto e recensioni sono le leve più forti, e non sono nel codice.
- **Scheda Google**: con le regole attuali potrebbe non essere ammessa (N8),
  togliendo uno dei canali più forti per le attività locali.
- **Contenuti**: le pagine evento sono più complete ma restano sotto le
  lunghezze indicative finché mancano informazioni vere.
- **Ambiente di test**: PostgreSQL 16 al posto del 17, niente Docker, niente
  Cloudflare davanti al sito locale; il sito online è stato letto solo in GET.
  La verifica dopo il deploy (§10, punto 6) chiude il cerchio.
- **Next 15.5**: la 404 servita come shell d'errore (N1) dipende dal
  framework; un aggiornamento futuro di Next potrebbe cambiarla.
