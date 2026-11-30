# 18 — Revisione del design system, pulizia visiva e coerenza (30 novembre 2026)

Terza parte del lavoro di design del 30 novembre, dopo il redesign
([`16`](16-redesign-novembre-2026.md)) e il restyling della home
([`17`](17-restyling-home.md)). Brief: tenere l'identità — palette editoriale
calda e scura, Cormorant Garamond + DM Sans, voce diretta e artigianale — e
togliere densità, micro-elementi in competizione, ripetizioni di link e
pulsanti, punti in cui gli elementi si toccano o il ritmo si spezza. La home
`/it` e `/en` al centro; layout, componenti e pagine interne allineati. Le
regole aggiornate sono in [`04-design-system.md`](04-design-system.md).

- **Metodo**: build di produzione in locale con i dati del seed e contatti
  fittizi (numero WhatsApp impostato e disponibilità vuota, come online);
  ogni sezione fotografata a 375, 768, 1024, 1280 e 1440 px nei due temi,
  prima e dopo; distanze, altezze, contrasti e sovrapposizioni misurati nel
  browser con script, non stimati. Per i «prima» la versione precedente
  (commit `9674eb1`) è stata costruita e servita accanto alla nuova e
  misurata con gli stessi strumenti.

## 1. Cosa non andava

| # | Dove | Problema | Misura |
|---|---|---|---|
| R1 | Barra del telefono | Due metà uguali: «Richiedi un preventivo» andava su due righe dentro la pillola | 74 px invece di 54, su tutte le 17 pagine italiane a 320, 360 e 390 px |
| R2 | Barra del telefono → footer | Sulle pagine senza contatto finale restava sopra le ultime righe del footer; tra 768 e 1023 px il footer aveva 48 px sotto una barra di quasi 80 | A 820 px sulla privacy copriva «© 2026 Cordiale», «Privacy policy», «Cookie policy», «Torna su» a ogni posizione da 2100 px in giù |
| R3 | Colonne strette, 1024–1100 px | Pulsanti con l'etichetta su due righe | «Richiedi un preventivo gratuito →» nella fascia di chiusura di tutte le pagine interne (colonna di 278 px); «Richiedi un preventivo →» in «In breve» (220 px); la colonna degli articoli |
| R4 | Intestazione | Lingua, tema e pulsante a distanze diverse; voci e lingua quasi attaccate | 20 px prima del cerchio, 12 dopo; «FAQ» → «IT» 32 px a 1024 |
| R5 | I. Il servizio | La foto piccola appoggiata sull'angolo della grande, a un'altezza diversa a ogni larghezza | A 1024 px 220 px di vuoto sotto le foto, accanto ai punti |
| R6 | II. Le occasioni | «Altre occasioni:» con due pillole accanto al titolo, feste già nel nastro, nel menu e nel footer | — |
| R7 | III. La carta | Virgoletta d'apertura sospesa nel margine | A 375 px a 8 px dal bordo dello schermo |
| R8 | III. La carta | Mosaico in proporzioni fisse: i due lati finivano sulla stessa riga solo a 1440 | Spazi di 12–20 px |
| R9 | Ritmo cromatico | Di notte, una fascia avorio (le domande) tra due fasce scure subito prima della richiesta | Carbone → avorio → notte fonda in due sezioni |
| R10 | Contatto finale | A destra il riquadro, poi un secondo pulsante a tutta larghezza, un filetto e una nota: più peso dei passaggi accanto; WhatsApp un contorno della stessa misura del pieno | — |
| R11 | Nastro | Fermo a metà corsa: la timeline `view()` della riga si agganciava al nastro stesso, `overflow: hidden`, un contenitore di scorrimento che non scorre | Avanzamento 0,5 fisso a ogni scorrimento; impostato al 28% della riga (1,6 px di lato per pixel scorso) |
| R12 | Sigillo | Un giro intero lungo la pagina | 360° |
| R13 | Apertura | Al telefono la notte sotto il testo era al 94–97% dall'occhiello in giù; la foto aveva `alt=""` | Occhiello 10,9:1, titolo 15:1 — margine ampio, foto quasi invisibile |
| R14 | Footer | `<p>` vuoto nella colonna Contatti (disponibilità svuotata dal pannello); filetto troppo vicino al nome | In produzione su 32 pagine su 32 |
| R15 | Menu del telefono | Ultimo pulsante a 12 px dal bordo; WhatsApp doppione del pieno; link secondari tra le pillole e un secondo filetto | — |
| R16 | Tastiera | Il pulsante del calendario nel campo data senza anello | 1 fermata su 69 |
| R17 | Schede dei pacchetti, 768–1024 | Altezze e pulsanti non allineati; l'occhiello riservava una riga e mezza | 2,1em invece di 3em |
| R18 | Prosa | La misura la decideva la colonna, fino a 42 rem | 86 battute per riga misurate a 1440 |

**Encoding** (§ 5): nessun carattere corrotto — né nella repository, né
nell'HTML servito in locale, né sul sito online.

## 2. Il sistema

### 2.1 Spaziature

| Token | Prima | Dopo (telefono → laptop) |
|---|---|---|
| `section` | 64 → 112 | **72 → 116** |
| `band` | 40 → 64 | **44 → 72** |
| `eyebrow` | 16 → 22 | **18 → 24** |
| `title` | 20 → 28 | **22 → 32** |
| `block` | 40 → 64 | **48 → 80** |
| `cta` | 28 → 40 | **32 → 48** |
| `gutter` | 40 → 72 | **40 → 80** |

Crescono soprattutto gli spazi dentro le sezioni (titolo → frase → contenuto
→ link). Più aria anche in: voci degli elenchi numerati e domande (18 → 24
diventa 22 → 30 px), righe della carta (16 → 18–24), fatti della formazione
(14 → 15–20), riquadri (24 → 32 diventa 24 → 40), campi del modulo rapido
(20 × 16 → 22 × 18).

Altezza della home, stessi contenuti:

| Larghezza | Prima | Dopo |
|---|---|---|
| 375 | 8859 | 9243 |
| 768 | 7656 | 8273 |
| 1024 | 6593 | 7102 |
| 1280 | 6823 | 7449 |
| 1440 | 7026 | 7695 |

### 2.2 Pulsanti

Una famiglia: pillola con bordo da 1 px, stessa scatola per tutte le varianti,
stesso gesto al passaggio (il fondo si accende, la freccia scorre di 4 px).

- **Taglie**: `.btn` 52 px, `.btn-sm` 44 px (intestazione, link della
  conferma) al posto degli override `!min-h-11 !px-5 !py-2.5`.
- **Pesi**: pieno (`.btn-primary`), **tonale** (`.btn-whatsapp`: velo
  dell'inchiostro all'8%, glifo in oro), contorno (`.btn-ghost`). Impilati,
  pieno e tonale si leggono come due scelte di peso diverso, non come un
  pulsante e il suo doppione. Inchiostro sul velo: 13:1 di giorno, 14:1 di
  notte.
- `.btn-stack`: 12 px tra pulsanti impilati.

### 2.3 Riquadri, elenchi, prosa

- `.panel`: 24 → 40 px di padding, 16 ai lati sotto i 380 px; `.panel-rule`,
  una piega da bordo a bordo.
- `.fact-list`: la formazione, in home e in «Chi sono».
- `.prose-cordiale`: misura propria `max-w-measure` (34 rem, al massimo 74
  battute); titoli 44 → 60 px sopra; trattini d'ottone centrati sulla riga.
- Schede dei pacchetti: riempiono la cella, prezzo e pulsante in fondo.

### 2.4 Tema

- Una sola fascia avorio per pagina. In home restano le occasioni; le domande
  passano sul `paper-2` del tema: di notte la fine pagina scende di tono
  (carbone `#151411` → espresso `#1d1915` → notte `#0f0e0c`), di giorno non
  cambia (avorio → beige → notte).
- Il cambio di tema dissolve in 0,35 s (era 0,2).
- Contrasti di testo, bordi e campi nei due temi: axe a zero su tutte le
  pagine (§ 6).

## 3. La home, sezione per sezione

| Sezione | Cosa è cambiato | Perché |
|---|---|---|
| Intestazione | Lingua, tema e pulsante a 16 / 16 px (1024) e 20 / 20 (da 1280), «IT / EN» a 13 px, 40 px tra le voci e la lingua; pulsante `.btn-sm` | Tre controlli a distanze uguali si leggono come un gruppo ordinato, non ammassato |
| Apertura | Sigillo 9,5 rem al 70%, 18° in tutta la pagina (2° mentre l'apertura è a schermo); velo del telefono 72 → 95% invece di 94 → 97%, misurato sotto le lettere (minimo 7,8:1); riga dei fatti 24 px sopra e sotto da tablet; `alt` dalla libreria | Il sigillo non chiama più l'occhio; il bicchiere si intravede dietro il testo senza perdere leggibilità; la riga dei fatti chiude ancora esattamente la prima schermata (1280×720 compreso) |
| I. Il servizio | Due foto impilate (3 : 2) alte quanto il testo, dall'occhiello al link; al tablet compaiono entrambe; elenco più arioso | Niente più stampa «appoggiata»: le foto iniziano e finiscono sulle righe del testo a ogni larghezza |
| II. Le occasioni | Tolte le pillole «Altre occasioni»; cerchio con la freccia centrato sulla prima riga del titolo; 40 px tra le schede; nastro al 3% che ora deriva davvero (0,16 px per pixel scorso; timeline con nome `--ribbon` sul nastro, sezione `overflow: clip`) | Il titolo resta solo, l'attenzione va alle tre schede; il nastro è atmosfera, non un ticker |
| III. La carta | Virgoletta nel testo; righe della carta 18 → 24 px; mosaico 2 : 3 accanto al 4:5, sempre allineato, spazi 16 / 24 px | Niente tocca il bordo; la carta respira; il mosaico finisce sulla stessa riga a ogni larghezza |
| IV. Chi sono | Ritratto 3:4 al tablet; formazione con `.fact-list`; spazi della scala nuova | Il ritratto bilancia la colonna di testo più lunga del tablet |
| V. Domande | Sul `paper-2` del tema; 22 → 30 px attorno a ogni domanda; cerchio centrato e a 32 px; risposta 16 px sotto, che sale in dissolvenza | La pagina scende di tono verso la richiesta invece di accendersi e spegnersi |
| Contatto finale | Un riquadro solo: domande, pulsante, nota e — sotto una piega — WhatsApp tonale con la nota sulle date; allineato in basso con i passaggi | La colonna destra pesa quanto la sinistra; il bordo alto del riquadro arriva al titolo, il piede incontra l'ultimo filetto |
| Footer | Filetto a un `block` dal nome, note legali 32 px sotto; nessun `<p>` vuoto; zona «fine» per la barra del telefono | Più aria attorno ai filetti; niente tag vuoti; niente sovrapposizioni |

## 4. Le altre pagine

- **Fascia di chiusura** (`FinalCta`): 5 colonne su 12 tra 1024 e 1279 px per
  i pulsanti (erano 4, 278 px: «Richiedi un preventivo gratuito →» su due
  righe su ogni pagina interna); WhatsApp tonale.
- **Pagine feste**: prosa a 34 rem, riga «Altre occasioni» sulla stessa
  misura, «In breve» a 5 colonne tra 1024 e 1279 px.
- **Articoli**: prosa a 34 rem, colonna laterale a 5 colonne tra 1024 e 1279;
  copertine con il testo alternativo della libreria.
- **Chi sono**: virgoletta nel testo, formazione `.fact-list`.
- **Il servizio**: schede dei pacchetti allineate (quando ci sono formule).
- **Collaboriamo, Preventivo, Conferma**: pulsanti impilati con `.btn-stack`,
  riquadri con il padding nuovo, `.btn-sm` nella conferma.
- **Pagine legali**: avviso, testo e data sulla stessa misura.
- **Menu del telefono**: voci 16 px sopra e sotto, pillole a 10 px, link
  secondari e lingua sotto un solo filetto, dock con 20 px sotto l'ultimo
  pulsante (o la tacca + 12).

## 5. Encoding, testi alternativi, semantica

**Controllo dell'encoding** — tutti i file di testo tracciati (sorgenti,
dizionari `it`/`en`, contenuti del seed, script, documentazione): UTF-8
valido, nessuna sequenza `Ã…`, `â€™`, `Â·`, `NÂ°`, `â†’`, nessun BOM. HTML
servito in locale (32 pagine della sitemap) e **sul sito online** (32
pagine, `robots.txt`, `manifest.webmanifest`): UTF-8 valido, zero sequenze
corrotte, `Content-Type: text/html; charset=utf-8` e `<meta charset>` al byte
58. Le sequenze viste nel brief nascono quando un programma legge come
Windows-1252 un testo UTF-8 — tipicamente un HTML salvato o copiato con uno
strumento che ignora il charset — non dal sito.

Perché non possa succedere senza che nessuno se ne accorga:

- `npm run seo:check` controlla ora, pagina per pagina, `charset=utf-8`
  nell'intestazione, `<meta charset>` entro i primi 1024 byte, l'assenza del
  carattere di sostituzione e delle sequenze tipiche dell'errore. Provato
  inserendo «PiÃ¹» in un testo del database locale: segnalato su ogni pagina
  che lo mostrava; tolto, torna verde.
- `.editorconfig` fissa UTF-8 e fine riga Unix per ogni editor.

**Trovato online, non nel codice**: Cloudflare ha attiva l'*Email Address
Obfuscation* (Scrape Shield). Riscrive l'indirizzo del footer nell'HTML e
aggiunge uno script per rimetterlo; la CSP del sito (nonce +
`strict-dynamic`) blocca quello script, quindi chi legge senza JavaScript
vede «[email protected]» e React, trovando un HTML diverso da quello del
server, segnala l'errore #418 e ridisegna la pagina sul client. In locale
nessun errore. `seo:check` ora lo segnala per nome (§ 7, punto 2).

**Testi alternativi**: la foto dell'apertura prende il testo scritto per lei
nella libreria Media («Cocktail su un bancone di legno con lucine calde
sullo sfondo»; in inglese la sua traduzione); le copertine del Journal lo
stesso. **Titoli**: un solo `h1` e nessun livello saltato su 36 pagine.
**Focus**: anello visibile su tutte le 69 fermate da tastiera della home,
campo data compreso (`:focus-within`). **Tag vuoti**: nessuno, a parte i
segni disegnati in CSS (le linee del pulsante «Menu»).

## 6. Verifiche

Sulla build di produzione finale:

| Verifica | Esito |
|---|---|
| `npm run typecheck`, `npm run lint`, `npm run build` | puliti; JavaScript condiviso 103 kB, come prima |
| `npm run seo:check` in locale | 32 pagine, 48 link interni, 0 problemi (controllo dell'encoding compreso) |
| `npm run seo:check` sul sito online | encoding pulito su 32 pagine; 1 problema: l'offuscamento email di Cloudflare |
| axe WCAG 2.0/2.1/2.2 A + AA | 36 pagine × telefono e desktop × chiaro e scuro: 0 violazioni; menu del telefono aperto, due temi: 0 |
| Scorrimento orizzontale | 0 su 324 combinazioni (36 pagine × 320, 360, 390, 430, 768, 820, 1024, 1280, 1440) |
| Pulsanti su due righe | 0 su 1588 misurati (36 pagine × 8 larghezze, menu del telefono aperto sotto i 1024) |
| Barra del telefono | una riga (54 px) a 320, 360, 375; nessuna sovrapposizione con footer o campi su home, Collaboriamo, privacy (375 e 820 px), home inglese |
| Prima schermata | pulsante visibile e riga dei fatti al bordo da 320×568 a 1920×1080 e in orizzontale (844×390); 1280×720: 720 px esatti |
| Testo sopra la foto, sotto le lettere | telefono: occhiello 7,8:1 (320 px) – 10,6:1 (375), titolo ≥ 13,5:1, frase ≥ 11,6:1; desktop invariato (minimo 7,4:1 a 1920) |
| Titoli, `alt`, focus | 36/36 pagine con un `h1` e nessun salto; 0 immagini senza `alt`; 69/69 fermate con anello |
| Modulo rapido | le quattro risposte arrivano nel modulo vero, in italiano e in inglese |
| Interruttore del tema | cambio, cookie, colore della barra del browser, persistenza dopo ricarica; la fascia delle domande segue il tema |
| Nastro e sigillo | nastro: avanzamento 0 → 1 mentre attraversa lo schermo, 0,16 px/px a 1440 e 0,09 a 390; sigillo 0° → 2,2° a fine apertura → 18° a fine pagina |
| Prosa | 544 px, al massimo 74 battute a 1440 (prima 86) |

Lighthouse 12.8.2, telefono, rete e CPU simulate, misure alternate tra la
versione precedente e questa nelle stesse condizioni:

| | Prima | Dopo |
|---|---|---|
| Prestazioni (3 misure) | 92 · 90 · 92 | 91 · 90 · 92 |
| LCP | 3,3 s | 3,2–3,3 s |
| CLS | 0 | 0 |
| Peso | 374 KiB | 375 KiB |

Desktop: 100, LCP 0,7 s. Accessibilità, buone pratiche e SEO 100 su home
italiana e inglese e sulla pagina dei matrimoni.

## 7. Da fare fuori dal codice

1. **Deploy** (`./scripts/update.sh`): nessuna migrazione, nessun passaggio
   dei testi.
2. **Cloudflare**: disattivare *Email Address Obfuscation* (Scrape Shield,
   nella sezione Sicurezza del dominio). Poi `npm run seo:check` con
   `BASE_URL=https://cordiale.susyy.org`: deve tornare verde. Un `Cache-Control:
   no-transform` dal sito la escluderebbe anch'esso, ma toglierebbe a
   Cloudflare anche la ricompressione Brotli, e il `Cache-Control` delle
   pagine lo decide Next.js.
3. **Disponibilità**: la riga «Rispondo io, anche quando sono a bordo.» è
   vuota online (Testi e contatti → Contatti). Va bene così — non lascia più
   tag vuoti — ma se la si vuole sotto i contatti del footer e nel menu,
   basta riscriverla.
4. **Foto vere**: resta il miglioramento più grande.
