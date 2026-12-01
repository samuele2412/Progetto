# 04 — Design system

> **Home più pulita e footer compatto (1° dicembre 2026, quarta parte)** —
> dettagli, misure prima/dopo e test in
> [`19-home-slider-footer.md`](19-home-slider-footer.md). Stessa identità,
> meno peso in fondo alla pagina. La prima foto del servizio è un **bar
> spoon che mescola in un mixing glass** (era un limone spremuto). Il nastro
> delle occasioni è diventato uno **slider** (`OccasionSlider`, § 4.5): ogni
> nome intero sullo schermo, swipe, frecce e tastiera; scorre anche da solo
> ogni 3,5 secondi, sempre attivo (senza pulsante di pausa), fermo solo sotto
> il puntatore, il dito o il focus e con «riduci movimento». Tra le schede
> delle occasioni un **filetto** (verticale accanto ai testi da 1024 px,
> orizzontale tra le righe sotto). La carta è **senza le
> tre foto**. La home **finisce con le domande**: niente contatto finale e
> niente modulo rapido (le pagine interne tengono il loro contatto finale).
> Il **footer è compatto** su tutte le pagine: il nome piccolo, tre colonne,
> la riga legale; tolti la frase del brand e il nome a tutta larghezza (al
> telefono da 987 a 647 px, su un laptop da 906 a 402).
>
> **Revisione del design system (30 novembre 2026, terza parte)** —
> dettagli, misure prima/dopo e test in
> [`18-revisione-design-system.md`](18-revisione-design-system.md). Stessa
> palette, stessi font, stessa voce; più respiro e meno attrito. La **scala
> delle spaziature** cresce dentro le sezioni (§ 4.6: `title`, `block`,
> `cta` +15–25%). **Pulsanti** in una famiglia sola: due taglie (`.btn`,
> `.btn-sm`) e tre pesi — pieno, **tonale per WhatsApp** (non più un secondo
> contorno identico sotto il pieno), contorno (§ 4.5). In home: il
> **sigillo** ruota di 18° in tutta la pagina invece di 360°, il **nastro**
> deriva del 3% (e ora deriva davvero: era fermo, § 4.7), le due foto del
> servizio sono una **coppia impilata** alta quanto il testo, le **pillole
> «Altre occasioni»** sono tolte, la virgoletta della carta è **nel testo**,
> le domande stanno su **paper-2** del tema (non più una seconda fascia
> avorio), il **modulo rapido** è un riquadro solo con WhatsApp sotto una
> piega. In tutto il sito: la **barra del telefono** non va più a capo e non
> copre più il footer, il footer non lascia `<p>` vuoti, l'apertura ha il
> suo `alt`, `seo:check` controlla anche l'**encoding** (§ 4.8).
>
> **Restyling della home e ritmo verticale (30 novembre 2026, seconda
> parte)** — dettagli e misure in
> [`17-restyling-home.md`](17-restyling-home.md). Una **scala di spaziature
> unica** per tutto il sito (§ 4.6: sette token, da `section` a `gutter`) al
> posto dei valori scelti a occhio sezione per sezione; **una sola misura per
> ogni ruolo tipografico** (§ 4.4); la home ricomposta sezione per sezione
> (§ 4.5); tre componenti condivisi nuovi (`.panel`, `.item-list`,
> `.arrow-circle`); la **pagina Galleria eliminata** (redirect 308 alla home).
>
> **Redesign del 30 novembre 2026** (dettagli, misure e test in
> [`16-redesign-novembre-2026.md`](16-redesign-novembre-2026.md)). Stessa
> palette, stessi font, stesse regole di accessibilità; cambia la presenza.
> Il **menu del telefono** è riprogettato da zero (§ 4.5). Una **fascia
> avorio** (`.tone-day`) entra anche nel tema scuro, dove la pagina era una
> fila di neri. Le superfici notturne hanno una **grana** leggera. Tre segni
> nuovi, tutti disegnati: il **nastro** delle occasioni e il **sigillo**,
> che si muovono solo con lo scorrimento, e il **nome a tutta larghezza**
> in fondo a ogni pagina. La carta è impaginata come un **menu da bar
> stampato** (N°, puntini guida). Le pagine interne hanno un'**apertura a
> due colonne** con la luce calda di una lampada (`.page-glow`) e, dove c'è,
> la foto. Pagine feste e articoli hanno a lato l'**indice** e il pulsante.
>
> **Missione premium (25 ottobre 2026).** Meno dispersione, più carattere,
> più chiarezza. La palette è quella del brief — carbone `#151411`, avorio
> `#F3EEE4`, champagne desaturato `#C8B58F` solo come accento, marrone
> espresso `#49382C`, grigio caldo `#777168` (scurito per il testo piccolo) —
> e la home è un solo ragionamento in cinque capitoli più il contatto (§ 4.5):
> cosa offre e dove, perché un bartender privato, per quali feste, i drink,
> chi è, i dubbi; poi le prime quattro domande della richiesta. L'intestazione
> ha quattro voci e nessun menu a tendina; il footer è più corto; le maiuscole
> restano solo negli occhielli, più grandi e meno spaziate. Le regole qui
> sotto sono aggiornate a questa versione; la nota che segue racconta la
> precedente.
>
> **Redesign premium (24 ottobre 2026).** Rivista editoriale, cocktail bar
> intimo e ospitalità boutique: avorio caldo e nero carbone, l'oro champagne
> solo nei dettagli, Cormorant Garamond per i titoli e DM Sans per il testo.
> La home è diventata una piccola rivista in sette parti (§ 4.5), con fasce
> chiare e scure che si alternano in entrambi i temi, fotografie integrate
> nell'impaginato e un movimento d'ingresso misurato (§ 4.7). Restano: lo
> scuro come tema predefinito, l'interruttore con il sole e la luna (§ 4.3),
> la fotografia a tutto schermo sotto l'apertura della home. I token vivono in
> `src/app/globals.css` (`@theme` per il chiaro, `:root[data-theme='dark']`
> per lo scuro, `.tone-night` per le fasce scure).
>
> Le fotografie sono tutte **temporanee** (CC0, più tre sotto Unsplash
> License per le occasioni; `docs/photo-sources.md`) e nessuna mostra Samuele
> o una sua serata: si sostituiscono dal pannello (Testi e contatti → Home ·
> Fotografie, più l'apertura e «Chi sono»).

## 4.1 Principi

1. **Editoriale, non a modelli.** Titoli grandi con a capo voluti, numerazione
   da rivista (numeri romani per le sezioni, 01–03 per i passaggi), filetti
   sottili, fotografie di formati diversi e fuori asse. Ogni dettaglio ha una
   funzione: orientare, ordinare, far respirare.
2. **L'oro è un dettaglio.** Filetti, numeri, link, focus, il passaggio sul
   pulsante. Mai superfici dorate, gradienti metallici o "nero e oro".
3. **Un solo segnale per l'azione.** L'unica forma piena della pagina è il
   pulsante principale, nel colore del testo (carbone di giorno, avorio di
   notte e sopra le foto); al passaggio diventa espresso o champagne chiaro.
4. **Le foto accompagnano, non mentono.** Luce calda, mani, ghiaccio, agrumi,
   attrezzi: immagini d'atmosfera, mai presentate come serate di Samuele.
5. **Mobile prima.** Ogni sezione è disegnata a 390 px e poi allargata; il
   telefono non è una versione impoverita (stesse foto, stesse sezioni).
6. **Il movimento accompagna, non trattiene.** Un'apertura in sequenza e
   sezioni che entrano una volta sola: niente si nasconde senza JavaScript,
   niente si muove con "riduci movimento", niente parallasse o cursori.

## 4.2 Colore

I nomi sono ruoli, non tonalità: `ink-3` è "testo secondario" ovunque, in
entrambi i temi. Tutti i colori di testo superano AA (4,5:1) su `paper` e
`paper-2`. Punto di partenza, dal brief: carbone `#151411`, avorio `#F3EEE4`,
champagne desaturato `#C8B58F`, marrone espresso `#49382C`, grigio caldo
`#777168`. Due adattamenti, entrambi per il contrasto: il grigio caldo
diventa `#69625a` per il testo piccolo (`#777168` sull'avorio è 4,2:1), e lo
champagne, che sull'avorio è 1,7:1, di giorno resta solo nei filetti e negli
ornamenti; per occhielli, link e numeri si scurisce in `#73603e`.

**Tema chiaro** (avorio):

| Token | Valore | Uso | Contrasto su paper / paper-2 |
| --- | --- | --- | --- |
| `paper` | `#f3eee4` | Avorio, fondo pagina | — |
| `paper-2` | `#ebe4d7` | Fasce alterne, il modulo | — |
| `paper-3` | `#ddd2bf` | Beige tenue: riempimenti, cornici delle foto. Mai sotto testo piccolo | — |
| `field` | `#faf7f1` | Campi dei moduli, card | — |
| `ink` | `#151411` | Carbone: titoli, pulsante principale | 15,9 / 14,6 : 1 |
| `ink-2` | `#3b342c` | Testo corrente | 10,6 / 9,7 : 1 |
| `ink-3` | `#69625a` | Grigio caldo scurito per il testo piccolo | 5,2 / 4,8 : 1 |
| `accent` | `#73603e` | Lo champagne scurito: occhielli, link, numeri, focus | 5,2 / 4,8 : 1 |
| `accent-strong` | `#49382c` | **Marrone espresso**: passaggio e pressione; fondo del pulsante al passaggio | 9,6 / 8,8 : 1 |
| `accent-soft` | `#efe7d9` | Stati selezionati (chip del modulo) | — |
| `brass` | `#c8b58f` | **Champagne pieno**: filetti, ornamenti. Mai testo sull'avorio | — |
| `danger` | `#a23b2a` | Solo errori | 5,7 / 5,2 : 1 |

**Tema scuro** (carbone, predefinito):

| Token | Valore | Contrasto su paper / paper-2 |
| --- | --- | --- |
| `paper` | `#151411` | — |
| `paper-2` | `#1d1915` | — |
| `paper-3` | `#29231d` | — |
| `field` | `#1a1714` | — |
| `ink` | `#f3eee4` | 15,9 / 15,1 : 1 |
| `ink-2` | `#dcd3c3` | 12,4 / 11,8 : 1 |
| `ink-3` | `#a69d8f` | 6,9 / 6,5 : 1 |
| `accent` / `brass` | `#c8b58f` | 9,2 / 8,7 : 1 |
| `accent-strong` | `#dccba6` | 11,5 / 10,9 : 1 |
| `danger` | `#e8907c` | 7,6 / 7,2 : 1 |

**Fasce scure** — `.tone-night` impone la palette di notte a una sezione in
entrambi i temi: di giorno la pagina alterna avorio e carbone, di notte la
fascia scende di un tono (`paper` `#0f0e0c`), così il ritmo resta. La usano
«La carta» in home, il contatto finale e il footer.

**Costanti** — `cream` (`#f3eee4`) e `night` (`#0f0e0c`) non cambiano con il
tema: testo e forme sopra una fotografia scurita. `.on-image` ripunta i ruoli
su valori chiari (l'oro dei link diventa `#dccba6`): la usano l'apertura della
home, l'intestazione mentre ci galleggia sopra e l'apertura con foto del page
builder.

**Altre variabili** — `--cta`, `--cta-hover`, `--cta-text` (pulsante
principale: carbone su avorio con passaggio espresso `#49382c` di giorno,
9,6:1; avorio su carbone con passaggio champagne chiaro `#dccba6` di notte,
nelle fasce scure e sopra le foto, 11,5:1), `--field-border` (3:1 come chiede
WCAG 1.4.11), `--focus-ring` (alone dei campi), `--selection`. Niente
gradienti dorati, niente ombre pesanti: l'unica ombra rimasta è quella,
leggera, delle schede dei pacchetti al passaggio (l'anello attorno alla foto
piccola del servizio non c'è più: le due foto ora sono affiancate in
colonna, § 4.5).

**Il pannello admin** resta con la sua palette da strumento (`.admin-shell`).

## 4.3 Temi e interruttore

- **Dove si sceglie** — il pulsante con il sole e la luna nell'intestazione
  (`src/components/site/ThemeToggle.tsx`), sempre visibile, anche con il menu
  del telefono aperto. Mostra il tema in uso: la luna di notte, il sole di
  giorno; al cambio uno ruota via e l'altro entra.
- **Come si ricorda** — un cookie di prima parte, `cordiale_theme`, che
  contiene solo `light` o `dark`, dura un anno e viene scritto solo quando
  qualcuno usa il pulsante. È dichiarato nella cookie policy
  (`src/content/legal.ts`) e non richiede consenso: è una preferenza chiesta
  dal visitatore, non un tracciamento (`09-gdpr.md` § 9.6).
- **Niente lampi** — il server legge il cookie e scrive
  `<html data-theme="…">`, il colore della barra del browser (`theme-color`:
  `#151411` di notte, `#f3eee4` di giorno) e `color-scheme` già nella risposta
  (`src/app/[locale]/layout.tsx`, `src/lib/theme.ts`). Nessuno script in linea:
  la CSP con nonce resta com'era.
- **La transizione** — dove il browser ha le View Transitions il nuovo tema si
  dissolve nell'altro in 0,2 s; con "riduci movimento", o senza supporto,
  cambia e basta.
- **Accessibilità** — pulsante a due stati con nome fisso ("Tema scuro") e
  `aria-pressed`; il suggerimento al passaggio dice cosa fa il clic.

## 4.4 Tipografia

Due famiglie **autoprodotte** (`public/fonts/`, subset latin e latin-ext,
licenza SIL OFL in `public/fonts/licenses/`). Nessuna chiamata a Google Fonts:
la CSP ammette font solo da `'self'`.

| Ruolo | Font | Perché |
| --- | --- | --- |
| Titoli | **Cormorant Garamond** (variabile 300–700, tondo e corsivo), peso 500 | Un Garamond disegnato per i corpi grandi, con un corsivo vero: il tono della rivista. Il peso 400 si assottiglia troppo sullo schermo |
| Testo | **DM Sans** (variabile 300–700, dimensione ottica fissata a 14) | Morbido, leggibile in piccolo, più caldo di un grottesco tecnico |

DM Sans è stato **istanziato** (asse ottico fissato al disegno da testo, pesi
limitati a 300–700): da 62,7 a 28,4 KB, senza differenze nel testo corrente.
Cormorant è com'è su Google Fonts.

**Font di riserva tarati** — `DM Sans Fallback` (Arial / Liberation Sans) e
`Cormorant Garamond Fallback` (Times New Roman / Liberation Serif) con
`size-adjust` 105,25% e 96,75% e le sovrascritture di ascendenti e
discendenti calcolate dai file: mentre i font arrivano il testo occupa già lo
stesso spazio, e nulla si sposta quando arrivano (la tecnica di `next/font`).

| Classe | Dimensione | Uso |
| --- | --- | --- |
| `.display-hero` | `clamp(2.5rem, 1.15rem + 6.9vw, 7.6rem)`, interlinea 0,93 | Il titolo dell'apertura, «Il cocktail bar, / a casa tua.»: va a capo alla virgola, l'ultima riga in corsivo. Il minimo è tarato perché «Il cocktail bar,» stia su una riga anche a 320 px |
| `.display-1` | `clamp(2.75rem, 1.5rem + 4.2vw, 5rem)` | H1 delle pagine interne, il contatto finale (80 px su un laptop) |
| `.display-2` | `clamp(2.25rem, 1.5rem + 2.6vw, 3.75rem)` | **Tutti** i titoli di sezione, di ogni pagina (60 px): prima la home ne usava tre misure diverse per lo stesso ruolo |
| `.display-aside` | `clamp(2rem, 1.4rem + 2.2vw, 3.25rem)` | La sua frase come citazione in «Chi sono» |
| `.display-3` | `clamp(1.5rem, 1.3rem + 0.7vw, 2rem)` | Titoli di scheda e di colonna (le occasioni, le tre colonne del servizio) |
| `.title-item` + `.num-item` | `clamp(1.375rem, …, 1.625rem)` + `clamp(1.5rem, …, 1.875rem)` | Il titolo e il numero di ogni elenco letto in ordine: i tre punti del servizio, i passaggi della richiesta, le domande, la linea dei passaggi del servizio |
| `.lede` | `clamp(1.0625rem, 1rem + 0.35vw, 1.25rem)` | Sottotitoli |
| `.copy` | `1.0625rem`, interlinea 1,75 | Testo corrente nelle sezioni |
| `.eyebrow` | `0.8125rem` (13 px), maiuscolo, tracking 0,14em, `accent` | Occhielli; `.eyebrow-ruled` li fa precedere da un filetto champagne. **L'unico maiuscolo del sito** |
| `.section-mark` | occhiello + numero romano in corsivo | Il "capitolo" delle sezioni della home (I–V) |
| `.numeral` | cifre allineate di Cormorant, `accent` | Numeri dei passaggi, del menu, del modulo |

**Maiuscole con misura** — il brief chiede di non simulare il lusso con
maiuscole, spaziature larghe e testi minuscoli. Le maiuscole restano solo
negli occhielli (uno per sezione), portati da 12 a 13 px e da 0,2 a 0,14em di
spaziatura; ingredienti dei cocktail, etichette dei prezzi, «Riferimento»
nella pagina di conferma e segnaposto delle foto sono ora in minuscolo, a 14
px dove erano a 11–12.

Il corpo minore di Cormorant (occhio 0,39 dell'em) è compensato da una scala
più ampia: i titoli di carte e passaggi stanno tra 1,4 e 2,15rem.

**12 px è il minimo**: occhielli, titoli delle colonne del footer, date e note
non scendono sotto. `text-wrap: balance` sui titoli e `pretty` sui paragrafi;
righe di testo entro 65–75 caratteri.

**Composizione a mano** — `typeset()` (`src/lib/utils.ts`) lega con uno
spazio unificatore articoli, preposizioni, congiunzioni e pronomi atoni
(«il», «di», «e», «da», «ti», «li»…, e gli equivalenti inglesi) alla parola
che segue, e i numeri a ciò che contano. Si usa sui titoli e sui testi brevi
della home, sulle aperture delle pagine interne, sulle intestazioni di
sezione e sul contatto finale: nessuna riga finisce più su «in», «e» o «da».
Il testo salvato resta com'è scritto. Scelte puntuali:

- «cocktail bar» non si spezza mai: «Al cocktail / bar penso io» sembrava un
  errore;
- un titolo di due frasi ne mette una per riga, ciascuna bilanciata da sola
  (`Sentences` in `HomePage.tsx`): «Tu pensi agli ospiti. / Al cocktail bar
  penso io.»;
- gli occhielli vanno a capo solo al punto (`keepParts()`): al telefono
  «Bartender privato ·» sopra «Roma e provincia», mai «Roma / e provincia»;
- nella citazione della sezione III la virgoletta d'apertura è nel testo,
  primo carattere della frase (sospesa nel margine finiva a 8 px dal bordo
  di un telefono).

## 4.5 Componenti

Classi CSS in `@layer components`, non componenti React.

- **Pulsanti** — una famiglia sola: pillola con bordo da 1 px (trasparente
  dove non si vede), freccia `.arrow` che scorre di 4 px al passaggio,
  pressione che affonda di un pixel. Due taglie e tre pesi (30 novembre
  2026, terza parte):
  - `.btn` — 52 px, il bersaglio del pollice: ogni pulsante che guida un
    blocco. `.btn-sm` — 44 px, 14 px di testo: dove lo spazio è poco
    (intestazione, righe di link nella conferma). Sostituisce gli override
    `!min-h-11 !px-5 !py-2.5` sparsi nelle pagine.
  - `.btn-primary`: pieno, dalle variabili `--cta`, piatto; al passaggio
    bronzo o oro chiaro. Uno per schermata.
  - `.btn-whatsapp`: **tonale** — un velo dell'inchiostro all'8% (13% al
    passaggio), senza bordo, il glifo in `accent`. Era un secondo contorno
    della stessa misura del pieno, e impilato sotto il pulsante principale
    sembrava il suo doppione; ora è la scelta più quieta delle due.
    Inchiostro su velo: 13:1 di giorno, 14:1 di notte.
  - `.btn-ghost`: contorno sottile — una strada verso altro (chiamare,
    altre pagine). Il pulsante dell'intestazione è un contorno sopra la foto
    dell'apertura, dove il pulsante da premere è quello della hero, e
    diventa pieno appena si scorre: la richiesta è sempre a un clic. Le tre
    varianti hanno la stessa scatola, così il cambio non sposta nulla.
  - `.btn-stack`: due o tre pulsanti uno sopra l'altro, 12 px tra loro
    (menu del telefono, Collaboriamo, «Hai fretta?»).
  - Un solo nome per una sola azione: «Richiedi un preventivo gratuito» dove
    il pulsante guida una sezione, «Richiedi un preventivo» dove lo spazio è
    poco (intestazione, barra del telefono, footer). Mai «Prenota».
  - Sotto i 380 px i pulsanti perdono la freccia decorativa e un po' di
    margine interno: l'etichetta lunga sta su una riga anche a 320 px, dove
    prima andava a capo. Dentro un riquadro, sotto i 380 px, 14 px di testo
    e 16 px di margine: «Richiedi un preventivo gratuito» e «Message me on
    WhatsApp» stanno su una riga anche lì. Verificato su ogni pagina a otto
    larghezze, menu del telefono compreso: nessun pulsante su due righe.
  - Durante l'invio del modulo: `aria-busy`, un anello che gira e
    l'etichetta "Invio in corso…".
- **Link** — `.link-more`: filetto d'oro sotto l'etichetta, su cui al
  passaggio si disegna da sinistra un filetto nel colore del testo; freccia
  che scorre. `.link-line`: lo stesso filetto, senza freccia (footer, liste).
  `.nav-link`: filetto d'oro sotto la voce del menu e sotto la pagina attiva.
- **Cornice delle foto** — `.frame`: angoli quasi vivi (2 px), fondo beige
  mentre l'immagine arriva, filetto disegnato sopra. Dentro un link la foto
  si avvicina del 3,5% al passaggio.
- **Campi e chip** — `.field`: fondo `field`, bordo `--field-border` (3:1),
  16 px (sotto iOS zooma), altezza 52 px; al focus bordo carbone e alone
  `--focus-ring`; con errore bordo e alone rossi. `.field-error`: un punto e
  il messaggio, che scende in 0,35 s. `.chip`: selezionata con bordo carbone
  doppio e fondo `accent-soft`.
- **Modulo di richiesta** — i tre passi per nome e numero, con una linea d'oro
  che cresce sotto (`role="progressbar"` per i lettori di schermo); ogni passo
  entra con una breve dissolvenza; il messaggio del server arriva in un
  riquadro con filetto rosso a sinistra. Il modulo resta collegato al server
  com'era: il "ricevuta" compare solo dopo il salvataggio.
- **Apertura della home** — `.hero`: la fotografia sotto tutta la prima
  schermata (`min(92svh, 46rem)` al telefono, `min(100svh, 60rem)` da tablet),
  l'intestazione trasparente sopra. Occhiello «Bartender privato · Roma e
  provincia» con filetto, il titolo «Il cocktail bar, / a casa tua.»
  (`.hero-title`, l'ultima riga in corsivo e rientrata da tablet), una frase,
  il pulsante «Richiedi un preventivo gratuito» e «Scopri il servizio», che
  scende alla sezione I invece di portare via dalla pagina. In fondo, sopra
  un filetto, due fatti veri (`hero.facts`: da quando ha 16 anni, le navi da
  crociera), ciascuno dopo un trattino champagne. L'indicatore di
  scorrimento non c'è più: la riga dei fatti fa da bordo inferiore e il
  link porta giù. `.hero-scrim` vela la foto dove sta il testo. Su ogni
  schermo, da 320×568 a 1920×1080 e col telefono in orizzontale, il titolo
  sta su due righe e il pulsante è nella prima schermata.
  **Al telefono** (dal 30 novembre 2026) la foto è la parte alta dello
  schermo e non più una trama sotto un blocco di testo: il velo è leggero
  dove non c'è scritto nulla e il testo porta la sua notte
  (`.hero-content::before`), che si addensa poco sopra l'occhiello, quindi
  il contrasto non dipende più dall'altezza dello schermo (occhiello 10:1,
  titolo 15:1, testo 12,8:1 su iPhone 13, SE e Pixel 7). Il testo parte da
  `max(9rem, 30svh)`, «Scopri il servizio» sparisce sotto i 640 px (si
  scende scorrendo) e la frase passa a 16 px. Lo strato della foto si ferma
  all'84% dello schermo: un'immagine che copre tutta la finestra è per
  Chrome uno sfondo e non conta come elemento più grande, e la misura
  ricadeva sul nome nell'intestazione in attesa del font. Da 1280 px il
  sigillo sta sopra il bicchiere della foto.
  **Revisione del 30 novembre 2026, terza parte**: al telefono la notte
  sotto il testo era al 94–97% dall'occhiello in giù, un blocco nero sopra
  il bicchiere; ora è 72 → 84% in cima al testo e 88% nel mezzo, e arriva al
  95% solo in fondo, così il bicchiere e le luci si intravedono dietro le
  parole. Misurato sotto le lettere: occhiello 7,8:1 a 320 px e 10,6:1 a
  375, titolo 13,5:1, frase 11,6:1 — AAA ovunque. Lo strato della foto si
  dissolve prima di finire (`.hero-media`, una maschera), quindi il velo più
  chiaro non mostra il bordo. La foto ha il suo testo alternativo, preso
  dalla libreria Media (era `alt=""`). Il sigillo è più piccolo (9,5 rem) e
  più tenue (70%).
- **Sezioni della home** (`src/components/pages/HomePage.tsx`), una domanda
  per sezione:
  - **I. Il servizio** (`#servizio`) — perché un bartender privato: il
    titolo «Tu pensi agli ospiti. / Al cocktail bar penso io.», una frase,
    tre punti numerati 01–03 (`.item-list`) e il link alla pagina del
    servizio. Tre composizioni degli stessi blocchi: al telefono titolo,
    foto orizzontale, punti; al tablet il titolo sopra una riga con le due
    foto + i punti; da 1024 px titolo e punti a sinistra (7 colonne) e le due
    foto a destra dall'occhiello al link. Le due foto sono **una coppia
    impilata** (30 novembre 2026, terza parte): una sopra l'altra, con lo
    stesso spazio dei mosaici, alte insieme quanto il testo accanto (3 : 2,
    `flex`), così foto e testo cominciano e finiscono sulle stesse righe. Era
    la piccola appoggiata sull'angolo della grande (`.stacked-photo`, tolta),
    che finiva a un'altezza diversa a ogni larghezza e lasciava a 1024 px
    220 px di vuoto sotto le foto.
  - **II. Le occasioni** — fascia avorio (`.tone-day`) aperta dallo slider
    delle feste (`OccasionSlider`, più sotto). Il titolo da solo: le pillole
    «Altre occasioni» (diciottesimi, lauree) sono tolte, perché quelle feste
    sono già nello slider, nel menu del telefono e nel footer. Tre schede allineate: foto 4:5, titolo, una riga,
    un cerchio con la freccia (`.arrow-circle`) **centrato sulla prima riga
    del titolo**, che si riempie al passaggio. Da 1024 px ogni scheda è tre
    righe di una griglia condivisa (`grid-rows-subgrid`): un titolo su due
    righe abbassa anche le altre due, e i tre testi partono alla stessa
    altezza. Al tablet tre righe con la foto accanto; al telefono la foto
    sopra. **Tra due schede un filetto** (1° dicembre 2026, `.occasion-grid`):
    da 1024 px verticale, a metà dello spazio di 40 px tra le colonne e
    accanto ai soli testi — dal titolo al piede della riga, mai accanto a una
    foto — come la riga tra le colonne di una pagina stampata; sotto i
    1024 px orizzontale tra le righe, alla stessa distanza che le separava
    prima (24 + 24 px al telefono, 20 + 20 al tablet).
  - **III. La carta** — fascia scura con grana: la sua frase in corsivo
    attraversa la fascia sotto l'occhiello (display-2, virgolette champagne);
    la virgoletta d'apertura è **nel testo**, primo carattere della frase:
    sospesa nel margine finiva a 8 px dal bordo di un telefono. Sotto, a
    sinistra la frase su come lavora e «Vedi la carta», a destra tre cocktail
    «in evidenza» come carta da bar (righe da 18 → 24 px sopra e sotto); da
    1024 px il link scende al piede dell'elenco, così i due lati finiscono
    sulla stessa riga. **Senza foto dal 1° dicembre 2026**: il mosaico di tre
    foto che chiudeva la sezione è tolto, con i suoi campi nel pannello
    (`homePhotos.mood1–3`); la sezione è 281 px più corta al telefono, 252 a
    1440.
  - **IV. Chi sono** — il ritratto a sinistra, che accompagna il testo
    mentre si legge (`sticky` da 768 px; 3:4 al tablet accanto alla colonna
    più lunga, 4:5 da 1024); a destra titolo, frase, formazione numerata
    (`.fact-list`) e «La mia storia».
  - **V. Domande frequenti** — titolo a sinistra, le prime cinque domande
    generali a destra, «Tutte le domande». Sul `paper-2` del tema e non più
    su una seconda fascia avorio: di notte la fine della pagina ora scende di
    tono — carbone, espresso, la notte più fonda del footer — dove una fascia
    avorio tra due scure si accendeva e si spegneva subito prima della
    richiesta. Di giorno non cambia nulla: avorio, beige, notte. La fascia
    avorio della home resta una sola, quella delle occasioni.
  - Poi il footer. **Dal 1° dicembre 2026 la home finisce con le domande**:
    la fascia «Preventivo gratuito» con il modulo rapido è tolta (sotto,
    «Contatto finale»). Per chiedere un preventivo restano il pulsante
    dell'apertura, quello dell'intestazione da 1024 px, la barra del
    telefono, il menu e «Richiedi un preventivo» nei contatti del footer.
- **Domande** — `FaqList` usa `<details>` nativi (`.faq-item`): tastiera,
  ricerca nella pagina e lettura dei motori gratis. Lo stesso ritmo degli
  elenchi numerati (22 → 30 px attorno a ogni domanda), il cerchio `+`
  centrato sulla prima riga e a 32 px dalla domanda, la risposta 16 px sotto
  la domanda. Dove il browser sa animare verso `auto` (`interpolate-size`) la
  risposta si apre in 0,45 s; ovunque le parole salgono in dissolvenza
  (`.faq-answer`); con "riduci movimento" sempre subito.
- **Contatto finale** — `FinalCta`, in fondo alle pagine interne (la home
  non lo ha più dal 1° dicembre 2026): fascia scura,
  l'occhiello «Preventivo gratuito» (prima un filetto senza parole), titolo
  grande, pulsante e WhatsApp (se configurato), e il sigillo. Sotto si
  attacca al footer con lo spazio stretto della scala (`band`): sono la
  stessa notte, e con due sezioni intere di margine c'erano 225 px di nero
  tra le due. Da 1024 a 1279 px la colonna dei pulsanti prende 5 colonne su
  12 (da 1280, 4): a 272 px «Richiedi un preventivo gratuito →» andava su
  due righe. Il **modulo rapido** che in home prendeva il posto del
  pulsante (`quickStart`: i tre passaggi della richiesta e, in un riquadro,
  le prime quattro domande — che festa, quando, dove, quanti ospiti — in un
  modulo `GET` verso `/richiedi-preventivo`) è tolto con la fascia dal 1°
  dicembre 2026, con il suo CSS (`.quick-start`, `.qs-grid`). La pagina della
  richiesta legge ancora quelle risposte dal suo indirizzo (`evento`, `data`,
  `zona`, `ospiti`, e scarta date passate e valori inventati), per
  qualsiasi link che le porti.
- **Intestazione** — il nome in Cormorant, quattro voci (Il servizio,
  Cocktail, Chi sono, FAQ), lingua, tema, pulsante. Nessun menu a tendina.
  Da 1024 px una griglia a tre colonne con le due esterne che si dividono lo
  spazio: le quattro voci stanno al centro della pagina da 1280 px; a 1024
  la colonna dei pulsanti prende ciò che le serve e il pulsante non va mai
  su due righe (`whitespace-nowrap`). 80 px in cima, 64 mentre si legge.
  Lingua, tema e pulsante stanno a **distanze uguali all'occhio** — 16 px a
  1024, 20 da 1280 — perché il selettore lingua restituisce il margine del
  suo ultimo link (`-mr-2`): prima i 12 px di spazio diventavano 20 prima del
  cerchio e restavano 12 dopo. «IT / EN» è a 13 px come gli occhielli (era
  12), e tra le colonne dell'intestazione ci sono 32 px a 1024 e 40 da 1280:
  «FAQ» e «IT» erano a 32 px l'uno dall'altro, ora a 40.
  Trasparente sopra la foto della home e in cima alle pagine; appena si
  scorre, la superficie (`.header-surface`, uno strato a sé) diventa carta
  traslucida con una sfocatura dietro (pieno dove il browser non la
  supporta) e la barra si abbassa di 8 px. La sfocatura sta su uno strato
  separato e non sull'`<header>`: un `backdrop-filter` sull'intestazione la
  renderebbe il contenitore del menu fisso, alto 64 px.
- **Pulsante del menu** — una parola e due linee («Menu», `.menu-toggle`):
  le linee da sole sono una convenzione, la parola lo dice. All'apertura la
  parola scorre su «Chiudi» (le due parole condividono una cella di griglia,
  quindi il pulsante non cambia larghezza) e le linee si incrociano. Nome
  accessibile «Apri il menu» / «Chiudi il menu», che contiene la parola
  visibile (WCAG 2.5.3).
- **Menu del telefono** (`#site-menu`, `.site-menu`) — la notte del bar su
  tutto lo schermo, in entrambi i temi (`tone-night`, grana, una luce calda
  in alto dove sta il pulsante e un'ombra espresso in basso). Si apre come
  un **cerchio che cresce dal pulsante** premuto (il centro è misurato al
  tocco) e si richiude dentro di lui; i nomi delle pagine salgono da una
  maschera uno dopo l'altro, il resto arriva subito dopo. Dall'alto:
  - «Pagine»: le quattro voci grandi (2,05–2,8 rem), ciascuna con il suo
    numero e **una riga che dice cosa c'è** («Cosa porto e come funziona»,
    «Classici, freschi e analcolici»…), freccia a destra; la pagina in cui
    si è sta in oro con un punto;
  - «Per quale festa»: le pagine dei tipi di festa come pillole;
  - sotto **un solo filetto**, le cose piccole: Collaboriamo, Journal e le
    pagine del pannello segnate per i link, poi la lingua per esteso,
    «Italiano / English», come coppia di pillole (prima i link galleggiavano
    tra le pillole e un secondo filetto);
  - in fondo, **fissato al bordo dello schermo** mentre il resto scorre sotto
    (`.menu-dock`): «Richiedi un preventivo gratuito», WhatsApp tonale se il
    numero è impostato (12 px sotto, `.btn-stack`), e la disponibilità
    («Rispondo io, anche quando sono a bordo.») se c'è. Sotto l'ultimo
    pulsante 20 px, o la tacca del telefono più 12 (erano 12 px in tutto).
    Su un iPhone SE il pulsante resta nella prima schermata.

  Comportamento: lo scorrimento della pagina è bloccato su `<html>` (l'unico
  che regge su iOS Safari) e la larghezza della barra di scorrimento è resa
  come margine, così nulla salta; il menu scorre da solo e trattiene il
  gesto (`overscroll-behavior: contain`). Tutto il resto della pagina è
  `inert`, quindi `Tab` gira tra barra e menu. `Esc` chiude e rimette il
  focus sul pulsante; qualsiasi link lo chiude, anche quello della pagina in
  cui si è (che non cambia indirizzo); passare a desktop lo chiude e sblocca
  lo scorrimento. Chiuso è `visibility: hidden` dopo l'animazione: fuori dal
  `Tab` e dai lettori di schermo. Con «riduci movimento» appare e basta.
  Durante l'apertura l'intestazione si posa sulla notte del menu, con una
  banda sfumata che lascia scorrere i link sotto il nome. Provato con 24
  controlli automatici (§ 4.8).
- **Barra del telefono** — `MobileActionBar`: compare dopo l'apertura
  (560 px di scorrimento) e si fa da parte dove la pagina mostra già i suoi
  pulsanti, gli elementi marcati `data-cta-zone` (apertura della home e delle
  pagine dei tipi di festa, riquadro di Collaboriamo): due
  pulsanti uguali uno sopra l'altro sembravano un errore. Dal contatto finale
  (`data-cta-zone="end"`) in giù resta nascosta, perché sotto c'è solo il
  footer; un secondo
  IntersectionObserver con l'area estesa sopra lo schermo lo sa anche dopo
  uno scorrimento velocissimo. Non c'è nel modulo. **Dal 30 novembre 2026
  (terza parte)** anche il footer è `data-cta-zone="end"`: sulle pagine che
  chiudono senza il contatto finale (Collaboriamo, privacy e cookie, 404) la
  barra restava sopra le ultime righe del footer — a 820 px copriva
  «© 2026 Cordiale», «Privacy policy» e «Torna su» fino in fondo alla
  pagina. Il pulsante del preventivo prende lo spazio e WhatsApp solo quello
  che gli serve (sotto i 360 px resta il glifo, con il nome per i lettori di
  schermo): a metà ciascuno, «Richiedi un preventivo» andava su due righe
  dentro la pillola a 375 e 320 px (74 px di altezza, ora 54).
- **Footer** — compatto dal 1° dicembre 2026, su tutte le pagine: fascia
  scura con grana; il nome piccolo in Cormorant (`.footer-mark`, 30 → 40 px:
  una firma in fondo alla pagina, non una seconda testata; `aria-hidden`,
  il link alla home è nell'intestazione); tre colonne — Esplora, Occasioni,
  Contatti — due affiancate e i contatti sotto al telefono, tre da 640 px,
  accanto al nome da 1024; solo i contatti e i profili davvero impostati;
  poi il filetto e la riga legale con «Torna su». Spazi propri, più stretti
  della scala: 48 → 56 px sopra, 32 → 40 sotto (più la tacca del telefono),
  40 → 48 prima del filetto. I link sono alti 36 px al dito e 28 col mouse
  (`.footer-link`; `.tap-target`, 44 px, li faceva lunghi come un secondo
  menu), ben sopra i 24 px di WCAG 2.5.8. Tolti l'occhiello con il filetto
  («Bartender privato · Roma e provincia»), la frase del brand grande su due
  righe («Il cocktail bar, a casa tua.»), la zona servita e **il nome a
  tutta larghezza** (`.wordmark-mega`), con i loro campi nel pannello
  (`brand.claim`, `contact.serviceArea`): l'occhiello resta in apertura e
  sulle pagine interne, Roma e provincia nell'apertura, nelle domande e nei
  metadati. Da 987 a 647 px al telefono, da 892 a 444 al tablet, da 906 a
  402 su un laptop. Un testo svuotato dal pannello (la disponibilità) non
  lascia un `<p>` vuoto.
- **Passaggi** — `StepList` (pagina del servizio e page builder): numero
  grande in `accent`, filetto che parte dal numero, poi titolo e riga con le
  stesse classi degli elenchi (`.title-item`, `.item-body`).
- **Elenco numerato** — `.item-list`: numero nella sua colonna
  (`.num-item`), titolo (`.title-item`), una riga (`.item-body`), un filetto
  tra le voci, 22 → 30 px sopra e sotto ogni voce (erano 18 → 24). I tre
  punti del servizio e i tre passaggi della richiesta sono lo stesso elenco.
- **Fatti** — `.fact-list`: un fatto per riga, numerato come la carta da bar
  (`.bar-no`), 15 → 20 px sopra e sotto (erano 14). La formazione in «Chi
  sono», in home e nella sua pagina.
- **Riquadro** — `.panel`: fondo `paper-2`, bordo forte, raggio 4 px, un solo
  padding: 24 px al telefono, 40 da 1300 px (era 24 → 32); sotto i 380 px
  16 px ai lati. `.panel-rule` è una piega da bordo a bordo dentro il
  riquadro. Lo usano «In breve» accanto alle pagine feste,
  «Scrivimi come professionista» in Collaboriamo, «Hai fretta?» nel
  preventivo, il riferimento nella conferma. «In breve» e l'indice degli
  articoli prendono 5 colonne su 12 tra 1024 e 1279 px (4 da 1280), come la
  colonna dei pulsanti del contatto finale.
- **Schede dei pacchetti** — `PackageCard`: 24 / 28 / 32 px di padding;
  riempiono la cella e tengono prezzo e pulsante in fondo, così una riga di
  schede finisce su una riga; l'occhiello riserva davvero due righe (3em,
  era 2,1em) e «In evidenza» è allineato al testo.
- **Cerchio con freccia** — `.arrow-circle`: 44 px, bordo sottile, si
  riempie del colore del testo al passaggio o al focus della scheda. Della
  stessa famiglia dei cerchi delle domande (che si chiudono con il bordo
  pieno quando la risposta è aperta) e del pulsante del tema.
- **Raggi** — due forme e non una terza: tondo quello che si tocca
  (pulsanti, pillole, cerchi), quasi squadrato quello che contiene (2 px le
  foto, 4 px campi, scelte del modulo e riquadri).
- **Immagini mancanti** — `Media` mostra un segnaposto tratteggiato
  (`.placeholder-hatch`); dove una foto è facoltativa la pagina usa
  `mediaExists()` e la omette.

- **Fascia avorio** — `.tone-day`, il contrario di `.tone-night`: impone i
  valori del tema chiaro a una sezione in entrambi i temi. La usano le
  occasioni della home, «Quanto costa» nel servizio, «Come lavoro» in Chi
  sono e le domande delle pagine feste: **una per pagina**. Di notte la home
  alterna così copertina scura, una doppia pagina chiara e le fasce scure;
  di giorno quelle sezioni restano sul `paper-2`. I contrasti sono quelli
  del tema chiaro (§ 4.2).
- **Grana** — `.grain`: un tassello di rumore grigio al 5,5% (SVG
  `feTurbulence` in un `data:` URI, 180 px, ripetuto) sopra il colore e
  sotto il contenuto: apertura della home, «La carta», contatto finale,
  footer, menu del telefono. Abbassa il contrasto di poco (titolo
  dell'apertura 15:1 invece di 16,6:1).
- **Slider delle occasioni** — `OccasionSlider`
  (`src/components/blocks/OccasionSlider.tsx`, `.occasion-slider`), dal 1°
  dicembre 2026 al posto del nastro (`Ribbon`), che faceva uscire i nomi dai
  bordi dello schermo e non si poteva fermare. In cima alla fascia delle
  occasioni, i nomi delle pagine feste nello stesso corsivo grande (42 px al
  telefono → 80), ognuno con «N° 01», la stella a quattro punte (`Spark`) e
  una freccia — numero e freccia disegnati dal CSS (un contatore e due
  pseudo-elementi), così il testo del link verso ogni festa è il suo nome e
  basta ([`20`](20-audit-seo-dicembre-2026.md), I3); un nome in inchiostro e uno champagne, alternati. Ogni slide
  è una parte intera della colonna — una al telefono, due da 640 px — e
  nessuna resta a metà sullo schermo: ogni nome è sempre intero. Un nome
  lungo va su due righe dentro la sua slide (in inglese «Graduation
  parties» al tablet) e i nomi partono tutti dalla stessa riga. Tra due
  slide un filetto verticale, a metà dello spazio. Si muove con lo
  scorrimento del browser — swipe, trackpad, le due frecce, Tab — e si ferma
  sempre sul bordo di una slide (`scroll-snap-type: x mandatory`); uno
  swipe verticale fa scorrere la pagina. Sotto, una linea mostra quanta
  parte è sullo schermo e dove; le frecce sono i cerchi da 44 px della
  famiglia di `.arrow-circle`, spente alle due estremità. **Scorre anche da
  solo** (dal 1° dicembre 2026, su richiesta): una slide ogni **3,5
  secondi** (`AUTOPLAY_MS` in `OccasionSlider.tsx`; era 5), e dall'ultima
  torna alla prima. **Sempre attivo**: il pulsante per fermarlo e farlo
  ripartire è stato tolto su richiesta del proprietario. È una scelta
  consapevole: WCAG 2.2.2 chiede un modo per fermare un contenuto che si
  muove da solo per più di 5 secondi; restano le pause temporanee, che non
  lo spengono mai — si ferma con il puntatore sopra, con un dito sopra, con
  il focus da tastiera dentro, fuori dallo schermo (meno di metà visibile) e
  con la scheda in secondo piano, e riparte da solo appena smettono — e con
  «riduci movimento» non si muove mai da solo. Ogni movimento — uno swipe,
  una freccia, un link raggiunto con Tab — fa ripartire il conto. Ai lettori
  di schermo non cambia nulla: l'elenco dei cinque link resta lo stesso e
  nell'ordine. È una navigazione vera
  (`<nav aria-label="Le occasioni">`, ogni nome apre la sua pagina); senza
  JavaScript scorre a mano come prima. L'elenco è lui stesso il contenitore
  che scorre, con 6 px attorno per l'anello del focus (`--focus-room`):
  con un contenitore esterno l'ultima slide si fermava 6 px fuori dalla
  colonna.
- **Sigillo** — `Seal`: un timbro rotondo con il calice al centro e una riga
  di testo attorno («Cordiale · Bartender privato · Roma e provincia ·»),
  sopra la foto dell'apertura da 1280 px e nel contatto finale al posto del
  calice di prima. `aria-hidden`.
- **Carta da bar** — `.bar-list`, `.bar-row`, `.bar-no`: «N° 01», il nome,
  una riga di puntini in champagne, gli ingredienti; al telefono gli
  ingredienti vanno sotto il nome e i puntini spariscono. 18 → 24 px sopra e
  sotto ogni drink (erano 16). La usano «La carta» in home e la pagina
  Cocktail (con i capitoli I, II, III a sinistra, fissi mentre si scorre).
  Il numero sta accanto al titolo del drink, non dentro: il titolo `h3` è il
  nome e basta («Negroni», non «N° 01Negroni»). `.bar-no` è anche il numero
  di indici, capitoli, fatti e voci del menu.
- **Prosa** — `.prose-cordiale` (pagine feste, articoli, pagine legali):
  misura propria, `--container-measure` = 34 rem (`max-w-measure`), al
  massimo 74 battute misurate: era la colonna a deciderla, fino a 42 rem, e su un
  laptop le righe arrivavano a 86 battute (misurate). La usano anche la riga
  «Altre occasioni» sotto il testo delle feste e l'avviso e la data delle
  pagine legali, così i bordi coincidono. Titoli più staccati dal paragrafo
  prima (44 → 60 px) e vicini al loro; voci degli elenchi 13 px l'una
  dall'altra, il trattino d'ottone centrato sulla prima riga a ogni a capo.
- **Apertura delle pagine interne** — `PageHero`: luce calda dall'angolo
  (`.page-glow`, due gradienti radiali). Con una foto che esiste davvero,
  da 1024 px testo a sinistra (7 colonne) e foto a destra (5, proporzione
  5:6), al telefono la foto sotto il testo (4:3). La usano Chi sono (il
  ritratto), il servizio (`homePhotos.service1`) e le pagine feste (la foto
  della pagina, o quella del suo tipo di evento finché non c'è, con l'`alt`
  scritto per quella foto nella libreria). `variant="form"` per il modulo:
  titolo più piccolo e spazi stretti al telefono, così la prima domanda è
  nella prima schermata.
- **Indice e «In breve»** — accanto al testo delle pagine feste e degli
  articoli, da 1024 px, una colonna che segue la lettura: «In questa pagina»
  (i `##` del testo, numerati, con ancore generate da `markdownHeadings`) e,
  nelle feste, i punti chiave con il pulsante del preventivo che porta già
  il tipo di evento. Al telefono i punti chiave stanno subito dopo
  l'apertura e il pulsante è nella barra in basso.
- **Capitoli** — domande frequenti e cocktail: numero romano, nome e conteggio
  a sinistra, fissi mentre si scorre; le voci a destra. In apertura, i temi
  come pillole (`.menu-chip`) che portano al capitolo.

## 4.6 Spaziature e griglia

- Contenitore: `max-width: 86rem`; margine laterale 1,25rem al telefono,
  2,5rem da 768 px, 4rem da 1280 px (mai sotto i 16 px, rispettando le
  tacche dei telefoni).
- **Una scala sola** (30 novembre 2026), sette token in `@theme`
  (`src/app/globals.css`, «Vertical rhythm»), fluidi da un telefono di 390
  px a un laptop di 1440, che Tailwind trasforma in classi (`py-section`,
  `mt-title`, `gap-x-gutter`…). Nel markup si scrive a cosa serve lo spazio,
  mai un numero:

  | Token | Telefono → laptop | Prima (fino al 30/11, 2ª parte) | Dove |
  | --- | --- | --- | --- |
  | `section` | 72 → 116 px | 64 → 112 | Sopra e sotto il contenuto di ogni sezione (`.section`); tra due contenuti 144 → 232, con il cambio di colore a metà |
  | `band` | 44 → 72 px | 40 → 64 | Un attacco stretto: lo slider in cima alle occasioni, il contatto finale sul footer |
  | `eyebrow` | 18 → 24 px | 16 → 22 | Occhiello → titolo |
  | `title` | 22 → 32 px | 20 → 28 | Titolo → primo paragrafo |
  | `block` | 48 → 80 px | 40 → 64 | Il gruppo del titolo → ciò che introduce; i blocchi impilati al telefono |
  | `cta` | 32 → 48 px | 28 → 40 | Contenuto → il link o il pulsante che lo chiude |
  | `gutter` | 40 → 80 px | 40 → 72 | Tra le colonne |

  Prima ogni sezione aveva i suoi valori: tra due contenuti consecutivi
  della home c'erano 164, 192, 244, 245, 288, 352 e 225 px; poi 215 ovunque
  a 1440 px (128 al telefono), con due eccezioni volute (il nastro, il
  footer). **Revisione del 30 novembre 2026, terza parte**: gli spazi
  *dentro* le sezioni crescono di un quinto–un quarto (`title`, `block`,
  `cta`), perché titolo, frase e contenuto si leggevano come un blocco
  denso; la distanza tra due sezioni, già ampia, cresce poco (232 px a 1440,
  144 al telefono). Altezza della home: 7026 → 7695 px a 1440, 8859 → 9243
  px a 390, a parità di contenuti (meno le pillole delle occasioni).
- Le aperture delle pagine interne (`PageHero`): `block` sopra, `section`
  sotto (la metà della distanza tra due sezioni, come le altre); `block`
  sotto nelle aperture compatte; più strette al telefono per il modulo.
- Griglia a 12 colonne da `lg`; le composizioni sono asimmetriche dove
  servono (7/5 nel servizio, 5/7 nelle domande) e in due metà uguali dove
  due blocchi pesano uguale (la carta, il contatto finale). Niente più
  schede sfalsate.
- Misura di lettura: 65–75 battute (`max-w-xl` / `max-w-2xl`); la prosa
  lunga ha la sua, 34 rem (`max-w-measure`, § 4.5, «Prosa»).
- Colonne laterali strette (contatto finale, «In breve», indice degli
  articoli): 5 colonne su 12 tra 1024 e 1279 px, 4 da 1280. Con 11 spazi da
  64 px una colonna a 1024 px misura 20 px, e 4 colonne (272 px) non
  bastavano per un pulsante con l'etichetta lunga.
- `.render-lazy` (`content-visibility: auto`) su «La carta» e sulle domande
  della home: il browser le impagina solo quando si avvicinano (§ 4.9). Non sul
  footer né sul contatto finale: fuori schermo non vengono dipinti, e gli
  strumenti di verifica del contrasto leggevano allora il loro testo chiaro
  sullo sfondo avorio della pagina, segnalando errori che non esistono.

## 4.7 Movimento

Leggero e fatto in casa: CSS e un piccolo componente
(`src/components/site/ScrollReveal.tsx`), nessuna libreria.

1. **L'apertura della home** — solo CSS. Un velo notturno si alza sulla foto
   (1,2 s) mentre questa si assesta da un leggero ingrandimento (2,2 s);
   l'occhiello appare, le due righe del titolo salgono da dietro una maschera
   una dopo l'altra, poi il testo, i pulsanti e la riga dei fatti: circa 1,5 s
   in tutto, con il pulsante leggibile e cliccabile dal primo secondo (prima
   arrivava a 2 s). La foto non parte mai trasparente: è l'elemento più grande della
   pagina, e un'immagine trasparente ritarderebbe la misura del caricamento.
2. **Le aperture delle pagine interne** — occhiello e introduzione in
   dissolvenza; il titolo sale senza dissolvenza, per lo stesso motivo.
3. **Le sezioni allo scorrimento** — gli elementi con `data-reveal` salgono
   di 20 px in dissolvenza (0,8 s; lo spostamento 0,95 s); le foto
   (`data-reveal="image"`) si aprono da un ritaglio più stretto (1,1 s).
   Partono poco prima di essere del tutto in vista, così sono già in
   movimento quando l'occhio ci arriva. Una volta sola, scaglionate dentro un gruppo. Sono
   nascosti **solo** gli elementi ancora sotto la piega, e solo dopo che il
   JavaScript ha verificato di poterli mostrare: senza JavaScript, per un
   crawler o con "riduci movimento" tutto è visibile da subito.
4. **Microinterazioni** — filetti che si disegnano sotto link e voci di menu,
   frecce che scorrono (anche sulle schede delle occasioni, il cui titolo
   prende l'espresso), foto che si avvicinano, campi con alone al focus,
   errori che scendono, chip, la risposta delle domande che si apre, il
   pulsante dell'intestazione che si riempie, menu del telefono, cambio di
   tema. Solo `transform`, `opacity`, colori e, per le risposte, l'altezza.
5. **Legato allo scorrimento** — il sigillo ruota mentre la pagina scorre
   (`animation-timeline: scroll()`): si muove solo quando si muove chi
   legge, mai da solo, e si ferma con lui — niente da mettere in pausa
   (WCAG 2.2.2). Senza supporto o con «riduci movimento» è fermo. **Dal 30
   novembre 2026 (terza parte)** è quasi impercettibile, atmosfera e non
   spettacolo: 18° in tutta la pagina (era un giro intero), circa 2° mentre
   l'apertura è sullo schermo. Il nastro delle occasioni, che derivava di
   lato con lo scorrimento (il 3% della sua riga, dopo essere rimasto fermo
   a metà corsa per una timeline `view()` agganciata al contenitore
   sbagliato), è sostituito dal 1° dicembre 2026 dallo slider (§ 4.5). Lo
   slider è l'eccezione voluta a questa regola: avanza da solo ogni 3,5
   secondi, sempre attivo (senza pulsante di pausa, su richiesta), ma si
   ferma sotto il puntatore, il dito o il focus e con «riduci movimento»
   resta fermo.
6. **Il cambio di tema** dissolve un tema nell'altro in 0,35 s (era 0,2: sulle
   fasce che passano da avorio a carbone sembrava un taglio).
7. **Mai** — scorrimento dirottato, parallasse, cursori personalizzati,
   animazioni necessarie per leggere, animazioni senza fine.

`prefers-reduced-motion: reduce` azzera durate e ritardi (le animazioni
finiscono subito nello stato visibile) e apre le risposte senza transizione.

## 4.8 Accessibilità

Requisiti trattati come vincoli di build, non come rifiniture.

- **Focus** — `:focus-visible` con outline `accent` da 2 px e offset di 3 px;
  nei campi un bordo pieno più un alone, anche con `:focus-within`: un campo
  data in Chrome ha quattro fermate da tastiera e sull'ultima (il pulsante
  del calendario) il campo non è `:focus`, e l'alone spariva.
- **Skip link** — primo elemento del DOM, visibile al focus; «Torna su» nel
  footer porta allo stesso punto.
- **HTML semantico** — un solo `h1` per pagina (l'occhiello dell'apertura è
  dentro l'`h1`), gerarchia dei titoli senza salti, numeri decorativi
  (romani, 01–03) nascosti ai lettori di schermo.
- **Form** — etichette associate, gruppi in `<fieldset>`, errori con
  `aria-invalid` e `aria-describedby`, focus sul primo campo da correggere,
  barra di avanzamento con nome e valore leggibili.
- **Menu** — `Esc` chiude il menu del telefono e riporta il focus sul
  pulsante; con il menu aperto il resto della pagina è `inert`.
- **Testo sopra la foto** — misurato a parte (axe non sa farlo): il colore di
  ogni riga contro il pixel più chiaro (99° percentile) della foto velata
  dietro le sue lettere. Minimi: titolo 9,1:1, occhiello 6,2:1 (al telefono,
  dopo aver scurito la parte alta del velo), testo 10:1, link e note sopra
  8:1, intestazione sopra 8:1. Rimisurati con la foto a piena definizione.
- **Verifica (24 ottobre 2026)** — axe con le regole WCAG 2.2 AA su 15
  pagine, telefono e desktop, in entrambi i temi: zero violazioni. Nessun
  testo sotto i 12 px, nessuno scorrimento orizzontale a 360, 390, 820, 1024
  e 1440 px. Movimento provato con e senza JavaScript e con "riduci
  movimento" (17 controlli); tastiera, interruttore del tema (12 controlli) ed
  eventi di conversione (18) provati con script. Restano da provare con uno
  screen reader vero.
- **Revisione di art direction (24 ottobre 2026)** — le stesse verifiche
  ripetute dopo le modifiche, tutte superate, più 25 controlli sulle
  chiamate all'azione: ogni pulsante e link della home cliccato su desktop e
  telefono fino alla pagina d'arrivo, i 18 link interni con risposta 200, e
  la barra del telefono seguita lungo tre pagine (nascosta sull'apertura,
  visibile a metà, nascosta accanto ai pulsanti finali e sul footer, di
  nuovo visibile risalendo). Il modulo è stato inviato davvero: richiesta
  salvata e pagina di conferma con il riferimento.
- **Missione premium (25 ottobre 2026)** — tutto ripetuto sulla nuova home:
  axe (WCAG 2.2 AA) su 15 pagine, telefono e desktop, chiaro e scuro: zero
  violazioni; la home anche con le regole «best practice», con le sezioni
  differite dipinte e le risposte aperte: zero. Nessuno scorrimento
  orizzontale su 15 pagine a 320, 360, 390, 430, 768, 1024, 1280, 1440 e
  1920 px. Testo sopra la foto: minimo 7,6:1 (occhiello al telefono).
  Movimento 17/17, interruttore del tema 12/12, eventi di conversione 20/20
  (compreso il modulo rapido, contato come intenzione al momento dell'invio,
  e nessun dato personale negli eventi), 41 controlli sulle chiamate
  all'azione (ogni link e pulsante della home, le quattro voci
  dell'intestazione, il menu del telefono con `Esc`, la barra del telefono,
  il modulo rapido che porta le risposte nel modulo vero in italiano e in
  inglese, le risposte sbagliate scartate). Nessun pulsante va a capo tra
  320 e 390 px; il titolo dell'apertura sta su due righe e il pulsante nella
  prima schermata a ogni misura, da 320×568 a 1920×1080. Il modulo è stato inviato davvero partendo dalla home:
  errori mostrati, stato di invio, risposta 201, pagina di conferma con il
  riferimento e riga nel database con le scelte fatte in home. CLS 0 al
  telefono e da desktop con rete e CPU rallentate.
- **Revisione del design system (30 novembre 2026, terza parte)** — axe
  (WCAG 2.0/2.1/2.2 A e AA) su 36 pagine × telefono e desktop × chiaro e
  scuro, sezioni differite dipinte e risposte aperte: zero violazioni; con
  il menu del telefono aperto, nei due temi: zero. Un solo `h1` e nessun
  livello saltato su 36 pagine; ogni `<img>` con `alt`, quello dell'apertura
  descrittivo (era vuoto). Tastiera: 69 fermate sulla home, desktop e
  telefono, tutte con anello visibile (prima una senza, il calendario).
  Scorrimento orizzontale: 0 su 324 combinazioni pagina × larghezza (320 →
  1440). Pulsanti: 1588 misurati su 36 pagine a 8 larghezze, menu compreso,
  nessuno su due righe (prima, tra 320 e 390 px, la barra del telefono su
  tutte le 17 pagine italiane, e a 1024 la colonna del contatto finale).
  Testo sopra la foto, misurato sotto le lettere: minimo 7,8:1 (occhiello a
  320 px). Dettagli in `18-revisione-design-system.md`.
- **Home più pulita e footer compatto (1° dicembre 2026, quarta parte)** —
  slider delle occasioni a 13 larghezze (320 → 1920) in italiano e 6 in
  inglese: ogni nome intero nella sua slide, nessuna slide a metà sullo
  schermo da ferma, le frecce avanzano di una slide e arrivano esattamente
  alla fine (linea in fondo, freccia spenta) e tornano all'inizio. Touch,
  con veri eventi di tocco su iPhone SE, iPhone 13, Pixel 7, Galaxy S9+ e
  iPad Mini: lo swipe orizzontale sposta lo slider e lo ferma sul bordo di
  una slide, quello verticale fa scorrere la pagina, il tocco su un nome
  apre la sua pagina. Tastiera: ogni nome raggiunto con Tab entra intero
  nello slider, con l'anello del focus non tagliato. axe su 36 pagine × 4
  configurazioni: zero violazioni; 69 fermate di tastiera sulla home, tutte
  con anello; scorrimento orizzontale 0 su 324 combinazioni; 1556 pulsanti,
  nessuno su due righe; `seo:check` in ordine. Richiesta di preventivo
  inviata davvero dal modulo (tre passaggi, telefono), ritrovata nel
  pannello. Dettagli in `19-home-slider-footer.md`. **Scorrimento
  automatico** (stesso giorno, ogni 3,5 s e senza pulsante): 15 controlli
  misurati nel browser — ferma a 2,5 s, una slide a 3,5 s e un'altra 3,5 s
  dopo, al telefono e al laptop; dall'ultima torna alla prima; solo le due
  frecce nei comandi; ferma fuori schermo e riparte quando entra; ferma con
  un dito sopra, sotto il puntatore e con il focus da tastiera, e riparte
  quando li si toglie; con «riduci movimento» ferma. Frecce, swipe, axe (0
  violazioni), tastiera (69 fermate con anello), scorrimento orizzontale (0
  su 324) e `seo:check` di nuovo in ordine.

## 4.9 Performance

- **JavaScript** — ~103 kB condivisi, come prima: nessuna libreria di
  animazione. `ScrollReveal` legge le posizioni dalle notifiche
  dell'IntersectionObserver invece di misurare ogni elemento, così non
  costringe il browser a impaginare tutta la pagina al caricamento.
- **Il corsivo resta della home** (30 novembre 2026) — numeri, capitoli,
  voce attiva del menu e citazione di Chi sono sono in tondo: un solo
  numerale in corsivo, anche nel menu nascosto, faceva scaricare il file da
  39 KB su ogni pagina. Lo slider delle occasioni e il titolo
  dell'apertura, che lo usano, sono in home, dove è precaricato.
- **Font** — precaricati solo Cormorant tondo e DM Sans (66 KB in tutto,
  contro i 115 KB di prima); il corsivo è precaricato solo dalla home, dove il
  titolo lo usa subito, e fuori dalla home non si scarica affatto (il nome
  nel footer è in tondo per questo). `font-display: swap` e font di riserva
  tarati: CLS 0. L'occhiello dell'apertura va a capo al punto su telefono,
  qualunque sia il font: lasciato alla larghezza, il font di riserva (più
  largo nelle maiuscole) andava a capo dove quello vero no, e l'apertura
  saltava di una riga quando il font arrivava.
- **Immagini** — `next/image` con AVIF e WebP e `sizes` su ogni istanza;
  `priority` solo sulla foto dell'apertura. Le foto nuove sono WebP a 80, tra
  45 e 93 KB alla dimensione piena. L'apertura (2400 px) e la foto
  dell'attrezzatura (1600 px) sono ricavate dai loro originali
  (`docs/photo-sources.md`): il file sorgente pesa di più, ma `next/image`
  serve la larghezza che serve, e la home al telefono scarica 1 KiB in più.
- **Rendering differito** — `content-visibility: auto` sulle sezioni basse
  della home.
- **Misure** (Lighthouse 12.6, telefono, build di produzione in locale, tre
  misure alternate con la versione precedente, mediane, 24 ottobre 2026):
  - rete e CPU simulate: home LCP 2,89 s (prima 2,95 s), landing dei
    matrimoni 2,49 s (2,42 s), CLS 0, punteggi 95–97 (95–98);
  - rallentamento reale di DevTools: home LCP 1,78 s (1,66 s), TBT 136 ms
    (244 ms), punteggio 98 (95); landing LCP 1,68 s (1,66 s), punteggio 97
    (97), peso 254 KiB (286 KiB).

  In entrambe le versioni una misura su tre della landing arriva a circa 3 s:
  è il titolo ridisegnato quando arriva il suo font, non una differenza tra
  le due. La home è più ricca (sette sezioni, più foto) e pesa di più; le
  pagine interne sono più leggere perché precaricano meno font e il corsivo
  non serve fuori dalla home.
- **Dopo la revisione di art direction** (stesso metodo, rete e CPU
  simulate): home al telefono punteggio 94 (prima 93), LCP 3,10 s (3,17 s),
  TBT 40 ms (100 ms), 355 KiB (354 KiB); desktop invariato, 100 con LCP
  0,69 s. La macchina era più carica che nella misura sopra: contano i
  confronti tra le due versioni, fatti nelle stesse condizioni.
- **Dopo la missione premium** (25 ottobre 2026; Lighthouse 12.6, telefono,
  rete e CPU simulate, misure alternate con la versione precedente nelle
  stesse condizioni, mediane):
  - home: punteggio 95 (prima 91), LCP 2,83 s (3,18 s), TBT 123 ms (155 ms),
    328 KiB (356 KiB); accessibilità e buone pratiche 100;
  - pagina del servizio: 97 (97), LCP 2,63 s (2,61 s);
  - pagina dei matrimoni, sette misure per parte: punteggio 97 (97), LCP
    2,60 s contro 2,49 s; la versione precedente oscilla tra 2,2 e 2,7 s,
    questa sta tra 2,5 e 2,7 s, e i tempi di disegno osservati sono gli
    stessi (titolo dipinto tra 140 e 250 ms in entrambe): la differenza è
    nella stima del simulatore, non nella pagina;
  - desktop, home: 100 (100), LCP 0,69 s (0,70 s), 369 KiB (404 KiB);
  - con il rallentamento reale di DevTools (tre misure per parte): home 98
    (96), LCP 1,79 s (1,77 s), TBT 124 ms (182 ms); matrimoni 99 (93), LCP
    1,70 s (2,96 s). In entrambe le versioni qualche misura della landing
    arriva a circa 3 s quando il titolo si ridisegna col suo font: qui una
    su tre, prima due su tre.

  In locale la categoria SEO risulta 66–69 in entrambe le versioni perché
  `robots.txt` blocca tutto finché `SITE_URL` contiene `localhost` (vedi
  `src/app/robots.ts`): è voluto. Con un indirizzo indicizzabile
  (`SITE_URL=http://127.0.0.1:3100`, una misura per pagina) le quattro
  categorie: home, versione inglese, servizio, matrimoni e modulo al
  telefono — accessibilità, buone pratiche e SEO 100 ovunque, prestazioni
  tra 93 e 99; home da desktop 100 in tutte e quattro.
- **Client component solo dove servono**: header, modulo, `ScrollReveal`,
  barra del telefono, editor admin.
