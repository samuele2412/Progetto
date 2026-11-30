# 17 — Restyling della home, ritmo verticale, Galleria eliminata (30 novembre 2026)

Seconda parte del lavoro di design del 30 novembre, dopo il redesign descritto
in [`16-redesign-novembre-2026.md`](16-redesign-novembre-2026.md). Brief:
un restyling estetico completo con la home al centro, le spaziature verticali
riviste da capo, un design system coerente, la pagina Galleria eliminata, le
altre pagine allineate alla home. Branding, palette, font, testi e funzioni
restano quelli di prima. Le regole aggiornate sono in
[`04-design-system.md`](04-design-system.md) (§ 4.4, 4.5, 4.6).

- **Fonti**: sito in locale (build di produzione, dati di seed) fotografato
  sezione per sezione a 390, 768, 1024, 1280, 1440 e 1920 px, nei due temi,
  prima e dopo ogni modifica; distanze misurate nel browser, non stimate a
  occhio.

## 1. Cosa non andava

| # | Dove | Problema | Misura |
|---|---|---|---|
| R1 | Tutta la home | Ogni sezione aveva spazi suoi: tra il contenuto di una sezione e quello della successiva c'erano distanze tutte diverse | 164, 192, 244, 245, 288, 352 e 225 px a 1440 px |
| R2 | Contatto finale → footer | Due fasce della stessa notte, ognuna con il suo margine pieno | 225 px di nero vuoto |
| R3 | Titoli | Tre misure per lo stesso ruolo (titolo di sezione) nella sola home: `display-2`, `display-aside` e un titolo limitato a 14 caratteri per riga che andava su tre righe | «Le cose / da sapere prima / di scrivermi.» |
| R4 | Occasioni | La scheda centrale sfalsata di 64 px e titoli su una o due righe: i tre testi partivano a tre altezze diverse | — |
| R5 | La carta | Mosaico con due foto quadrate ritagliate da originali 3:2, colonne che non finivano sulla stessa riga; a 1024 px «Espresso Martini» e il suo numero andavano a capo | N° / 02 su due righe |
| R6 | Chi sono | Foto centrata su una colonna di testo lunga: a 1024 px galleggiava in una fascia vuota | circa 150 px vuoti sopra e sotto |
| R7 | Contatto finale | A 1024 px il modulo rapido era una colonna di 360 px: data tagliata, pulsante su due righe | «mm/dd/yy», «Richiedi un preventivo / gratuito» |
| R8 | Intestazione | A 1024 px il pulsante andava su due righe; da 1280 le voci non erano al centro della pagina | 44 → 56 px di altezza |
| R9 | Apertura | A 1920×1080 l'apertura finiva a 960 px e sotto si vedeva metà dell'occhiello della sezione dopo; a 1280×720 la riga dei fatti usciva dallo schermo | 120 px di sezione successiva tagliata |
| R10 | Componenti | Riquadri, elenchi numerati e domande con misure, padding e numeri diversi da pagina a pagina | `card p-6`, `card p-7`, `p-6 bg-paper-2`… |
| R11 | Galleria | Una pagina di sole foto temporanee, fuori da Google, con link da menu, footer e home | — |

## 2. Il sistema

### 2.1 Una scala sola per gli spazi verticali

Sette token fluidi (390 → 1440 px) in `src/app/globals.css`, che Tailwind
trasforma in classi: nel markup c'è scritto a cosa serve lo spazio
(`py-section`, `mt-title`, `gap-x-gutter`), mai un numero scelto a occhio.

| Token | Telefono → laptop | A cosa serve |
|---|---|---|
| `section` | 64 → 112 px | Sopra e sotto il contenuto di ogni sezione |
| `band` | 40 → 64 px | Attacco stretto: nastro in cima alle occasioni, footer dopo il contatto finale |
| `eyebrow` | 16 → 22 px | Occhiello → titolo |
| `title` | 20 → 28 px | Titolo → primo paragrafo |
| `block` | 40 → 64 px | Gruppo del titolo → contenuto; blocchi impilati al telefono |
| `cta` | 28 → 40 px | Contenuto → link o pulsante che lo chiude |
| `gutter` | 40 → 72 px | Tra le colonne |

**Risultato** (distanza tra il contenuto di una sezione e quello della
successiva, home, tema scuro):

| Larghezza | Prima | Dopo |
|---|---|---|
| 1440 px | 164 · 192 · 244 · 245 · 288 · 352 · 225 | 127 · 169 · **214 · 214 · 214** · 214* · 125 |
| 390 px | 92 · 104 · 144 · 118 · 144 · 212 · 129 | 84 · 104 · **128 · 128 · 128** · 128* · 81 |

Le eccezioni sono volute: dopo l'apertura (la riga dei fatti fa da bordo),
il nastro che apre le occasioni e l'attacco contatto finale → footer.
\* Misurato al filetto che chiude le domande; lo strumento automatico legge
252 / 166 perché si ferma all'ultimo titolo, 24 px sopra il filetto.

Altezza della home: **8005 → 7026 px** a 1440 (−12%), **9455 → 8857 px** a
390 (−6%), senza togliere un contenuto.

### 2.2 Tipografia

Una misura per ruolo: `display-1` (80 px) per H1 interni e contatto finale,
`display-2` (60 px) per **tutti** i titoli di sezione del sito, `display-3`
(32 px) per schede e colonne, e una coppia nuova, `title-item` + `num-item`,
per ogni elenco letto in ordine (punti del servizio, passaggi della
richiesta, domande, linea dei passaggi). Il rapporto tra un gradino e l'altro
è vicino a 1,3.

### 2.3 Componenti condivisi

- **`.panel`** — un riquadro, un bordo, un raggio (4 px), un padding: modulo
  rapido, «In breve», «Scrivimi come professionista», «Hai fretta?», il
  riferimento nella conferma.
- **`.item-list`** — numero, titolo, riga, filetto: i punti del servizio e i
  passaggi della richiesta sono lo stesso elenco.
- **`.arrow-circle`** — il cerchio con la freccia delle schede, che si riempie
  al passaggio; della stessa famiglia dei cerchi delle domande e del tema.
- **Raggi** — tondo ciò che si tocca, quasi squadrato ciò che contiene (2 px
  le foto, 4 px campi e riquadri). L'avviso delle pagine legali, unico a 12
  px, è tornato a 4.

## 3. La home, sezione per sezione

| Sezione | Cosa è cambiato |
|---|---|
| Intestazione | Griglia a tre colonne: voci al centro della pagina da 1280 px; il pulsante non va mai a capo (R8) |
| Apertura | Alta quanto lo schermo fino a 1088 px (era 960) e titolo limitato dall'altezza della finestra sui laptop bassi: la riga dei fatti chiude esattamente la prima schermata a 1280×720, 1366×768, 1440×900, 1920×1080 e 1024×768; il pulsante è sempre visibile (R9). Contrasto, foto, sigillo e animazione invariati |
| I. Il servizio | Titolo e punti a sinistra, le due foto a destra dall'occhiello in giù; al tablet foto e punti affiancati sotto il titolo; punti con `.item-list` |
| II. Le occasioni | Titolo su una riga con le altre feste come pillole alla sua destra; tre schede allineate con cerchio e freccia; titoli e testi allineati fra le schede (`subgrid`) (R4) |
| III. La carta | La frase attraversa la fascia; sotto, due metà uguali: testo, carta da bar e «Vedi la carta» / mosaico con le foto nelle loro proporzioni, che finisce sulla stessa riga del testo. La lista con i puntini si adatta alla larghezza della colonna, non della finestra (R5) |
| IV. Chi sono | Il ritratto accompagna il testo mentre si legge (R6) |
| V. Domande | Seconda fascia avorio; titolo su due righe (R3); cerchio che si chiude col bordo pieno a risposta aperta |
| Contatto finale | Occhiello «Preventivo gratuito»; passaggi come i punti del servizio; modulo rapido su due colonne da 1024 px, campi a due a due secondo la larghezza del modulo (R7); nessun doppio filetto al telefono |
| Footer | Attaccato al contatto finale con lo spazio stretto (R2) |

Il ritmo delle fasce nel tema scuro: apertura (foto) · servizio · **avorio**
(occasioni) · notte (carta) · servizio · **avorio** (domande) · notte (contatto
e footer). Nel tema chiaro lo stesso, con l'avorio della pagina al posto del
carbone.

## 4. Le altre pagine

Stessi token, stessi componenti, stessi titoli:

- **Aperture** (`PageHero`): `block` sopra, `section` sotto (la metà della
  distanza tra due sezioni, come la home); occhiello → titolo → introduzione
  → pulsanti con `eyebrow`, `title`, `cta`; colonne con `gutter`.
- **Il servizio**: colonne e sezioni sui token; le domande sui prezzi con
  titolo a sinistra e risposte a destra, come in home; i passaggi con la
  tipografia degli elenchi.
- **Pagine feste**: «In breve» è un `.panel`; le domande su fascia avorio,
  titolo `display-2` a sinistra (era `display-aside`).
- **Chi sono, Cocktail, Domande frequenti, Journal, Collaboriamo,
  Preventivo, Conferma, 404, pagine legali, sezioni del Page Builder**: spazi
  e colonne sui token; riquadri laterali come `.panel`.

## 5. Galleria eliminata

- **Tolti**: la pagina (`GalleryPage.tsx`), la rotta (`routeSlugs.gallery`),
  i link nel menu del telefono, nel footer e in home («Vedi la galleria»), i
  testi della pagina in *Testi e contatti* (titolo e introduzione), le
  etichette, il metadata, la riga «Galleria» creata dal seed nelle pagine di
  sistema.
- **Redirect**: `/it/galleria` → `/it`, `/en/gallery` → `/en`, anche senza
  prefisso di lingua, **308 in un salto** (`src/lib/consolidated.ts`,
  `retiredPages`, letto da `next.config.ts`). `seo:check` verifica anche
  questi. La pagina non era indicizzata (`noindex` dal 29 novembre) né in
  sitemap: su Google non si perde nulla.
- **Restano**, perché usati altrove: le otto foto «galleria-» (una è nella
  carta della home), la collezione *Galleria* del pannello e la sezione
  Galleria del Page Builder che la mostra. La descrizione della collezione
  nel pannello lo spiega.
- **Installazioni esistenti**: la riga della pagina Galleria nel database non
  viene cancellata (nessun aggiornamento cancella dati), ma il pannello non
  la elenca più (Pagine, SEO, modifiche recenti della dashboard) e il suo
  editor risponde 404.

## 6. Verifiche

Sulla build di produzione finale:

| Verifica | Esito |
|---|---|
| `npm run typecheck`, `npm run lint`, `npm run build` | puliti; JavaScript condiviso 103 kB come prima |
| `npm run seo:check` | 32 pagine, 48 link interni, 0 problemi (redirect della Galleria compresi) |
| Redirect | `/it/galleria`, `/en/gallery`, `/galleria`, `/gallery`: 308 alla home della lingua |
| Link alla Galleria nell'HTML delle 32 pagine | 0 |
| Titoli, `id`, `alt` su tutte le pagine della sitemap | 32/32 |
| axe WCAG 2.2 AA, 15 pagine × 2 temi × telefono e desktop, più il menu aperto | 0 violazioni |
| Scorrimento orizzontale, 14 pagine × 9 larghezze | 0 su 126 |
| Menu del telefono | 24/24 |
| Conversione: modulo rapido → modulo → invio reale (201) → conferma | 14/14 |
| Testo sopra la foto | occhiello 10:1, titolo 15:1, frase 12,8:1 al telefono; 7,8 / 15 / 10,1:1 da desktop |
| Prima schermata | riga dei fatti al bordo dello schermo da 1024×768 a 1920×1080 |
| Allineamenti a 1024 / 1280 / 1440 | testi delle occasioni alla stessa altezza; lista della carta su una riga a 1280 e 1440; modulo rapido su due colonne; pulsante dell'header su una riga |

Lighthouse 12.8.2, telefono, rete e CPU simulate, stessa macchina (che oscilla
di qualche punto da una misura all'altra):

| Pagina | Prima (mattina) | Dopo |
|---|---|---|
| Home, telefono | 90–91 | 88–92, LCP 2,9–3,3 s |
| Home, desktop | 100 | 100, LCP 0,7 s |
| Matrimoni | 93–96 | 94 |
| Il servizio | 92–95 | 94 |

Accessibilità, buone pratiche e SEO 100 in tutte; CLS 0.

## 7. Da fare fuori dal codice

1. **Deploy** (`./scripts/update.sh`): nessuna migrazione, nessun passaggio dei
   testi.
2. **Search Console**: se la Galleria comparisse in *Pagine* come
   reindirizzata, è corretto; non serve chiederne la rimozione.
3. **Foto vere** — resta il miglioramento più grande: con le foto di Samuele
   la home cambia più di quanto possa cambiare ancora l'impaginazione.
