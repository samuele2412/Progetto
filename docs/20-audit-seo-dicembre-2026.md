# 20 — Audit SEO e ottimizzazione (1° dicembre 2026)

Secondo audit SEO completo, dopo quello del 29 novembre
([`15-seo-audit-e-report.md`](15-seo-audit-e-report.md)) e dopo i lavori di
design del 30 novembre e del 1° dicembre ([`18`](18-revisione-design-system.md),
[`19`](19-home-slider-footer.md)), che sono già online.

- **Stato del documento**: la Fase 1 (audit, §1–§4) è scritta **prima** di
  toccare il codice e lasciata com'è; il report delle Fasi 2–4 parte dal §5.
- **Fonti**: lettura del codice; il sito online letto **solo con richieste
  GET** (32 URL della sitemap, redirect, 404, robots, sitemap, immagini),
  `npm run seo:check` lanciato contro la produzione, Lighthouse 12.8.2 sul
  sito online da questo ambiente (mobile e desktop); build di produzione in
  locale con PostgreSQL e dati di seed.
- **Limiti**: questo ambiente è negli Stati Uniti (Cloudflare risponde da
  Atlanta) e passa da un proxy: i tempi di rete misurati sono peggiori di
  quelli di un visitatore a Roma. Nessun accesso a Search Console, a
  Cloudflare, al server o al database di produzione.

## 1. Il punto di partenza

Il lavoro del 29 novembre ha lasciato una base tecnica solida, e lo
confermano le verifiche fatte oggi sul sito online:

| Area | Stato online |
|---|---|
| Indicizzabilità | 32 URL in sitemap, tutti **200**, nessun `noindex` per errore; `noindex` dove serve (conferma, privacy, cookie, 404, login del pannello) |
| robots.txt | `Allow: /`, `Disallow: /admin`, `Disallow: /api`, sitemap assoluta; CSS, JS e immagini non bloccati |
| Redirect | `http` → `https` **301**; `/it/` → `/it` **308**; `/IT` → `/it` **308**; pagine ritirate (`/it/barman-a-domicilio-roma`, `/en/private-bartender-rome`, galleria) → **308 in un solo salto**; `/` → `/it` **307** con `Vary: Accept-Language` (negoziazione della lingua, voluto) |
| 404 | Stato 404 vero, `noindex`, nessun canonical |
| Canonical | Assoluti, https, autoreferenziali, senza parametri (`/it?utm_source=…` → canonical `/it`) |
| hreflang | `it`, `en`, `x-default` reciproci, uguali in pagina e in sitemap |
| Title e description | Unici su tutte le 32 pagine; title ≤ 60 caratteri, description 136–155 |
| H1 | Uno per pagina, ovunque |
| Immagini | Tutte con `alt`; AVIF/WebP; `priority` solo sull'immagine principale |
| JSON-LD | Valido ovunque; grafo `WebSite`/`LocalBusiness`/`Person` con `@id` stabili, `Service`, `FAQPage`, `BreadcrumbList`, `AboutPage`, `BlogPosting`; nessuna recensione o valutazione; telefono ed email reali ora presenti |
| `seo:check` sulla produzione | **1 solo problema** (vedi C1) |

**Lighthouse 12.8.2, sito online (da questo ambiente):**

| Pagina | Formato | Prestazioni | Accessibilità | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| `/it` | mobile | 88–91 | 100 | 93 | 100 | 2,4–3,2 s | 130–290 ms | 0 |
| `/en` | mobile | 96 | 100 | 93 | 100 | 2,5 s | 130 ms | 0 |
| `/it/pacchetti` | mobile | 93 | 100 | 93 | 100 | 2,9 s | 130 ms | 0 |
| `/it/cocktail-bar-feste-private-roma` | mobile | 92 | 100 | 93 | 100 | 2,6 s | 260 ms | 0 |
| `/it/richiedi-preventivo` | mobile | 97 | 100 | 93 | 100 | 2,1 s | 180 ms | 0 |
| `/it/journal/quanto-costa-…` | mobile | 95 | 100 | 93 | 100 | 2,2 s | 210 ms | 0 |
| `/it` | desktop | 96 | 100 | 93 | 100 | 0,6 s | 0 ms | 0 |
| `/it/pacchetti` | desktop | 100 | 100 | 93 | 100 | 0,6 s | 0 ms | 0 |

Best practices è 93 ovunque per lo stesso motivo (C1).

## 2. Problemi riscontrati

### Critici

| # | Problema | Evidenza | Impatto |
|---|---|---|---|
| **C1** | **L'email viene riscritta da Cloudflare e rompe ogni pagina.** *Email Address Obfuscation* (Scrape Shield) sostituisce nell'HTML ogni indirizzo con `[email protected]` e un link a `/cdn-cgi/l/email-protection`, e aggiunge uno script per ridecodificarlo. Lo script è bloccato dalla CSP del sito. | Su **tutte le 32 pagine** (l'email è nel footer), più l'informativa privacy (2 volte nel testo) e Collaboriamo. Console: «Minified React error #418» e la violazione CSP di `email-decode.min.js`. `seo:check` sulla produzione: «email offuscata… su 32 pagine». | 1) l'HTML che arriva al browser non è quello del server: **React scarta l'idratazione e ridisegna la pagina intera nel browser**, lavoro in più sul thread principale (TBT 130–290 ms al telefono) e Best practices 93; 2) **l'email non si legge**: nel footer, in Collaboriamo e — peggio — nell'informativa privacy, dove è il contatto del titolare del trattamento. L'offuscamento non protegge nemmeno l'indirizzo: è già in chiaro nel JSON-LD e nei dati della pagina. |
| **C2** | **La pagina del servizio pubblica formule e prezzi che contraddicono il resto del sito.** «Le formule» (`/it/pacchetti`, `/en/packages`) mostra Aperitivo, Signature, Prestige e Su misura: 39, 34 e 31 € a ospite, minimi di 690, 890 e 1.850 €, «bancone mobile 1,5 m», «retro-bar illuminato», «2 bartender», «bicchieri in vetro per tutti i drink», «trasferte fuori regione», «li compriamo noi». | Sono, parola per parola, i testi di prova del primo lancio (`scripts/content/legacy-v1.json`), che il codice stesso descrive come stime mai confermate (`src/content/catalog.ts`). La stessa pagina dice «Cosa porto io: … i bicchieri, monouso»; le domande dicono che non porta un bancone e il vetro va chiesto alla location; «Lavori da solo?». Il 29 novembre la sezione **non** era online: le formule sono state riattivate nel database dopo quella data. Finiscono anche nei dati strutturati come `Offer` con prezzo. | Promesse commerciali incoerenti (e forse non vere) sulla pagina più vicina alla richiesta di preventivo, e nei dati che Google legge. **Non è correggibile dal codice senza toccare il database**: serve una decisione del proprietario (§4). |

### Importanti

| # | Problema | Evidenza | Impatto |
|---|---|---|---|
| **I1** | **Immagine social solo in italiano.** | Tutte le 32 pagine usano `og-default.jpg` («Il cocktail bar, a casa tua.», «preventivo gratuito»), anche le 16 inglesi. | Un link inglese condiviso su WhatsApp o Facebook si presenta in italiano. |
| **I2** | **`lastmod` della sitemap cieco alle modifiche fatte nel codice.** | La home è cambiata il 1° dicembre (slider, sezioni tolte, nuova foto), ma la sitemap dice 29 novembre: la data viene solo dai salvataggi delle impostazioni nel pannello. | Google usa `lastmod` solo se è affidabile; una data che non segue i cambiamenti veri lo rende inutile. |
| **I3** | **Testo dei link e dei titoli sporcato dalla numerazione decorativa.** | I link della home verso le cinque pagine delle feste hanno come testo «N° 01→Feste private», «N° 02→Matrimoni»…; i titoli dei cocktail sono «N° 01Negroni», «N° 02Espresso Martini» (home e carta). `aria-hidden` li nasconde ai lettori di schermo, non a Google. | Anchor text meno chiari verso le pagine commerciali; titoli con numero e nome attaccati. |
| **I4** | **Pagine di fiducia che non portano alle pagine commerciali.** | Nel contenuto di «Chi sono» c'è un solo link (il pulsante), in «La carta» uno, in «Collaboriamo» nessuno verso servizio o feste. | Chi legge chi è Samuele, o cosa prepara, non ha un passo naturale verso le pagine dei servizi; meno link interni verso le pagine che devono posizionarsi. |
| **I5** | **Dati strutturati: entità non collegate alla pagina.** | Nessun nodo `WebPage` (o `ContactPage`/`CollectionPage`) che dica di cosa parla ogni pagina e a quale sito appartiene; il servizio della home non elenca i servizi delle cinque feste, che vivono ognuno sulla sua pagina; la persona non dichiara le lingue (il contatto sì: italiano e inglese). | Grafo meno connesso di quanto il contenuto permetta. Nessun effetto garantito sui risultati: è chiarezza per i motori. |
| **I6** | **La pagina del servizio compete con la home e non nomina Roma.** | Title: «Come funziona il servizio di barman a domicilio» — la stessa espressione del title della home («Barman e cocktail bar a domicilio a Roma»); nessuna pagina ha nel title «servizio cocktail a domicilio» o «cocktail catering», due delle ricerche obiettivo. | Due pagine sulla stessa intenzione; una ricerca obiettivo senza una pagina di riferimento. |

### Miglioramenti consigliati

| # | Osservazione | Cosa fare |
|---|---|---|
| M1 | Le immagini passano dall'ottimizzatore di Next (`/_next/image`) e **Cloudflare non le mette in cache** (`cf-cache-status: DYNAMIC`): ogni immagine arriva dal server (0,26–0,6 s da qui; 1,8 s se il formato non è ancora stato generato). È il 66% dell'LCP mobile della home (2,1 s di download dell'immagine principale nella simulazione). | Esterno: una Cache Rule su Cloudflare (§ azioni esterne). Va fatta con cura: Next sceglie AVIF o WebP dall'header `Accept`, e la cache di Cloudflare non distingue per `Accept`. |
| M2 | **bfcache** disattivata: l'HTML è `Cache-Control: no-store`, perché ogni risposta porta il nonce della CSP. | Scelta di sicurezza; non toccata. |
| M3 | 12–22 KB di polyfill di Next.js (`Array.prototype.at`, `Object.hasOwn`…) segnalati come JavaScript «legacy». | Interni al framework; non toccati. |
| M4 | `Strict-Transport-Security: max-age=0` in produzione. | Variabile d'ambiente (`HSTS_MAX_AGE`), fuori dal perimetro; non è un fattore SEO. Segnalato. |
| M5 | Al telefono la foto dell'apertura (16:9) è ritagliata in verticale con `sizes="100vw"`: il browser scarica la versione da 750 px e la ingrandisce. | Più nitidezza vorrebbe dire più byte e un LCP peggiore; da rivalutare con una foto vera, magari verticale. Non toccato. |
| M6 | Pagine brevi: Collaboriamo (~107 parole nel contenuto), preventivo (~198), indice del journal (~216), chi sono (~256). | Servono informazioni vere, non testo di riempimento (§4). |
| M7 | `/pacchetti` senza prefisso di lingua risponde **307**. | Nessun link e nessuna sitemap usa indirizzi senza prefisso: lasciato. |

### Verificato e in ordine (nessun intervento)

Indicizzabilità, robots.txt, sitemap (struttura, alternates, solo URL 200),
canonical, hreflang, redirect, 404, area `/admin` (redirect al login,
`noindex, nofollow`, `Disallow`), API escluse, title e description unici,
H1 unici, `alt` presenti, testo inglese scritto in inglese (nessun residuo
italiano nelle 16 pagine inglesi), NAP coerente (telefono uguale in footer,
pagina preventivo, Collaboriamo, JSON-LD; nessun indirizzo inventato),
area servita dichiarata («La mia zona è Roma e provincia. Se la festa è più
lontano, scrivimi e vediamo.»), CTA di preventivo su ogni pagina.

## 3. La pagina «Barman a domicilio Roma»

Esisteva (`/it/barman-a-domicilio-roma`, `/en/private-bartender-rome`) ed è
stata consolidata nella home il 29 novembre: inseguiva la stessa intenzione
della home («barman/bartender a domicilio Roma») con meno contenuto. Oggi
risponde **308 → `/it`** in un salto. **Valutazione**: una pagina separata
avrebbe lo stesso pubblico, la stessa offerta e la stessa area della home,
e farebbe concorrenza alla pagina più forte del sito — una doorway page.
**Non la ricreo.** La home resta la pagina di riferimento per «barman a
domicilio Roma», «bartender a domicilio Roma», «bartender privato Roma» e
«cocktail bar a domicilio Roma»; il servizio prende «servizio cocktail a
domicilio Roma» e «cocktail catering Roma» (I6). Da rivedere solo se
Search Console mostrasse query che la home non copre.

Niente pagine per quartieri o comuni: sarebbero quasi identiche (doorway).

## 4. Piano

| ID | Intervento | Problema | Dove |
|---|---|---|---|
| A1 | Le email escluse dall'offuscamento con i marcatori `<!--email_off-->` che Cloudflare rispetta: footer, Collaboriamo, informativa privacy. Nessuna modifica a Cloudflare necessaria. `seo:check` continua a controllarlo. | C1 | `Footer.tsx`, `PartnersPage.tsx`, `LegalPage.tsx`, nuovo helper |
| A2 | Card social inglese (`og-default-en.jpg`, stesso disegno) usata dalle pagine inglesi finché l'immagine social del pannello è quella predefinita. | I1 | `scripts/make-brand-images.mjs`, `src/lib/seo.ts` |
| A3 | `lastmod` = la data più recente fra l'ultimo salvataggio nel pannello e l'ultima modifica del contenuto fatta nel codice, dichiarata accanto alle pagine. | I2 | `src/app/sitemap.ts`, nuovo `src/lib/revisions.ts` |
| A4 | Numerazione decorativa fuori dal testo dei link e dei titoli (CSS), stessa resa visiva. | I3 | slider, carta (home e pagina) |
| A5 | Un passo naturale dalle pagine di fiducia ai servizi: «Le feste che seguo» in Chi sono, il link all'articolo sulle quantità dalla carta, servizio e feste da Collaboriamo. Stesso stile delle righe di link già presenti. | I4 | `AboutPage.tsx`, `CocktailsPage.tsx`, `PartnersPage.tsx` |
| A6 | Nodo della pagina (`WebPage`, `ContactPage` per il preventivo, `CollectionPage` per il journal) con `isPartOf`, `about`, `mainEntity`, `breadcrumb`; il servizio della home elenca i servizi delle cinque feste; `knowsLanguage` della persona. | I5 | `src/lib/seo.ts`, pagine |
| A7 | Title e description della pagina del servizio su «servizio cocktail a domicilio a Roma» (e «cocktail catering» in inglese), distinti dalla home. | I6 | `page.tsx` |
| — | **Non nel codice**: C2 (formule), M1 (cache delle immagini), M4 (HSTS), M6 (contenuti), recensioni, Google Business Profile, Search Console. | | §9 del report |

Vincoli rispettati in tutto il piano: nessuna modifica a Docker, Cloudflare,
server, database (nessuna migrazione e nessun nuovo passaggio
`content.update`), variabili d'ambiente, autenticazione, pannello, modulo di
richiesta; nessuna dipendenza nuova; nessun URL cambiato; nessun testo
nascosto.
