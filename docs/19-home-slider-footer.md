# 19 — Home più pulita, slider delle occasioni e footer compatto (1° dicembre 2026)

Quarta parte del lavoro di design, dopo il redesign
([`16`](16-redesign-novembre-2026.md)), il restyling della home
([`17`](17-restyling-home.md)) e la revisione del design system
([`18`](18-revisione-design-system.md)). Brief: una home più pulita ed
elegante, soprattutto al telefono, **senza** stravolgere l'identità —
stessa palette, stessi font, stessa voce. Sette richieste: una foto più
elegante per il servizio, uno slider delle feste leggibile e usabile al
tocco, un separatore tra le occasioni, la carta senza le tre foto, la home
senza l'ultima sezione, un footer piccolo e discreto, e i controlli. Le
regole aggiornate sono in [`04-design-system.md`](04-design-system.md).

- **Metodo**: build di produzione in locale con i dati del seed e contatti
  fittizi; la versione in produzione (commit `833b1e9`) costruita e servita
  accanto alla nuova e misurata con gli stessi script, alle stesse
  larghezze (320 → 1920 px), nei due temi e nelle due lingue. Misure prese
  nel browser, non stimate.
- **Vincoli rispettati**: nessuna modifica a server, Docker, database
  (nessuna migrazione) o Cloudflare; URL, sitemap, `robots.txt`, title,
  description, canonical e dati strutturati identici, verificati pagina per
  pagina (§ 4); pannello, modulo di richiesta e gestione dei contenuti
  funzionanti, verificati con un invio vero (§ 4).

## 1. Cosa è cambiato

| # | Richiesta | Intervento | Dove |
|---|---|---|---|
| 1 | Prima foto della home (limone spremuto) più elegante | Una mano che mescola con il bar spoon in un mixing glass di cristallo, lo strainer accanto, luci calde sfocate. Stessa proporzione (4:5) e stesso peso (75 KB) | `public/images/stock/servizio-miscelazione.webp`, `src/content/settings.ts`, `src/content/stock-photos.json`, `scripts/content-update.ts` (passaggio v5) |
| 2 | Slider dei nomi delle feste: testi interi, usabile al tocco | Il nastro (`Ribbon`) diventa uno slider vero: slide intere, snap, swipe, frecce, tastiera, link alle pagine delle feste, mai in movimento da solo | `src/components/blocks/OccasionSlider.tsx` (nuovo), `globals.css` («Occasions slider»), `src/lib/dictionary.ts` |
| 3 | Un separatore tra le occasioni | Un filetto: verticale accanto ai testi da 1024 px, orizzontale tra le righe sotto | `globals.css` (`.occasion-grid`), `HomePage.tsx` |
| 4 | Togliere le tre foto sotto «Vedi la carta» | Mosaico tolto, la sezione ricomposta: frase e link a sinistra, i tre cocktail a destra | `HomePage.tsx`, `settings.ts` (campi `mood1–3` tolti) |
| 5 | Togliere l'ultima sezione della home, da «Preventivo gratuito» a «Bartender privato · Roma e provincia» | Tolto dalla home il contatto finale con il modulo rapido; tolto dal footer il blocco del brand che lo proseguiva nella stessa fascia scura | `HomePage.tsx`, `FinalCta.tsx`, `Footer.tsx`, `globals.css` |
| 6 | Footer più piccolo e discreto | Il nome piccolo, tre colonne, la riga legale: −34% al telefono, −56% su un laptop, gli stessi 18 link | `Footer.tsx`, `SiteShell.tsx`, `globals.css` (`.footer-mark`, `.footer-link`) |
| 7 | Controlli | Build, lint, tipi, script, SEO, accessibilità, overflow, tocco, tastiera, invio di una richiesta, pannello | § 4 |

### Che cosa era la «sezione finale»

Nella versione in produzione la home finiva con **due blocchi scuri
attaccati**, che a schermo si leggono come una sola sezione: il contatto
finale (`FinalCta` con il modulo rapido: occhiello «Preventivo gratuito»,
«Raccontami la tua festa.», i tre passaggi, le quattro domande, i pulsanti,
WhatsApp e la nota) e, senza stacco di colore, l'apertura del footer
(«Bartender privato · Roma e provincia», «Il cocktail bar, a casa tua.»,
«Roma e provincia. Più lontano? Chiedimi pure.»). Sono stati tolti tutti e
due: il primo **solo dalla home** (le pagine interne tengono il loro
contatto finale, identico a prima), il secondo dal footer, che è lo stesso
su ogni pagina — come chiede anche il punto 6.

Nessun contenuto SEO stava in quei blocchi: title, description, JSON-LD e
sitemap non ne dipendevano, e le informazioni restano altrove («Bartender
privato · Roma e provincia» è l'occhiello dell'apertura e delle pagine
interne; Roma e provincia è nell'apertura, nelle domande e nei metadati). La
home perde l'`h2` «Raccontami la tua festa.» e i tre `h3` dei passaggi, che
restano nella pagina della richiesta; guadagna cinque link interni alle
pagine delle feste (lo slider).

## 2. Prima / dopo in numeri

| | 320 px | 375 px | 768 px | 1024 px | 1440 px |
|---|---|---|---|---|---|
| Altezza della home | 9373 → **7370** | 9263 → **7248** | 8273 → **6048** | 7102 → **5807** | 7695 → **6198** |
| Footer (tutte le pagine) | 1028 → **679** | 987 → **647** | 892 → **444** | 782 → **402** | 906 → **402** |
| II. Le occasioni (con lo slider) | 1624 → 1740 | 1645 → 1759 | 1135 → 1246 | 1058 → 1175 | 1253 → 1380 |
| III. La carta | 1175 → **935** | 1169 → **888** | 1356 → **806** | 953 → **722** | 980 → **728** |
| Contatto finale della home | 1529 → — | 1508 → — | 1336 → — | 801 → — | 869 → — |
| Nomi delle feste tagliati dal bordo | 1 → **0** | 1 → **0** | 1 → **0** | 1 → **0** | 0 → **0** |

- La home è **2015 px più corta al telefono** (375 px, −22%) e 1497 su un
  laptop (−19%). Una pagina interna perde solo l'altezza del footer
  (`/it/pacchetti` a 375 px: 5300 → 4960).
- Immagini nella home: 10 → 7 (via le tre della carta).
- La fascia delle occasioni cresce di 110–130 px: lo slider (200 px al
  telefono, 282 a 1440) è più alto del nastro, perché porta numero, nome e
  comandi, e il nome non esce più dallo schermo.
- Dalle ultime domande al footer: 73 px al telefono, 117 a 1440 — il
  margine normale di una sezione; di notte la pagina scende di tono,
  espresso → notte del footer, di giorno beige → notte.

## 3. Dettagli

### 3.1 La foto del servizio

- **Quale**: [Pexels 4667024](https://www.pexels.com/photo/person-pouring-water-on-clear-drinking-glass-4667024/),
  di cottonbro studio, [Pexels License](https://www.pexels.com/license/)
  (uso commerciale gratuito, nessuna attribuzione obbligatoria). Gesto
  preciso, artigianale, nessun volto, niente di posato o pubblicitario. Fra
  le foto CC0 della libreria non c'era nulla di questa qualità.
- **Trattamento**: ritaglio 4:5 tenendo il soggetto in alto (1200 × 1500),
  la stessa resa delle altre foto (bianco più caldo, saturazione −8%, neri
  appena sollevati), WebP a 75 KB come quella che sostituisce. Controllati i
  tre ritagli in cui compare: 4:3 al telefono, quasi quadrato da 1024 px
  nella home, 5:6 nell'apertura di `/pacchetti`, che usa lo stesso campo
  (`homePhotos.service1`) e quindi cambia anche lei. In ognuno restano mano,
  bar spoon e bicchiere.
- **Testo alternativo**: «Una mano mescola un cocktail con il bar spoon in un
  mixing glass di cristallo, lo strainer accanto sul bancone» / «A hand
  stirring a cocktail with a bar spoon in a crystal mixing glass, the
  strainer beside it on the bar».
- **Come arriva online**: è il nuovo valore predefinito del campo; dove il
  gruppo *Home · Fotografie* è stato salvato dal pannello, il passaggio
  `content.update.v5` lo aggiorna all'avvio del container **solo se contiene
  ancora la foto di prova del limone** (e la sua descrizione). Una foto
  caricata dal proprietario non viene toccata. Si annulla con `--restore`.
  Provato in locale: `--dry`, applicazione (cambiano i due campi, un campo
  personalizzato dello stesso gruppo resta), `--restore`, `--force`. Il seed
  delle foto la registra in *Media* come temporanea («pexels · Pexels
  License»). Il limone resta nella libreria.

### 3.2 Lo slider delle occasioni

Il nastro faceva scorrere i nomi in corsivo grande oltre i due bordi dello
schermo: a ogni larghezza fino a 1024 px un nome era tagliato, e non c'era
modo di fermarlo né di usarlo (era decorativo, `aria-hidden`).

- **Ogni nome intero**: una slide è una parte intera della colonna — una al
  telefono, due da 640 px — e lo slider si ferma sempre sul bordo di una
  slide (`scroll-snap-type: x mandatory`): nessuna slide resta a metà sullo
  schermo. Il nome è in Cormorant corsivo da 42 px (telefono) a 80 px; un
  nome lungo va su due righe dentro la sua slide (succede solo in inglese,
  «Graduation parties» e «Corporate events» tra 640 e 1023 px), e i nomi
  affiancati partono dalla stessa riga. In italiano ogni nome sta su una
  riga a ogni larghezza.
- **Ogni slide**: «N° 01», la stella a quattro punte, una freccia, il nome;
  nomi in inchiostro e champagne alternati; un filetto verticale a metà
  dello spazio tra due slide.
- **Come si muove**: con lo scorrimento del browser — swipe, trackpad, Tab —
  e con le due frecce (cerchi da 44 px, della stessa famiglia di quelli
  delle schede), che avanzano di una slide e si spengono alle estremità.
  Sotto, una linea mostra quanta parte dello slider è sullo schermo e dove.
  **Nessun autoplay**: si muove solo quando lo si sposta. Uno swipe
  verticale fa scorrere la pagina, non lo slider. *(Aggiornamento, stesso
  giorno, su richiesta: ora avanza anche da solo ogni 3,5 secondi, sempre
  attivo e senza pulsante di pausa, con le pause temporanee descritte in
  [`04-design-system.md`](04-design-system.md), § 4.5.)*
- **Accessibile**: è una navigazione (`<nav aria-label="Le occasioni">`, in
  inglese «Occasions»), ogni nome apre la pagina della sua festa; le frecce
  hanno un nome («Occasione precedente», «Occasione successiva»). Il
  JavaScript serve solo alle frecce e alla linea: senza, lo slider scorre
  lo stesso. L'elenco è lui stesso il contenitore che scorre, con 6 px
  attorno per l'anello del focus (con un contenitore esterno l'ultima slide
  si fermava 6 px fuori dalla colonna).

### 3.3 Il filetto tra le occasioni

Da 1024 px un filetto verticale sottile a metà dello spazio di 40 px tra le
colonne, **accanto ai soli testi** — dal titolo al piede della riga, mai
accanto alle foto — come la riga tra le colonne di una pagina stampata.
Sotto i 1024 px, dove le occasioni sono righe, un filetto orizzontale tra
una riga e l'altra alla stessa distanza che le separava prima (24 + 24 px
al telefono, 20 + 20 al tablet): niente spazio in più, niente fuori schermo.

### 3.4 La carta senza foto

Il mosaico di tre foto è tolto, con i suoi sei campi nel pannello
(`homePhotos.mood1–3` e le descrizioni): una foto che non compare più non
deve restare modificabile. Dove erano stati salvati, i valori restano nel
database senza effetto. La sezione è ricomposta su due colonne da 1024 px:
a sinistra la frase su come lavora e «Vedi la carta» (allineato al piede
dell'elenco), a destra i tre cocktail «in evidenza»; al telefono frase,
cocktail, link. 281 px più corta al telefono, 252 a 1440.

### 3.5 La fine della home

La home finisce con le domande, poi il footer. Per chiedere un preventivo
restano il pulsante dell'apertura, quello dell'intestazione (da 1024 px), la
barra del telefono, il menu e «Richiedi un preventivo» nei contatti del
footer. Il modulo rapido (un modulo `GET` che apriva la richiesta con le
prime risposte già scelte) è tolto con il suo CSS e i suoi testi
(`dictionary.quickStart`); la pagina della richiesta legge ancora quelle
risposte dall'indirizzo (`evento`, `data`, `zona`, `ospiti`), per qualsiasi
link che le porti. `FinalCta` resta per le pagine interne, senza la sua
variante `quickStart`: l'HTML delle pagine interne è identico a prima (22
pagine confrontate; su `/pacchetti` cambia solo la foto dell'apertura).

### 3.6 Il footer

- **Prima**: occhiello con filetto, la frase del brand grande su due righe,
  la zona servita, tre colonne, il nome «Cordiale» largo quanto la pagina
  (85 px di altezza al telefono, 316 a 1440), la riga legale. 987 px al
  telefono, 906 su un laptop.
- **Dopo**: il nome piccolo in Cormorant (30 → 40 px, una firma; il link
  alla home è nell'intestazione), tre colonne — Esplora, Occasioni, Contatti:
  due affiancate e i contatti sotto al telefono, tre da 640 px, accanto al
  nome da 1024 —, il filetto e la riga legale con «Torna su». Spazi propri,
  più stretti: 48 → 56 px sopra, 32 → 40 sotto (più la tacca del telefono).
  647 px al telefono, 444 al tablet, 402 su un laptop.
- **Gli stessi 18 link di prima**, verificati uno per uno: sei pagine, le
  cinque feste, preventivo, telefono, WhatsApp, email, privacy, cookie,
  «Torna su». Solo i contatti e i profili davvero impostati.
- I link sono alti 36 px al dito e 28 col mouse (`.footer-link`; con i
  44 px di `.tap-target` le colonne diventavano un secondo menu), sopra i
  24 px richiesti da WCAG 2.5.8.
- Tolti dal pannello i due testi che non compaiono più: la frase del brand
  (`brand.claim`) e la zona servita (`contact.serviceArea`).

## 4. Verifiche

| Controllo | Risultato |
|---|---|
| `npm run typecheck`, `npm run lint`, `npm run build`, `npm run build:scripts` | Tutti senza errori; JavaScript condiviso 103 kB come prima |
| Slider, 13 larghezze da 320 a 1920 px (italiano) e 6 (inglese) | Ogni nome intero nella sua slide; nessuna slide a metà da ferma; le frecce avanzano di una slide, arrivano esattamente alla fine (linea in fondo, freccia spenta) e tornano a 0 |
| Tocco, veri eventi touch su iPhone SE, iPhone 13, Pixel 7, Galaxy S9+, iPad Mini | Swipe orizzontale: lo slider si sposta e si ferma sul bordo di una slide; swipe verticale sopra lo slider: scorre la pagina; tocco su un nome: apre la pagina della festa (italiano e inglese) |
| Tastiera nello slider, 375 e 1440 px | Ogni nome raggiunto con Tab entra intero nello slider; anello del focus visibile e non tagliato |
| axe-core (WCAG 2.0/2.1/2.2 A e AA), 36 pagine × telefono/desktop × chiaro/scuro | 0 violazioni; 0 anche con il menu del telefono aperto |
| Struttura | Un `h1` e nessun livello saltato su 36 pagine; ogni `<img>` con `alt`; 69 fermate di tastiera sulla home, tutte con anello visibile |
| Scorrimento orizzontale, 36 pagine × 9 larghezze | 0 su 324 combinazioni |
| Pulsanti su due righe, 36 pagine × 8 larghezze | 0 su 1556 |
| Barra del telefono | Mai sopra il footer né sopra un campo (home in italiano e inglese, pagine interne, 375 e 768 px) |
| SEO | `seo:check` in ordine (32 pagine in sitemap, 48 link interni); title, description, canonical, meta e JSON-LD identici alla versione in produzione su 23 pagine; `sitemap.xml` e `robots.txt` identici byte per byte |
| Pagine interne | HTML del contenuto identico alla produzione su 22 pagine interne, a parte la foto dell'apertura di `/pacchetti` e `/en/packages` (stesso campo della home): con la foto sostituita, identico anche lì |
| Richiesta di preventivo | Inviata davvero dal modulo in tre passaggi su un telefono: pagina di conferma con il riferimento, richiesta presente nel pannello (poi cancellata dal database locale) |
| Pannello | Accesso, Richieste, Testi e contatti, Media, SEO, Pagine, Sezioni, Account: tutti 200; nessun campo rimasto per foto o testi tolti |

## 5. File

- **Nuovi**: `src/components/blocks/OccasionSlider.tsx`,
  `public/images/stock/servizio-miscelazione.webp`, questo documento.
- **Modificati**: `src/components/pages/HomePage.tsx` (slider, filetti,
  carta, fine della home), `src/components/site/Footer.tsx` e
  `SiteShell.tsx` (footer compatto), `src/components/blocks/FinalCta.tsx`
  (senza la variante della home), `src/components/blocks/Ornaments.tsx`
  (via `Ribbon`), `src/app/globals.css` (slider, filetti, footer; via
  nastro, nome a tutta larghezza e modulo rapido), `src/content/settings.ts`
  (foto e campi tolti), `src/lib/dictionary.ts` (etichette dello slider; via
  `quickStart`), `src/lib/admin/settings-groups.ts` (descrizioni del
  pannello), `src/content/stock-photos.json` e `scripts/seed-stock-photos.ts`
  (la nuova foto e la sua licenza), `scripts/content-update.ts` e
  `scripts/content/settings-history.json` (passaggio v5),
  `docs/04-design-system.md`, `docs/photo-sources.md`, `README.md`.

## 6. Note per il proprietario

- La nuova foto è **temporanea** come le altre: va sostituita con una tua
  (*Media* → copia il percorso → *Testi e contatti → Home · Fotografie*).
- Spariscono dal pannello cinque cose che non comparivano più sul sito: le
  tre foto della carta, la frase del brand del footer, la zona servita del
  footer. I valori salvati restano nel database, senza effetto.
- La home non ha più il modulo rapido in fondo: chi vuole un preventivo usa
  il pulsante in apertura, la barra del telefono o il link nel footer, e
  arriva al modulo completo.
