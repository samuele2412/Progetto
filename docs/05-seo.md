# 05 — SEO

Aggiornato con il lavoro del 29 novembre 2026 e con il secondo audit del 1°
dicembre 2026. Il dettaglio di audit, modifiche, test e azioni per il
proprietario è in [`15-seo-audit-e-report.md`](15-seo-audit-e-report.md) e in
[`20-audit-seo-dicembre-2026.md`](20-audit-seo-dicembre-2026.md). Nessuno può garantire
una posizione su Google: questo documento descrive come il sito si fa capire e
indicizzare, non dove comparirà.

## 5.1 La strategia in breve

- **Una URL per ogni intenzione di ricerca.** Due pagine che rispondono alla
  stessa ricerca si dividono i segnali.
- **La home è la pagina del servizio principale**: barman, bartender e cocktail
  bar a domicilio a Roma. È quella che riceve i link dei profili, delle
  directory e, se ammessa, della scheda Google (vedi [`08`](08-google-business-profile.md)).
- **Le pagine per tipo di festa** esistono perché rispondono a problemi
  diversi: la regola sui minorenni ai diciottesimi, il coordinamento con il
  catering ai matrimoni, la festa in due tempi delle lauree.
- **La pagina del servizio** (`/pacchetti`) spiega il «come»: cosa porto, cosa
  serve, cosa oggi non è incluso, dove lavoro, come si arriva al preventivo.
  Dal 1° dicembre 2026 risponde a «servizio cocktail a domicilio Roma» (e, in
  inglese, «cocktail catering Rome»), non più a «barman a domicilio», che è
  della home: le due pagine non si contendono la stessa ricerca.
- **Il journal** intercetta chi si sta informando («quanto costa», «quanti
  cocktail») e lo porta, con link nel testo, alle pagine del servizio.
- **Nessuna pagina per quartiere o comune.** La copertura geografica passa
  dall'area servita scritta bene, dai dati strutturati, dai profili esterni e da
  contenuti con dettagli veri del territorio.

## 5.2 Mappa keyword → URL

L'autocompletamento di Google dimostra che una ricerca esiste, non quanto
viene fatta: i volumi vanno validati con Keyword Planner e, appena ci sono dati,
con Search Console. In italiano domina «barman»; in inglese «bartender».

| URL | Ruolo | Keyword principale | Varianti e secondarie |
| --- | --- | --- | --- |
| `/it` | Servizio principale | barman a domicilio Roma | bartender a domicilio Roma, cocktail bar a domicilio Roma, bartender privato Roma, bartender per eventi Roma, noleggio barman |
| `/it/pacchetti` | Come funziona il servizio | servizio cocktail a domicilio Roma | cocktail catering Roma, open bar a domicilio Roma, cosa comprende (sempre dicendo con onestà cosa è incluso) |
| `/it/cocktail-bar-feste-private-roma` | Feste private e compleanni | barman per feste private Roma | bartender per feste private, barman per compleanno, festa in casa, in terrazza, in giardino |
| `/it/cocktail-bar-matrimonio-roma` | Matrimoni | barman per matrimonio Roma | servizio barman matrimonio, open bar matrimonio, aperitivo e dopocena |
| `/it/cocktail-bar-18-anni-roma` | Diciottesimi | barman per festa di 18 anni Roma | open bar festa 18 anni, drink analcolici, minorenni |
| `/it/cocktail-bar-laurea-roma` | Lauree | barman per festa di laurea Roma | brindisi, serata con gli amici |
| `/it/cocktail-bar-eventi-aziendali-roma` | Eventi aziendali | barman per eventi aziendali Roma | inaugurazioni, cene di Natale (senza investirci finché non c'è la fattura) |
| `/it/cocktail` | La carta | cocktail per feste | cocktail analcolici per feste, cocktail classici |
| `/it/chi-siamo` | Fiducia, ricerche sul nome | Samuele, bartender | formazione; le navi da crociera come fatto, mai come keyword |
| `/it/domande-frequenti` | I dubbi prima di scrivere | domande sul barman a domicilio | quanto costa, cosa serve sul posto, zone, minorenni, pagamento |
| `/it/richiedi-preventivo` | Conversione | preventivo barman a domicilio | — |
| `/it/collaboriamo` | Location, planner, catering | barman per location ed eventi Roma | bartender per wedding planner |
| `/it/journal/quanto-costa-cocktail-bar-a-domicilio-roma` | Informativa | quanto costa un barman a domicilio | quanto prende un barman per una serata, costo barman festa privata |
| `/it/journal/quanti-cocktail-servono-per-una-festa` | Informativa | quanti cocktail per una festa | quanto ghiaccio per 50 persone, quante bottiglie |
| `/it/journal/organizzare-open-bar-in-casa` | Informativa | open bar in casa / a domicilio | angolo cocktail, festa in terrazza |
| ~~`/it/galleria`~~ | — | — | **eliminata il 30 novembre 2026**: 308 alla home (`/en/gallery` → `/en`), fuori dalla sitemap ([`17`](17-restyling-home.md)) |

| URL | Ruolo | Keyword principale |
| --- | --- | --- |
| `/en` | Main service | private bartender Rome, mobile bartender Rome |
| `/en/packages` | How it works | cocktail catering Rome, private bartending service, what's included |
| `/en/private-party-cocktail-bar-rome` | Private parties | bartender for a private party in Rome, hire a bartender for a house party |
| `/en/wedding-cocktail-bar-rome` | Weddings | wedding bartender Rome |
| `/en/18th-birthday-cocktail-bar-rome` | 18th birthdays | bartender for an 18th birthday |
| `/en/graduation-party-cocktail-bar-rome` | Graduations | graduation party bartender |
| `/en/corporate-cocktail-bar-rome` | Corporate | corporate event bartender Rome |
| `/en/journal/what-a-private-cocktail-bar-costs-in-rome` | Informational | private bartender cost |
| `/en/journal/how-many-cocktails-for-a-party` | Informational | how many cocktails for a party, how much ice |
| `/en/journal/how-to-run-an-open-bar-at-home` | Informational | open bar at home |

Da **non** inseguire come keyword principale: «barman Roma» e «bartender
Roma» (offerte di lavoro e corsi), «cocktail bar Rome» in inglese (locali da
visitare), «postazione cocktail» (chi compra attrezzatura). In inglese
«cocktail class Rome» solo se un giorno ci saranno lezioni vere.

`/it/barman-a-domicilio-roma` e `/en/private-bartender-rome` non esistono più
come pagine: rispondevano alla stessa ricerca della home e ora vi
reindirizzano (308).

## 5.3 Come si scrivono title, description e titoli

- **Nel title la parola che si cerca, nell'H1 quella del brand.** Il title usa
  «barman»; l'H1 resta «Bartender per …», che è anche ciò che il footer accorcia
  nelle etichette («Matrimoni», «Diciottesimi»). In inglese «bartender», mai
  «cocktail bar» (che indica un locale).
- **Template**: `%s | Cordiale`. «Roma» è già nel testo dei title.
- **Lunghezze**: title fino a circa 60 caratteri con il marchio; description
  tra 120 e 155, vera, con un invito all'azione. `npm run seo:check` le
  controlla.
- **Keyword principale** nel title, nell'H1 in forma naturale, nelle prime
  righe e in un H2 se ha senso. Le varianti si inseriscono da sole scrivendo in
  italiano decente. **Mai** keyword negli `alt` al posto della descrizione.
- **Dove si cambiano**:
  - pagine del codice (servizio, carta, FAQ, preventivo, collaboriamo, chi
    sono, journal): testi predefiniti nel codice, sostituibili dal pannello in
    *Pagine → la pagina → SEO e indirizzo*, lingua per lingua (valgono appena
    salvi);
  - home: *Testi e contatti → SEO* (title e description predefiniti);
  - pagine evento: *Pagine SEO* (campi «Title SEO» e «Meta description»);
  - articoli: *Journal*.

## 5.4 Perché cinque pagine evento e non venti

**Legittimo**: una pagina per tipo di evento, perché il contenuto è davvero
diverso. Ogni pagina ha sezioni proprie, domande proprie (marcate solo lì) e
link agli articoli e alle feste affini.

**Non legittimo**: `/barman-parioli`, `/barman-eur`, `/barman-frascati`.
Sarebbero la stessa pagina con un nome cambiato: Google le tratta come doorway
pages, e nel migliore dei casi le ignora.

Una pagina evento nuova (feste in villa, addii al nubilato, Natale in casa)
si apre dal pannello solo se il servizio esiste davvero e c'è materiale vero
per una pagina diversa dalle altre. Spesso basta una sezione in una pagina
esistente.

## 5.5 Implementazione tecnica

**URL e redirect** — slug localizzati in `src/lib/routes.ts`; landing e
articoli portano i propri slug nel database. Le pagine consolidate sono in
`src/lib/consolidated.ts` e reindirizzano con un 308, in un solo salto
(`next.config.ts`). `/IT/...` diventa `/it/...` (308). La radice `/` resta un
307 negoziato sulla lingua, con `Vary: Accept-Language`: Googlebot, che non
manda la lingua, finisce su `/it`.

**Canonical e hreflang** — `buildMetadata` in `src/lib/seo.ts`: canonical
assoluto e autoreferenziale; hreflang `it`, `en` e `x-default` (sull'italiano),
generati da **una sola funzione** (`languageAlternates`) per la pagina e per la
sitemap. Una pagina con canonical personalizzato o `noindex` non dichiara
hreflang ed esce dalla sitemap. Il layout non dichiara nulla di suo: 404,
errori e anteprime non hanno né canonical né hreflang. `<html lang>` resta
`it-IT` / `en-GB`.

**Sitemap** — solo URL canonici e indicizzabili; `lastmod` vero: `updated_at`
per landing e articoli (aggiornato a ogni salvataggio); per le rotte del codice
la più recente fra la data delle impostazioni che alimentano la pagina e la
data dell'ultima modifica fatta nel codice (`src/lib/revisions.ts`, da
aggiornare quando un deploy cambia ciò che una pagina dice o mostra);
altrimenti niente. Niente `priority` e `changefreq`, che Google ignora.

**robots.txt** — `Allow: /`, `Disallow: /admin` e `/api`, la riga `Sitemap`.
Blocca tutto se `SITE_URL` contiene `localhost` (voluto).

**Dati strutturati** — un grafo con `@id` stabili:

| Dove | Tipi |
| --- | --- |
| Ogni pagina (layout) | `WebSite` (#website), `LocalBusiness` (#business), `Person` (#samuele) |
| Home, servizio, pagine evento | `Service`; quello della home elenca i servizi delle cinque feste (`hasOfferCatalog`, stessi `@id` delle loro pagine) |
| Home, servizio, pagine evento, carta, collaboriamo | `WebPage` (#webpage): `isPartOf` il sito, `about` l'attività, `mainEntity` il `Service` della pagina dove c'è, `breadcrumb` |
| Preventivo · journal | `ContactPage` · `CollectionPage` (#webpage) |
| Pagine evento | `FAQPage` con le domande della festa |
| Pagina FAQ | `FAQPage` con le domande generali e sui prezzi |
| Chi sono | `AboutPage` |
| Articoli | `BlogPosting` (autore la persona, `dateModified` reale) |
| Tutte le pagine interne | `BreadcrumbList` |

`LocalBusiness` senza indirizzo (è un servizio che si sposta) e quindi senza
rich result: serve a dire chi è e dove lavora. Telefono, email, profili e foto
solo quando sono veri. Mai `AggregateRating` o `Review`. Ogni domanda è
marcata **una sola volta** in tutto il sito; i rich result FAQ oggi sono
riservati a siti governativi e sanitari.

**Immagine social** — `og-default.jpg` per le pagine italiane e
`og-default-en.jpg` (stesso disegno, testo inglese) per le inglesi, finché nel
pannello resta quella predefinita (`socialCard` in `src/lib/seo.ts`); 1200×630
JPEG, generate da `scripts/make-brand-images.mjs`. Un'immagine scelta nel
pannello vale per entrambe le lingue.

**Email e Cloudflare** — ogni indirizzo stampato dal sito sta dentro
`<EmailOff>` (`src/components/EmailOff.tsx`), cioè fra i commenti
`<!--email_off-->` che *Email Address Obfuscation* di Cloudflare salta:
riscritto, l'indirizzo faceva fallire l'idratazione di React su ogni pagina
(errore #418). Un indirizzo nuovo va stampato dentro `<EmailOff>`;
`seo:check` segnala quelli riscritti.

**Galleria** — eliminata il 30 novembre 2026: `/it/galleria` e `/en/gallery`
rispondono 308 verso la home della loro lingua, in un salto
(`src/lib/consolidated.ts`, `retiredPages`), e `seo:check` lo verifica. Non era
indicizzata (solo foto temporanee), quindi non si perde nulla su Google.

**Verifica** — `npm run seo:check` controlla tutto questo pagina per pagina
(vedi il README, *Manutenzione periodica*).

## 5.6 Cosa fare dopo il lancio

L'elenco completo, in ordine di impatto, è nel §11 di
[`15-seo-audit-e-report.md`](15-seo-audit-e-report.md). In breve: contatti
veri nel pannello; Search Console (sitemap, Controllo URL, richiesta di
indicizzazione); la questione della scheda Google
([`08`](08-google-business-profile.md), §8.1); foto vere; prezzi; prime
recensioni; profili sulle piattaforme che compaiono nei risultati; un articolo
al mese, non uno a settimana.

## 5.7 Errori da non fare

- Aprire pagine per quartiere o comune (§5.4).
- Riattivare dal pannello la landing «barman a domicilio»: il suo indirizzo
  reindirizza alla home, e il sito la tiene comunque fuori da sitemap e menu.
- Marcare la stessa domanda su più pagine.
- Tradurre l'inglese con un traduttore automatico: è scritto, non tradotto.
- Mettere parole chiave negli `alt` o nel nome dell'attività sulle piattaforme.
- Cambiare gli slug senza redirect.
- Comprare link o pacchetti di recensioni.
