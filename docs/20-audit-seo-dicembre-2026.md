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

---

# Report

**In sintesi.** Il sito era già tecnicamente in ordine (§1): questo giro
corregge l'unico errore che toccava ogni pagina e rifinisce quello che il
codice poteva ancora dire meglio.

- **Risolti nel codice**: C1 (l'email riscritta da Cloudflare rompeva
  l'idratazione di React su ogni pagina e non si leggeva), I1 (card social
  inglese), I2 (`lastmod` che segue anche le modifiche del codice), I3 (testo
  dei link e dei titoli senza numerazione), I4 (link da Chi sono,
  Collaboriamo e La carta verso servizio, feste e articoli), I5 (nodo della
  pagina nel JSON-LD e servizi delle feste collegati alla home), I6 (title del
  servizio su «servizio cocktail a domicilio a Roma» / «cocktail catering»).
- **Restano al proprietario**: C2 (formule e prezzi di prova riattivati nel
  database, da disattivare o riscrivere nel pannello), la cache delle
  immagini su Cloudflare, foto vere, contenuti per le pagine brevi,
  recensioni, Google Business Profile (§10–§12).
- **Verificato**: typecheck, lint, build, `seo:check` (locale in ordine),
  axe 0 violazioni, 0 overflow, modulo e pannello funzionanti, Lighthouse
  locale 93–96 mobile e 100 desktop con Best practices 100 (§8–§9).

## 5. Problemi risolti e modifiche (Fase 2)

| ID | Problema | Cosa è cambiato | File |
|---|---|---|---|
| A1 | **C1** — email riscritta da Cloudflare, errore React #418 su ogni pagina, indirizzo illeggibile | Ogni indirizzo stampato dal sito sta fra i commenti `<!--email_off-->` e `<!--/email_off-->`, che Cloudflare salta per documentazione: il componente `EmailOff` li scrive in due `span` nascosti ai lati del contenuto, e l'indirizzo resta un normale elemento React. Applicato al footer (tutte le pagine), a Collaboriamo (dove l'indirizzo diventa anche un link `mailto:` cliccabile, come nel footer) e al testo dell'informativa privacy. **Nessuna modifica a Cloudflare.** `seo:check` continua a segnalare un indirizzo riscritto e ora dice dove intervenire. | `src/components/EmailOff.tsx` (nuovo), `Footer.tsx`, `PartnersPage.tsx`, `LegalPage.tsx`, `scripts/seo-check.ts` |
| A2 | **I1** — card social solo in italiano | Nuova `og-default-en.jpg` (1200×630, JPEG, 76 KB), stesso disegno con il testo inglese («The cocktail bar, at your place.», «Private bartender · Rome and province», «free quote»). Le pagine inglesi la usano finché nel pannello resta la card predefinita; anche l'immagine dei `BlogPosting` inglesi. Lo script che genera le card ora rende entrambe le lingue, carica i font dalla stessa origine del sito (prima serviva un server con CORS) e accetta i nomi delle immagini da rigenerare (la card italiana e l'icona non sono state toccate). | `public/images/og/og-default-en.jpg` (nuovo), `src/lib/seo.ts` (`socialCard`), `JournalPages.tsx`, `scripts/make-brand-images.mjs` |
| A3 | **I2** — `lastmod` cieco alle modifiche del codice | `lastmod` delle rotte del codice = la data più recente fra l'ultimo salvataggio nel pannello e la data di revisione dichiarata nel codice (`src/lib/revisions.ts`). Home, servizio, chi sono e collaboriamo: 1° dicembre 2026. Carta e domande restano senza `lastmod` (le loro tabelle non hanno una data di modifica: una data del codice invecchierebbe alla prima modifica nel pannello). | `src/lib/revisions.ts` (nuovo), `src/app/sitemap.ts` |
| A4 | **I3** — numerazione nei link e nei titoli | Slider: «N° 01» e la freccia sono disegnati dal CSS (un contatore e due pseudo-elementi), stessa resa; il testo dei cinque link è il nome della festa. Carta (home e pagina): il numero sta accanto all'`h3`, non dentro; il titolo è il nome del drink. | `OccasionSlider.tsx`, `globals.css`, `HomePage.tsx`, `CocktailsPage.tsx` |
| A5 | **I4** — pagine di fiducia senza passo verso i servizi | Una riga di link, lo stesso componente della pagina del servizio e delle pagine evento (`LinkRow`, estratto dal codice esistente: l'HTML di quelle due pagine non cambia): «Le feste che seguo:» in Chi sono (le cinque feste), «Per saperne di più:» in Collaboriamo (servizio, matrimoni, eventi aziendali), «Prima della festa:» sotto la carta (i due articoli su quantità e open bar). | `src/components/blocks/LinkRow.tsx` (nuovo), `AboutPage.tsx`, `PartnersPage.tsx`, `CocktailsPage.tsx`, `PackagesPage.tsx`, `LandingPageView.tsx`, `dictionary.ts` |
| A6 | **I5** — entità non collegate alle pagine | Nodo della pagina (`#webpage`) con `isPartOf` il sito, `about` l'attività, `inLanguage`, `breadcrumb` e, dove c'è, `mainEntity` il `Service` della pagina: `WebPage` su home, servizio, pagine evento, carta, collaboriamo; `ContactPage` sul preventivo; `CollectionPage` sul journal. Il `Service` della home elenca i cinque servizi delle feste (`hasOfferCatalog`, senza prezzi, con gli stessi `@id` dichiarati dalle loro pagine). Title e description del nodo vengono dalla stessa funzione dei metadata, quindi non possono divergere. **Non aggiunto** `knowsLanguage` alla persona: nessuna pagina dice quali lingue parla Samuele. | `src/lib/seo.ts` (`webPageJsonLd`, `serviceJsonLd`), `src/app/[locale]/[[...slug]]/page.tsx`, `HomePage.tsx`, `LandingPageView.tsx` |
| A7 | **I6** — servizio in competizione con la home | Title e description della pagina del servizio (sotto). La home resta la pagina di «barman a domicilio Roma». | `src/app/[locale]/[[...slug]]/page.tsx` |

Nessuna pagina nuova, nessun URL cambiato, nessun redirect nuovo, nessuna
dipendenza nuova, nessuna migrazione e nessun passaggio `content.update`.

## 6. Metadata aggiornati

| Pagina | Prima | Dopo |
|---|---|---|
| `/it/pacchetti` — title | Come funziona il servizio di barman a domicilio \| Cordiale (58) | **Servizio cocktail a domicilio a Roma \| Cordiale (47)** |
| `/it/pacchetti` — description | Cosa porto io, cosa serve a te, come scegliamo i drink e come si arriva al preventivo per un barman a domicilio a Roma. Gratuito e senza impegno. | **Come funziona il servizio cocktail a domicilio a Roma e provincia: cosa porto io, cosa serve a te, come scegliamo i drink. Preventivo gratuito. (143)** |
| `/en/packages` — title | How my private bartender service works \| Cordiale (49) | **Cocktail catering in Rome: how my service works \| Cordiale (58)** |
| `/en/packages` — description | What I bring, what you provide, how we choose the drinks and how a quote for a private bartender in Rome comes together. Free and no-obligation. | **How my cocktail catering works in Rome and its province: what I bring, what you provide, how we choose the drinks. Free, no-obligation quote. (141)** |
| 16 pagine inglesi — `og:image`, `twitter:image` | `/images/og/og-default.jpg` (testo italiano) | **`/images/og/og-default-en.jpg`** (1200×630) |
| Sitemap — `lastmod` di `/it`, `/en`, servizio, chi sono, collaboriamo | 29 novembre 2026 (ultimo salvataggio nel pannello) | **1° dicembre 2026** |

Tutti gli altri title, description, canonical, hreflang e meta sono rimasti
identici: erano già unici, nelle lunghezze giuste e coerenti con le pagine
(§1). Un title scritto nel pannello (*Pagine → … → SEO*) continua a prevalere
su quelli del codice.

## 7. Dati strutturati (stato dopo le modifiche)

Un grafo con `@id` stabili; ogni riferimento si risolve nella pagina stessa
(`seo:check` lo verifica su tutte le 32 pagine).

| Pagina | Tipi (oltre a `WebSite`, `LocalBusiness`, `Person` su ogni pagina) |
|---|---|
| Home `/it`, `/en` | `Service` (#service) con `hasOfferCatalog` → i 5 `Service` delle feste; **`WebPage`** (#webpage, `mainEntity` → #service) |
| Servizio | `Service` (con `Offer` solo per formule attive con un prezzo: vedi C2), `BreadcrumbList`, **`WebPage`** (`mainEntity` → #service) |
| Pagine evento (5 × 2) | `Service`, `FAQPage` (domande della festa), `BreadcrumbList`, **`WebPage`** (`mainEntity` → #service) |
| Carta, Collaboriamo | `BreadcrumbList`, **`WebPage`** |
| Preventivo | `BreadcrumbList`, **`ContactPage`** |
| Journal | `BreadcrumbList`, **`CollectionPage`** |
| Chi sono | `AboutPage` (`mainEntity` → la persona), `BreadcrumbList` |
| Domande frequenti | `FAQPage` (generali e prezzi), `BreadcrumbList` |
| Articoli | `BlogPosting` (autore la persona; immagine: la card della lingua), `BreadcrumbList` |

Esempio, la home dopo le modifiche (dal sito locale, con l'URL di
produzione al posto di quello locale; il grafo del sito è invariato):

```json
{
  "@type": "Service",
  "@id": "https://cordiale.susyy.org/it#service",
  "name": "Bartender a domicilio a Roma e provincia",
  "provider": { "@id": "https://cordiale.susyy.org/#business" },
  "areaServed": ["Roma (Q220)", "Città metropolitana di Roma Capitale (Q18288160)"],
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "itemListElement": [
      { "@type": "Offer", "itemOffered": { "@type": "Service", "@id": "https://cordiale.susyy.org/it/cocktail-bar-feste-private-roma#service", "name": "Bartender per feste private a Roma", "url": "https://cordiale.susyy.org/it/cocktail-bar-feste-private-roma" } },
      "… matrimoni, diciottesimi, feste di laurea, eventi aziendali"
    ]
  }
}
{
  "@type": "WebPage",
  "@id": "https://cordiale.susyy.org/it#webpage",
  "name": "Barman e cocktail bar a domicilio a Roma | Cordiale",
  "inLanguage": "it",
  "isPartOf": { "@id": "https://cordiale.susyy.org/#website" },
  "about": { "@id": "https://cordiale.susyy.org/#business" },
  "mainEntity": { "@id": "https://cordiale.susyy.org/it#service" }
}
```

(`areaServed` abbreviato qui: nel markup sono un `City` e un
`AdministrativeArea` con il loro `sameAs` Wikidata.)

Nessun indirizzo, nessuna recensione o valutazione, nessun orario, nessun
prezzo inventato. Questi tipi non danno risultati avanzati garantiti
(`LocalBusiness` senza indirizzo non è idoneo, i risultati FAQ sono riservati
a siti governativi e sanitari): servono a far capire a Google chi è
Cordiale, dove lavora e di cosa parla ogni pagina. `BreadcrumbList` è il solo
che può comparire nei risultati.

## 8. Prestazioni

**Cosa è cambiato.** L'unica modifica che tocca le prestazioni è A1: senza la
riscrittura dell'email l'HTML che arriva al browser è quello del server, React
idrata invece di ridisegnare la pagina e la console resta pulita. Misurato in
locale con un proxy che riproduce l'offuscamento di Cloudflare (home, mobile,
due misure per lato):

| Home `/it` attraverso il proxy | Best practices | Errori in console | Lavoro sul thread principale | TBT |
|---|---|---|---|---|
| Marcatori ignorati (= produzione oggi) | 93 | 2 (React #418, CSP) | 1,3 s | 50–80 ms |
| Marcatori rispettati (= dopo il deploy) | **100** | **0** | 1,2 s | 60 ms |

Il guadagno su TBT è dentro il rumore della misura: ridisegnare questa pagina
costa poco. Il guadagno vero è la correttezza (Best practices, console,
indirizzo leggibile anche senza JavaScript). Il proxy rallenta allo stesso
modo i due lati (bufferizza l'HTML), quindi i valori assoluti di LCP qui non
contano.

**Lighthouse 12.8.2 sul sito locale dopo le modifiche** (build di
produzione, throttling simulato; senza la rete reale e senza Cloudflare, quindi
confrontabile solo con sé stesso):

| Pagina | Formato | Prestazioni | Accessibilità | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| `/it` | mobile | 93 | 100 | 100 | 100 | 3,2 s | 50 ms | 0 |
| `/en` | mobile | 93 | 100 | 100 | 100 | 3,2 s | 80 ms | 0 |
| `/it/pacchetti` | mobile | 95 | 100 | 100 | 100 | 2,8 s | 80 ms | 0 |
| `/it/cocktail-bar-feste-private-roma` | mobile | 95 | 100 | 100 | 100 | 2,9 s | 80 ms | 0 |
| `/it/richiedi-preventivo` | mobile | 96 | 100 | 100 | 100 | 2,7 s | 90 ms | 0 |
| `/it/chi-siamo` | mobile | 95 | 100 | 100 | 100 | 2,8 s | 80 ms | 0 |
| `/it` | desktop | 100 | 100 | 100 | 100 | 0,7 s | 0 ms | 0 |

**Cosa non è cambiato, e perché.**

- *Immagini.* Già AVIF/WebP, `sizes` su ogni immagine, `priority` e
  `fetchpriority="high"` solo sull'immagine principale (nessun lazy loading su
  di essa), lazy loading sulle altre, dimensioni dichiarate (CLS 0). Il collo
  di bottiglia online è la consegna: `/_next/image` non è in cache su
  Cloudflare (M1). Si risolve con una regola di cache su Cloudflare (§11), non
  nel codice.
- *Apertura della home.* La foto non entra in dissolvenza (si alza un velo
  sopra di essa) proprio per non ritardare l'LCP; in locale il ritardo di
  rendering dell'LCP viene dall'esecuzione del JavaScript con la CPU
  rallentata 4×, non dalle animazioni.
- *Font.* Due file precaricati su ogni pagina (66 KB), il corsivo solo in home;
  `font-display: swap` con font di riserva tarati: CLS 0.
- *JavaScript.* 103 KB condivisi, nessuna libreria in più; i 12–22 KB di
  polyfill segnalati sono di Next.js (M3).
- *bfcache.* Disattivata da `Cache-Control: no-store`, conseguenza della CSP con
  nonce (M2): una scelta di sicurezza, lasciata.

## 9. Test eseguiti

Tutti eseguiti davvero, in questo ambiente, sulla build di produzione locale
(PostgreSQL con i dati di seed) salvo dove è scritto «online».

| Test | Risultato |
|---|---|
| `npm run typecheck` | ok |
| `npm run lint` | ok, 0 avvisi |
| `npm run build` | ok; JavaScript condiviso 103 kB, come prima |
| `npm run build:scripts` (script del container) | ok |
| `npm run seo:check` sul sito locale | **in ordine**: 32 URL della sitemap, 48 link interni; title ≤ 60, description 120–155, un H1, canonical, hreflang reciproci e uguali alla sitemap, JSON-LD con tipi attesi e ogni `@id` risolto, nessuna FAQ marcata due volte, redirect in un salto, 404 con `noindex`, robots.txt |
| `npm run seo:check` **online** (prima delle modifiche) | 1 problema: email offuscata su 32 pagine (C1) |
| Metadata | Title e description nuovi del servizio nelle lunghezze giuste; `og:image` e `twitter:image` inglesi = `og-default-en.jpg` 1200×630 su tutte le pagine inglesi provate (7), italiane invariate |
| Sitemap | 32 URL, `lastmod` 1° dicembre 2026 su home, servizio, chi sono, collaboriamo (IT ed EN); il resto invariato |
| robots.txt | Invariato (`Allow: /`, `Disallow: /admin`, `Disallow: /api`, `Sitemap`) |
| Canonical e hreflang | Invariati e verificati da `seo:check` su tutte le pagine |
| JSON-LD | Valido su tutte le pagine; nuovi nodi controllati uno per uno (§7) |
| Testo dei link e dei titoli | Home: i cinque link dello slider hanno come testo «Feste private», «Matrimoni», «Diciottesimi», «Feste di laurea», «Eventi aziendali»; carta: `h3` = «Negroni», «Americano»… |
| Correzione dell'email (simulazione di Cloudflare) | Marcatori ignorati: React #418 su 4 pagine su 4 provate; marcatori rispettati: 0 indirizzi riscritti, 0 errori su 6 pagine (home, Collaboriamo IT/EN, servizio, privacy, matrimoni) |
| Scorrimento orizzontale | 0 su 324 combinazioni (36 pagine × 9 larghezze, 320 → 1440 px) |
| Pulsanti su due righe | 0 su 1556 (36 pagine × 8 larghezze) |
| axe-core (WCAG 2.0/2.1/2.2 A e AA) | 0 violazioni: 36 pagine × telefono/desktop × chiaro/scuro; 0 anche con il menu del telefono aperto |
| Struttura | Un `h1` e nessun livello saltato su 36 pagine (anche con il numero fuori dagli `h3`); tutte le immagini con `alt`; 69 fermate di tastiera sulla home, tutte con anello visibile |
| Mobile | Slider a 375 e 1440 px: nessun nome tagliato, frecce fino in fondo; schermate di slider, carta (375 px), chi sono e collaboriamo (1440 px) controllate a vista |
| Modulo di richiesta | Inviato davvero in tre passaggi su un telefono emulato: pagina di conferma con il riferimento, richiesta ritrovata nel pannello, poi cancellata dal database locale |
| Pannello `/admin` | Login, Richieste, Testi e contatti, Media, SEO, Pagine, Sezioni, Account: tutti 200 |
| Lighthouse | Online prima (§1) e in locale dopo (§8) |

**Non eseguibili da qui**: Rich Results Test e Schema Markup Validator
(vogliono un URL pubblico con le modifiche già online), Search Console,
PageSpeed Insights sul sito aggiornato, l'effetto reale dei marcatori
`email_off` dietro il Cloudflare vero (verificato con una simulazione fedele
alla documentazione di Cloudflare: va confermato dopo il deploy, §12).

## 10. Problemi ancora presenti

| # | Problema | Perché resta | Chi |
|---|---|---|---|
| **C2** | Formule e prezzi di prova sulla pagina del servizio, in contraddizione con il resto del sito e nei dati strutturati | Sono righe del database: il codice non le scrive e le mostra solo se attive. Toccarle vorrebbe dire modificare il database. | Proprietario: *Pannello → Pacchetti* — disattivarle, oppure riscriverle con l'offerta vera (cosa porti, prezzi veri). Se si disattivano, la sezione sparisce da sola e con lei le `Offer` nei dati strutturati. |
| M1 | Immagini non in cache su Cloudflare | Configurazione di Cloudflare | Proprietario (§11) |
| M4 | HSTS `max-age=0` | Variabile d'ambiente | Proprietario |
| M5 | Foto dell'apertura poco nitida al telefono (16:9 ritagliata in verticale) | Più nitidezza = più byte = LCP peggiore; da rifare con una foto vera, verticale | Proprietario, con le foto vere |
| M6 | Collaboriamo (~110 parole), preventivo, indice del journal, chi sono restano brevi | Servirebbero informazioni vere (con chi lavori, che eventi, che numeri), non testo di riempimento | Proprietario |
| — | Foto temporanee (stock) ovunque | Servono foto vere, con il consenso delle persone riconoscibili | Proprietario |
| — | Nessuna recensione | Vanno raccolte dopo gli eventi veri; mai marcate dal sito stesso | Proprietario |
| — | Zone precise e prezzi non pubblicati | Non vanno inventati | Proprietario |
| — | Google Business Profile | Le regole di Google sulle attività con alcol senza sede aperta al pubblico ([`08`](08-google-business-profile.md), §8.1) | Proprietario |

## 11. Azioni fuori dal repository

**Proprietario, sul sito (pannello)**

1. **Le formule della pagina del servizio (C2)** — *Pannello → Pacchetti*:
   se non sono la tua offerta, disattivale (la sezione «Le formule» e le
   `Offer` nei dati strutturati spariscono da sole); se vuoi pubblicare dei
   prezzi, riscrivile con quello che porti davvero. È la correzione più
   importante che resta.
2. Foto vere al posto di quelle temporanee, a partire dall'apertura (meglio
   verticale per il telefono, M5) e dalle pagine evento.
3. Informazioni vere per le pagine brevi (M6): con chi lavori come
   professionista, che eventi segui, quanti ospiti al massimo, le zone.

**Cloudflare** (nessuna modifica fatta: solo da verificare o decidere)

1. *Scrape Shield → Email Address Obfuscation*: dopo il deploy le pagine sono
   corrette anche con l'opzione accesa (A1), ma **conviene spegnerla**: non
   protegge l'indirizzo (è già in chiaro nei dati strutturati e nei dati
   della pagina) e un indirizzo futuro stampato senza `<EmailOff>`
   tornerebbe a rompere la pagina.
2. *Cache delle immagini (M1)*: `/_next/image` oggi non è in cache
   (`cf-cache-status: DYNAMIC`). Una *Cache Rule* («URI path starts with
   `/_next/image`» → *Eligible for cache*, TTL dall'origine: 1 giorno)
   porterebbe le immagini vicino a chi visita. **Attenzione**: Next sceglie
   AVIF o WebP dall'header `Accept`, e la chiave di cache di Cloudflare non lo
   distingue (sui piani non Enterprise): un browser senza AVIF potrebbe
   ricevere un AVIF. Oggi riguarda solo browser vecchi (Safari < 16); se si
   vuole la regola senza rischi, il sito può servire solo WebP
   (`images.formats` in `next.config.ts`, file un po' più pesanti). Decisione
   da prendere insieme, non applicata.
3. *Security → Bots*: Cloudflare inserisce in ogni pagina lo script delle
   *JavaScript detections*. Verificare che i bot verificati (Googlebot,
   Bingbot) siano ammessi e che negli *Security Events* non compaiano
   richieste di Googlebot bloccate o sfidate.
4. `https://susyy.org` risponde ancora **522** dopo 20 secondi (verificato
   oggi): non tocca `cordiale.susyy.org`, ma è il dominio padre (§11.6 di
   [`15`](15-seo-audit-e-report.md)).
5. HSTS (M4): oggi `max-age=0`. Si attiva con `HSTS_MAX_AGE` sul server o
   dal pannello di Cloudflare; non è un fattore di posizionamento, ed è un
   impegno difficile da annullare: da decidere con calma.

## 12. Google Search Console e controlli dopo la pubblicazione

Nessun accesso a Search Console da qui: niente è stato fatto sulla
piattaforma.

- **Sitemap**: l'indirizzo non cambia (`https://cordiale.susyy.org/sitemap.xml`)
  e Google la rilegge da solo. **Non è obbligatorio reinviarla**; reinviarla
  una volta dopo il deploy (*Sitemap* → invia di nuovo lo stesso indirizzo)
  aiuta Google a notare i `lastmod` nuovi di 8 URL.
- **Richiesta di indicizzazione** (*Controllo URL* → *Richiedi
  indicizzazione*), in quest'ordine, dopo il deploy:
  1. `https://cordiale.susyy.org/it/pacchetti` e `https://cordiale.susyy.org/en/packages` (title e description nuovi);
  2. `https://cordiale.susyy.org/it` e `https://cordiale.susyy.org/en` (home cambiata il 1° dicembre, dati strutturati nuovi);
  3. `https://cordiale.susyy.org/it/chi-siamo`, `https://cordiale.susyy.org/it/collaboriamo`, `https://cordiale.susyy.org/it/cocktail` (nuovi link interni).
  Le altre pagine non servono: Google le ripassa da sé. La quota è di circa
  una decina di richieste al giorno.
- **Modifiche manuali in Search Console**: nessuna obbligatoria. Da guardare:
  *Pagine* (gli indirizzi ritirati devono risultare «Pagina con
  reindirizzamento», nessun «Duplicato senza URL canonico»), *Miglioramenti →
  Breadcrumb* (elementi validi), più avanti *Core Web Vitals* (servono
  visite). Se non è già fatto: Bing Webmaster Tools importando la proprietà
  da Search Console.
- **Cloudflare**: i punti del §11, in particolare l'offuscamento delle email.
- **Dopo la pubblicazione**, in quest'ordine:
  1. `BASE_URL=https://cordiale.susyy.org npm run seo:check` → deve dire
     «tutto in ordine». È il test che conferma che Cloudflare rispetta i
     marcatori: se segnala ancora l'email, spegnere l'opzione (§11).
  2. Una pagina qualsiasi nel browser: nel footer l'indirizzo si legge, la
     console non mostra errori (niente «React error #418»).
  3. *Rich Results Test* su `/it`, `/it/cocktail-bar-matrimonio-roma` e un
     articolo; *Schema Markup Validator* su `/it` (il grafo completo).
  4. Anteprime: *Sharing Debugger* di Facebook su `/en` e `/it` («Scrape
     again»), per aggiornare la card in cache; WhatsApp aggiorna le sue
     anteprime da solo, con qualche giorno di ritardo.
  5. PageSpeed Insights su `/it` (mobile): Best practices attesa 100.
  6. *Controllo URL* → *Testa URL live* su `/it`: HTML visualizzato completo,
     nessun errore della pagina.

Nessuna garanzia di posizionamento: queste correzioni rendono il sito più
pulito e più chiaro per Google; la posizione sulle ricerche commerciali di
Roma dipenderà soprattutto da segnali esterni (recensioni vere, profili,
link da location e planner) e dal tempo.
