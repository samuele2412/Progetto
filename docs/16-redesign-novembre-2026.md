# 16 — Redesign, menu del telefono, SEO e prestazioni (30 novembre 2026)

> Aggiornamento: lo stesso giorno, nella seconda parte del lavoro, la home è
> stata ricomposta su una scala unica di spaziature e la **pagina Galleria è
> stata eliminata** (redirect 308 alla home): vedi
> [`17-restyling-home.md`](17-restyling-home.md). Dove questo documento cita
> la galleria, descrive il sito com'era prima.

Lavoro fatto sul branch `ccr-6a378cb3-8yq1xf`, a partire dal brief «Complete
website transformation». Le regole di voce e contenuto restano quelle di
[`13-brand-voice.md`](13-brand-voice.md): nessun dato, recensione, prezzo o
esperienza inventati. Le regole del design system sono aggiornate in
[`04-design-system.md`](04-design-system.md).

- **Fonti**: lettura del codice; sito avviato in locale (PostgreSQL 16, dati
  di seed, build di produzione); la versione di partenza (`c6a966a`) avviata
  in parallelo sulla stessa macchina per ogni confronto; ricerche sul web
  (solo letture) per le SERP del §7.4.
- **Nessuna promessa di posizionamento.** Il documento descrive cosa rende il
  sito più chiaro, più veloce e più facile da leggere per Google, non dove
  comparirà.

## 0. Sintesi

1. **Menu del telefono riprogettato da zero**: notte a tutto schermo che si
   apre come un cerchio dal pulsante, le quattro pagine grandi con una riga
   che dice cosa c'è, le feste come pillole, la lingua per esteso e il
   pulsante del preventivo sempre in fondo allo schermo. Blocco dello
   scorrimento che regge anche su iOS, `inert`, `Esc`, focus, chiusura su
   ogni link e al passaggio a desktop: 24 controlli automatici superati.
2. **Il tema scuro ha un ritmo**: una fascia avorio (`.tone-day`) tra le
   fasce nere, la grana sulle superfici notturne, il nome a tutta larghezza
   in fondo a ogni pagina, un nastro delle occasioni e un sigillo che si
   muovono solo con lo scorrimento.
3. **Le pagine interne non sono più testo su nero**: apertura a due colonne
   con la luce di una lampada e, dove c'è, la foto; pagine feste e articoli
   con indice e pulsante a lato; carta e cocktail impaginati come un menu da
   bar stampato; domande frequenti e cocktail divisi in capitoli.
4. **Mobile**: la foto dell'apertura è finalmente visibile; il modulo del
   preventivo comincia nella prima schermata; nessuno scorrimento orizzontale
   su 15 pagine × 9 larghezze.
5. **SEO**: la base tecnica del 29 novembre era già solida e resta intatta
   (`seo:check` passa su 32 pagine e 50 link). Aggiunti: ancore sui titoli e
   indici «In questa pagina», autore e date visibili negli articoli, foto con
   `alt` vero sulle pagine feste, link alle feste in ogni pagina. Nessun dato
   inventato; le osservazioni sulle SERP sono al §7.4.
6. **Prestazioni pari alla partenza**: stessi 103 kB di JavaScript condiviso;
   desktop 100; telefono 90–96 contro 91–98, con la foto nuova nelle pagine
   interne che costa 16–20 KiB. Due difetti trovati e corretti strada facendo
   (§8): il corsivo che si scaricava su ogni pagina e l'LCP della home che
   ricadeva su un testo.
7. **Accessibilità**: zero violazioni axe (WCAG 2.2 AA) su 16 pagine, due
   temi, telefono e desktop, più il menu aperto; testo sopra la foto ≥ 7,9:1.
8. **Resta al proprietario**: foto vere, contatti veri, prezzi, Search
   Console, deploy (§11).

---

## 1. Audit

### 1.1 Cosa c'era

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind v4 · PostgreSQL ·
Drizzle; un solo catch-all `src/app/[locale]/[[...slug]]/page.tsx` per pagine
del codice, pagine feste, pagine del Page Builder e articoli; testi nel
database, modificabili dal pannello; CSP con nonce; due temi via cookie;
documentazione ampia (`docs/01`–`15`). Il lavoro SEO del 29 novembre
(`docs/15`) aveva sistemato hreflang, canonical, sitemap, robots, dati
strutturati come grafo, title e description, contenuti delle pagine feste, e
aggiunto `npm run seo:check`.

### 1.2 Cosa non andava

| # | Area | Problema | Evidenza |
|---|---|---|---|
| D1 | Menu del telefono | Quattro voci e un pulsante su fondo pieno, senza gerarchia né carattere; nessuna strada verso le feste, la galleria o il journal; la voce della pagina attuale non lo chiudeva | Schermate 390×664; `pathname` invariato non chiudeva il menu |
| D2 | Tema scuro | Tutte le fasce tra `#0f0e0c` e `#1d1915`: il ritmo editoriale del tema chiaro spariva | Schermate a pagina intera, i due temi a confronto |
| D3 | Apertura al telefono | Il blocco di testo (circa 600 px) era più alto dello spazio lasciato alla foto: della foto si vedevano 128 px sotto l'intestazione | Schermata iPhone 13 |
| D4 | Pagine interne | Testo su nero, nessuna immagine; nelle pagine feste la colonna destra vuota (il riquadro c'era solo con formule attive, oggi nessuna) | Schermate desktop |
| D5 | Modulo al telefono | L'apertura occupava 490 px: la prima domanda era sotto la piega | Schermata iPhone 13 |
| D6 | Console | Ogni pagina segnalava un errore di idratazione React in sviluppo | Il `nonce` degli script JSON-LD, che il browser nasconde dopo la lettura |
| D7 | Articoli | Autore non visibile (solo nei dati strutturati), nessun indice in articoli da 450–530 parole | Pagina articolo |

---

## 2. Direzione creativa

**«Il bar a fine serata, stampato su carta.»** Il sito era già editoriale
(Cormorant e DM Sans, champagne come dettaglio, numeri romani): il redesign
non cambia palette né font — vengono dal brief del proprietario — ma dà al
tema scuro la profondità e il ritmo che aveva solo il chiaro, e aggiunge
pochi segni riconoscibili, tutti disegnati e nessuno fotografico:

- **la luce**: una lampada calda in alto (`.page-glow`, la luce del menu);
- **la materia**: la grana sulle superfici notturne;
- **la carta da bar**: «N° 01», puntini guida, ingredienti;
- **il sigillo**: un timbro con il calice, che ruota con la pagina;
- **il nastro**: le feste in corsivo grande, che scorrono con la pagina;
- **il nome**: «Cordiale» largo quanto la pagina, l'ultima cosa di ogni
  pagina, come la testata di una rivista letta dal retro.

Il movimento resta quello delle regole esistenti (§4.7 di `docs/04`), con
una sola aggiunta: le animazioni legate allo scorrimento, che per costruzione
non si muovono da sole.

---

## 3. Menu del telefono

Specifica completa in `docs/04`, §4.5 («Pulsante del menu», «Menu del
telefono»). Codice: `src/components/site/Header.tsx`, stili in
`src/app/globals.css` («Header», «Phone menu»).

| Prima | Dopo |
|---|---|
| Icona con due linee | «Menu» + due linee che diventano una croce; «Chiudi» quando è aperto |
| Pannello pieno che scende di 8 px | Cerchio che cresce dal pulsante (0,9 s) e si richiude dentro di lui (0,6 s); le pagine salgono da una maschera |
| 4 voci | 4 voci con numero, una riga di descrizione e freccia; la pagina attuale in oro con un punto |
| — | Le feste come pillole («Per quale festa») |
| — | Galleria, Collaboriamo, Journal (e le pagine del pannello) |
| «IT / EN» | «Italiano / English» in una coppia di pillole |
| Pulsante in fondo alla lista | Pulsante fissato al bordo dello schermo, WhatsApp se impostato, disponibilità |
| `overflow: hidden` sul `body` | Blocco su `<html>` (regge su iOS), compensazione della barra di scorrimento, `overscroll-behavior: contain` |
| Restava aperto cliccando la pagina attuale | Si chiude su qualsiasi link e al passaggio a ≥ 1024 px |

**Controlli automatici (24/24)**: stati e nomi accessibili chiuso/aperto;
`inert` sul resto della pagina; pagina ferma sotto il menu; pagina attuale
marcata; il `Tab` non esce mai da barra e menu (25 tabulazioni); `Esc` chiude,
rimette il focus sul pulsante, toglie `inert`, sblocca e conserva la
posizione; il link della pagina attuale chiude; la navigazione chiude e
arriva; il cambio lingua dal menu porta alla pagina gemella; il passaggio a
desktop chiude e sblocca; su iPhone SE (320×568) il pulsante è nella prima
schermata e non c'è scorrimento orizzontale; con «riduci movimento» il menu
appare senza animazione.

---

## 4. Pagine

| Pagina | Cosa è cambiato |
|---|---|
| **Home** | Apertura al telefono con la foto in alto (§6); sigillo sopra la foto da 1280 px; fascia avorio per le occasioni con il nastro delle feste; «La carta» con grana e cocktail come menu stampato; contatto finale con grana. Testi, ordine delle sezioni e modulo rapido invariati. |
| **Pagine feste** (5 × 2 lingue) | Apertura a due colonne con la foto del tipo di evento (temporanea, già nella libreria, `alt` della libreria); al telefono i punti chiave subito dopo l'apertura; da desktop colonna laterale con «In questa pagina» e «In breve» + pulsante che porta il tipo di evento; domande su fascia propria, titolo a sinistra. |
| **Il servizio** | Apertura con foto e pulsante; «Cosa porto / Cosa serve / Come scegliamo» numerati N° 01–03; «Quanto costa» su fascia avorio, in Cormorant grande. |
| **Chi sono** | Il ritratto accanto a «Sono Samuele.», con le prime righe della storia come apertura; la sua frase sui drink come citazione; formazione numerata; «Come lavoro» su fascia avorio. |
| **Cocktail** | Capitoli I–III fissi a sinistra con il conteggio; drink come menu stampato (N°, nome, puntini, ingredienti, una riga). |
| **Domande frequenti** | Temi come pillole in apertura; un capitolo per tema (numero, nome, conteggio, link alla pagina della festa) fisso a sinistra, domande a destra. |
| **Articoli** | Autore visibile, date in `<time>` («Aggiornato il» solo se cambiato dopo l'uscita); indice e pulsante a lato da desktop; journal numerato. |
| **Preventivo** | Apertura compatta al telefono (`variant="form"`): la prima domanda e le prime scelte nella prima schermata. |
| **Tutte** | Luce calda nell'apertura; occhielli a capo al punto anche nelle pagine interne (§8.3); footer con il nome a tutta larghezza. |

Invariati: galleria, collaboriamo, conferma, 404, privacy e cookie (salvo
apertura e footer comuni), il pannello, il modulo, le API.

---

## 5. Design system — cosa si aggiunge

In `docs/04`, §4.5 e §4.7: `.tone-day`, `.grain`, `Ribbon`, `Seal`
(`src/components/blocks/Ornaments.tsx`), `.bar-list` / `.bar-row` /
`.bar-no`, `.page-glow`, `.toc`, `.wordmark-mega`, `.header-surface`,
`.menu-toggle`, `.site-menu`, `.menu-chip`, `.lang-pills`, `PageHero` con foto
e `variant="form"`, `LanguageSwitcher` con `variant="full"`. Nessuna libreria,
nessun font, nessuna immagine nuova: i segni sono SVG in linea e CSS.

---

## 6. Mobile

- **Apertura della home**: il testo parte da `max(9rem, 30svh)` e porta il
  suo velo; la foto resta visibile nella parte alta; titolo, frase e
  pulsante nella prima schermata da 320×568 in su.
- **Modulo**: prima domanda nella prima schermata (iPhone 13).
- **Menu**: §3.
- **Nessuno scorrimento orizzontale**: 15 pagine a 320, 360, 390, 430, 768,
  1024, 1280, 1440 e 1920 px (135 combinazioni).
- **Occhielli**: nessuna riga che si ricompone all'arrivo del font, 54
  combinazioni di larghezza, lingua e pagina (§8.3).
- **Indici e «In breve»** solo da desktop: al telefono i punti chiave stanno
  dopo l'apertura e il pulsante nella barra in basso, che già si fa da parte
  vicino ai pulsanti della pagina (`data-cta-zone` anche nell'apertura del
  servizio).

---

## 7. SEO

### 7.1 Tecnica: verificata, non toccata dove era già giusta

`npm run seo:check` sulla build finale: **32 pagine in sitemap, 50 link
interni, nessun problema** (stato 200, un H1, title e description unici e
della lunghezza giusta, canonical, hreflang reciproci e uguali alla sitemap,
dati strutturati validi e senza FAQ doppie, nessun segnaposto, nessun link
verso redirect o 404, `alt`, redirect delle pagine consolidate, 404,
robots.txt). Più un controllo nuovo su tutte le 32 pagine: un solo H1,
**nessun salto nella gerarchia dei titoli**, nessun `id` duplicato, tutte le
immagini con `alt`.

Title, description, canonical, hreflang, sitemap, robots, redirect e grafo
JSON-LD sono quelli del lavoro del 29 novembre e non cambiano: erano corretti
e verificati (`docs/15`). Gli URL non cambiano.

### 7.2 On-page e semantica: cosa si aggiunge

- **Ancore sui titoli `##`** delle pagine feste e degli articoli
  (`markdownHeadings`, `renderMarkdown(…, { headingIds: true })`) e un indice
  «In questa pagina»: link interni alla pagina che Google può mostrare come
  salti nei risultati, e un orientamento per chi legge. Le ancore sono
  facoltative: le sezioni del Page Builder non le hanno, così due blocchi
  sulla stessa pagina non possono dare due `id` uguali.
- **Autore e date visibili** negli articoli (`<time datetime>`): gli stessi
  fatti di `BlogPosting` (autore `Person`, `datePublished`, `dateModified`),
  ora anche in pagina.
- **Immagini sulle pagine feste** con l'`alt` scritto per quella foto nella
  libreria (es. «Mojito appena preparato sul bancone di un bar»), non il
  titolo della pagina, che direbbe che la foto mostra quella festa. Le foto
  stock restano fuori dai dati strutturati, come deciso il 29 novembre.
- **Link interni**: le cinque pagine feste e galleria, collaboriamo e
  journal sono ora nel menu del telefono di ogni pagina, oltre che nel
  footer. Le pagine feste hanno un secondo pulsante (a lato) che porta il tipo
  di evento nel modulo.
- **HTML semantico**: la citazione di Chi sono è un `<figure>` con
  `<blockquote>`; gli indici sono `<nav>` con un nome; i segni decorativi
  (nastro, sigillo, nome nel footer) sono `aria-hidden` e non sono titoli.

### 7.3 Cosa non ho fatto, e perché

- **Nessuna pagina nuova** (villa e terrazza, addii al nubilato, Natale): il
  29 novembre sono state lasciate alla conferma del proprietario (`docs/15`,
  §1, domanda 18) e servono informazioni vere.
- **Nessun volume di ricerca o difficoltà**: senza Search Console, Keyword
  Planner o uno strumento a pagamento non ho dati veri da riportare. La
  mappa keyword → URL resta quella di `docs/05` e `docs/15` §6.
- **Nessun breadcrumb visibile**: era una scelta lasciata al proprietario
  (`docs/15`, §1, domanda 19).

### 7.4 Le SERP osservate (30 novembre 2026)

Tre ricerche, lette e non misurate: dicono che tipo di pagine Google mostra,
non quanto sono cercate.

| Query | Cosa compare | Cosa ne segue |
|---|---|---|
| barman a domicilio Roma | Marketplace di preventivi (Cronoshare), schede di fornitori su Matrimonio.com, pochi siti di singoli professionisti | Intento commerciale: si confrontano fornitori. Le directory sono un canale di citazioni (vedi `docs/15`, §11.4) |
| barman per festa privata Roma prezzi | Marketplace con fasce di prezzo raccolte dagli annunci (ProntoPro, Cronoshare), nessun listino romano pubblicato | Il prezzo è la domanda: l'articolo sui costi e «Quanto costa» rispondono senza cifre finché i prezzi non ci sono |
| bartender per festa 18 anni Roma cocktail analcolici | Fornitori che citano gli analcolici e la regola sui minorenni | La pagina dei diciottesimi copre già entrambi i temi |

Fonti: [Cronoshare, barman a Roma](https://www.cronoshare.it/servizi/barman/roma/zagarolo) ·
[Cronoshare, barman](https://www.cronoshare.it/servizi/barman) ·
[ProntoPro, costi](https://prontopro.it/costi-prezzi/barista_112592) ·
[Matrimonio.com, Barman Express](https://www.matrimonio.com/proposte-originali/barmanexpress--e317770) ·
[Matrimonio.com, Cocktail Lab](https://www.matrimonio.com/proposte-originali/cocktail-lab--e440013) ·
[Matrimonio.com, Barbanera](https://www.matrimonio.com/proposte-originali/barbanera-bartender--e174374).

I concorrenti in quelle pagine promettono bancone, vetro e divise: cose che
il sito, per scelta (`docs/13`), dice apertamente di non offrire oggi. È un
motivo in più per avere presto foto vere e le prime recensioni vere.

---

## 8. Prestazioni

### 8.1 Misure

Lighthouse 12.8.2, build di produzione in locale, la versione di partenza
sulla stessa macchina, misure alternate (due per parte), telefono con rete e
CPU simulate. La macchina è rumorosa (TBT tra 70 e 280 ms per la stessa
pagina): contano i confronti.

| Pagina | Partenza | Nuova | LCP partenza → nuova | Peso |
|---|---|---|---|---|
| Home | 91–93 | 90–91 | 3,2 → 3,3 s | 374 → 373 KiB |
| Matrimoni | 96 | 93–96 | 2,6–2,7 → 2,3–2,9 s | 251 → 271 KiB |
| Il servizio | 96–98 | 92–95 | 2,2–2,3 → 2,9 s | 248 → 264 KiB |
| Preventivo | 92–95 | 90–95 | 2,7 → 2,7–2,8 s | 246 → 243 KiB |
| Home, desktop | 100 | 100 | 0,8 → 0,7 s | 407 → 411 KiB |
| Matrimoni, desktop | — | 100 | 0,7 s | 273 KiB |

Accessibilità, buone pratiche e SEO **100 in ogni misura**; **CLS 0**
ovunque; JavaScript condiviso **103 kB come prima**.

Il servizio e le pagine feste hanno ora una foto nell'apertura (16–20 KiB in
AVIF), che diventa l'elemento più grande: nella simulazione su rete lenta
l'LCP passa da quello del titolo a quello della foto, tra 0,3 e 0,6 s in più,
punteggi tra 92 e 96. È il prezzo di una pagina che non è più solo testo; il
desktop resta a 100 con LCP 0,7 s.

### 8.2 Due difetti trovati e corretti durante le misure

- **Il corsivo su ogni pagina.** I numeri nuovi in corsivo (menu, indici,
  capitoli) facevano scaricare `cormorant-italic-latin.woff2` (39 KB) su ogni
  pagina, anche dal menu nascosto, contro la regola di `docs/04` §4.9.
  Corretto: fuori dalla home tutto è in tondo; le pagine interne tornano a
  due soli font (Chi sono: 269 KiB contro 271 della partenza, pur con il
  ritratto in apertura).
- **L'LCP della home su un testo.** Al telefono la foto dell'apertura copriva
  tutta la finestra, e Chrome esclude dall'LCP le immagini a tutto schermo
  (le tratta come sfondi): la misura ricadeva sul nome nell'intestazione, con
  2,7 s di attesa del font. Lo strato della foto ora si ferma all'84% dello
  schermo, sotto il velo del testo: la foto torna l'elemento misurato.

### 8.3 Stabilità

Gli occhielli con il punto («Bartender privato · Roma e provincia») vanno a
capo al punto sotto i 640 px anche nelle pagine interne. Misurate col font di
riserva, le due parti stanno su una riga solo da 386 px (italiano) e 403 px
(inglese), col font vero da 353 e 365: lasciate alla larghezza, a 375–440 px
andavano a capo prima dell'arrivo del font e non dopo. Verificato su 54
combinazioni: stessa altezza con il font vero e con quello di riserva.

---

## 9. Accessibilità

- **axe-core 4.10, regole WCAG 2.0/2.1/2.2 A e AA**: 16 pagine (home IT/EN,
  servizio, cocktail, chi sono, FAQ, due feste IT e una EN, journal,
  articolo, preventivo, galleria, collaboriamo, privacy, 404) × tema scuro e
  chiaro × telefono e desktop, con le sezioni differite dipinte; più il menu
  aperto nei due temi: **0 violazioni**.
- **Testo sopra la foto** (axe non lo misura): colore della riga contro il
  pixel più chiaro (99° percentile) della foto velata dietro le lettere.
  Telefono (iPhone 13, SE, Pixel 7): occhiello 10,1:1, titolo 15,2:1, frase
  12,8:1, fatti 13,5:1. Desktop: occhiello 7,9:1, titolo 15:1 (solo pixel
  dei glifi), frase 10,1:1. La grana costa circa un decimo (titolo 16,6 → 15).
- **Tastiera**: skip link primo nel `Tab` e focus su `<main>`; menu (§3);
  indici con ancore che arrivano sotto l'intestazione (`scroll-padding`).
- **Movimento**: nastro e sigillo legati allo scorrimento, mai da soli
  (WCAG 2.2.2); con «riduci movimento» fermi; menu senza animazione.
- **Bersagli**: pillole e voci del menu ≥ 44 px; lingua 46 px.

---

## 10. Codice

- **Nuovi**: `src/components/blocks/Ornaments.tsx` (`Ribbon`, `Seal`,
  `Spark`); `getMediaAlt` e `getEventTypeBySlug` in `src/lib/queries.ts`;
  `markdownHeadings` e l'opzione `headingIds` in `src/lib/markdown.ts`; il
  gruppo `menu` e le voci `onThisPage`, `inShort`, `updated` in
  `src/lib/dictionary.ts`.
- **Riscritti**: `Header.tsx` (menu), `PageHero.tsx`, impaginazione di
  `LandingPageView`, `AboutPage`, `CocktailsPage`, `FaqPage`, articolo in
  `JournalPages`.
- **Corretto**: `JsonLd.tsx` con `suppressHydrationWarning` (D6): il browser
  nasconde il `nonce` dopo la lettura e React in sviluppo segnalava ogni
  blocco come differenza; console pulita.
- **Nessuna dipendenza nuova**, nessuna modifica a CSP, autenticazione,
  API, schema del database, migrazioni, pannello, `content-update`.
- `npm run typecheck`, `npm run lint`, `npm run build`: puliti.

---

## 11. Test eseguiti

| Test | Esito |
|---|---|
| Menu del telefono, comportamento | 24/24 |
| Conversione: modulo rapido in home → modulo in tre passi → invio reale (201) → conferma con riferimento; provenienza UTM salvata; indice e pulsante a lato; skip link; intestazione | 14/14 |
| `npm run seo:check` | 32 pagine, 50 link, 0 problemi |
| Titoli, `id`, `alt` su tutte le pagine della sitemap | 32/32 |
| axe WCAG 2.2 AA | 0 violazioni (64 combinazioni + menu) |
| Contrasto sopra la foto | minimo 7,9:1 |
| Scorrimento orizzontale | 0 su 135 combinazioni |
| Occhielli col font di riserva | 54/54 senza salti di riga |
| Console | nessun errore né avviso |
| Lighthouse | §8.1 |

---

## 12. Cosa resta al proprietario

Nessuna di queste cose si può fare dal codice.

1. **Foto vere** — sono il salto più grande che resta: apertura, ritratto,
   occasioni, una per festa, la carta. Le foto delle pagine feste vengono
   dai tipi di evento (*Tipi di evento → Immagine*) finché la pagina non ha
   la sua (*Pagine SEO → Immagine hero*), che ha la precedenza. Tutte le foto
   di oggi sono temporanee e segnate come tali in *Media*.
2. **Contatti veri** in *Testi e contatti*: telefono, WhatsApp, email,
   profili. Il pulsante WhatsApp del menu e degli altri punti compare da
   solo.
3. **Prezzi e zone** (`docs/15`, §1): sbloccano cifre, `priceRange`, `offers`.
4. **Search Console** dopo il deploy: inviare la sitemap, controllare
   *Pagine* e *Prestazioni*; solo da lì vengono dati veri su query e clic.
5. **Deploy**: `./scripts/update.sh`. Nessuna migrazione e nessun passaggio
   dei testi: il redesign è solo codice.
6. **Directory e citazioni** (§7.4): una scheda su Matrimonio.com e sui
   marketplace porta citazioni e richieste; da valutare.
7. **Uno screen reader vero** (VoiceOver su iPhone) sul menu e sul modulo: i
   test automatici non sostituiscono una prova a orecchio.
8. **Un telefono vero** per l'apertura del menu e lo scorrimento: i test
   sono in emulazione.
