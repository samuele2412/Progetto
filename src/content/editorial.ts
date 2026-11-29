/**
 * Seed editorial content: FAQs, the hand-written SEO landing pages and the
 * journal. Bodies use a tiny markdown subset rendered by `src/lib/markdown.ts`
 * (`## heading`, blank-line-separated paragraphs, `- bullets`).
 *
 * Every landing page here answers a different question for a different reader.
 * Resist the temptation to clone them: near-duplicate pages are the fastest way
 * to make Google ignore all of them.
 *
 * Voice and limits: docs/13-brand-voice.md. First person, "tu", no prices, no
 * invented experience ("la domanda che ci fanno più spesso"), no promises the
 * service cannot keep today. Costa Crociere is named only on the home page and
 * on "Chi sono"; elsewhere it is "le navi da crociera".
 */

export const faqSeeds = [
  {
    topic: 'general',
    position: 1,
    question: { it: 'Le bottiglie le compri tu?', en: 'Do you buy the bottles?' },
    answer: {
      it: 'Sì. Compro io le bottiglie e porto quello che serve per fare da bere: attrezzi, ghiaccio e bicchieri monouso.',
      en: 'Yes. I buy the bottles and bring what is needed to make the drinks: the tools, the ice and disposable cups.',
    },
  },
  {
    topic: 'general',
    position: 2,
    question: { it: 'Quanto costa?', en: 'How much does it cost?' },
    answer: {
      it: 'Dipende dalla festa: quante persone siete, cosa bevete, dove. Per questo faccio ogni preventivo su misura. È gratuito e non impegna.',
      en: 'It depends on the party: how many of you there are, what you drink, where it is. That is why every quote is made to measure. It is free and commits you to nothing.',
    },
  },
  {
    topic: 'general',
    position: 3,
    question: { it: 'Cosa ti serve sul posto?', en: 'What do you need on site?' },
    answer: {
      it: 'Un tavolo o un piano dove lavorare. Gli altri dettagli, come spazio e orari, li vediamo insieme quando mi scrivi.',
      en: 'A table or a counter to work at. The other details, like space and timings, we work out together when you get in touch.',
    },
  },
  {
    topic: 'general',
    position: 4,
    question: { it: 'Quando sei disponibile?', en: 'When are you available?' },
    answer: {
      it: 'Lavoro anche come barman sulle navi da crociera, quindi sono a Roma in alcuni periodi dell’anno. Scrivimi comunque: rispondo anche da bordo e fisso le date per quando torno.',
      en: 'I also work as a bartender on cruise ships, so I am in Rome for part of the year. Get in touch anyway: I reply from on board too and book dates for when I am back.',
    },
  },
  {
    topic: 'general',
    position: 5,
    question: { it: 'Lavori da solo?', en: 'Do you work alone?' },
    answer: {
      it: 'Di solito sì: dalla prima domanda all’ultimo drink parli con me. Per le feste molto grandi valutiamo insieme se serve un aiuto.',
      en: 'Usually, yes: from your first question to the last drink, you deal with me. For very large parties we decide together whether an extra pair of hands is needed.',
    },
  },
  {
    topic: 'general',
    position: 6,
    question: { it: 'Servi alcolici ai minorenni?', en: 'Do you serve alcohol to minors?' },
    answer: {
      it: 'No. Lo vieta la legge e non faccio eccezioni, nemmeno con il permesso dei genitori.',
      en: 'No. The law forbids it and I make no exceptions, not even with parental consent.',
    },
  },
  {
    topic: 'general',
    position: 7,
    question: { it: 'Lavori anche fuori Roma?', en: 'Do you work outside Rome?' },
    answer: {
      it: 'La mia zona è Roma e provincia. Se la festa è più lontano, scrivimi e vediamo.',
      en: 'My area is Rome and its province. If the party is further away, get in touch and we will see.',
    },
  },
  {
    topic: 'general',
    position: 8,
    question: { it: 'Come si paga?', en: 'How is payment handled?' },
    answer: {
      it: 'Ne parliamo quando definiamo la festa. Dal sito non si paga niente, e per le feste più grandi posso chiedere un acconto.',
      en: 'We talk about it when we plan the party. Nothing is paid through this site, and for larger parties I may ask for a deposit.',
    },
  },

  /* ---- Each party's own questions --------------------------------------- */
  // Marked up on that party's page only (its faqTopic), listed without markup
  // on the FAQ page. Only what docs/13-brand-voice.md says is true: fewer
  // questions, but real ones.
  {
    topic: 'feste-private',
    position: 1,
    question: { it: 'Che drink prepari a una festa di compleanno?', en: 'What drinks do you make at a birthday party?' },
    answer: {
      it: 'Parto da quello che bevete tu e i tuoi ospiti, e da cosa beve di solito il festeggiato. Nella carta trovi qualche idea; se cerchi altro, basta chiedere.',
      en: 'I start from what you and your guests drink, and from what the person celebrating usually has. The list has a few ideas; if you want something else, just ask.',
    },
  },
  {
    topic: 'feste-private',
    position: 2,
    question: { it: 'Mentre lavori, stai anche con gli ospiti?', en: 'Do you talk to the guests while you work?' },
    answer: {
      it: 'Quando il lavoro lo permette chiacchiero, senza esagerare: la serata deve essere leggera per tutti, anche per chi la organizza.',
      en: 'When there’s time I chat, without overdoing it: the night should feel light for everyone, including whoever is hosting.',
    },
  },
  {
    topic: 'feste-private',
    position: 3,
    question: {
      it: 'La festa è in terrazza, d’estate: come tieni il ghiaccio?',
      en: 'The party is on a terrace in summer: how do you keep the ice?',
    },
    answer: {
      it: 'Il ghiaccio lo porto io, con frigo o borse frigo per tenerlo. A te serve solo un tavolo o un piano dove lavorare, meglio se all’ombra.',
      en: 'I bring the ice, with a fridge or cool bags to keep it. All you need is a table or a counter for me to work at, ideally in the shade.',
    },
  },
  {
    topic: 'matrimonio',
    position: 1,
    question: { it: 'In quale momento del matrimonio lavori?', en: 'At which part of the wedding do you work?' },
    answer: {
      it: 'All’aperitivo, quando arrivano gli ospiti, o dopo la cena, quando si comincia a ballare. Possiamo scegliere uno dei due, o tutti e due.',
      en: 'The drinks reception, as guests arrive, or after dinner, when the dancing starts. We can choose one of the two, or both.',
    },
  },
  {
    topic: 'matrimonio',
    position: 2,
    question: {
      it: 'Ti accordi tu con catering, location e wedding planner?',
      en: 'Do you coordinate with the caterer, the venue and the planner?',
    },
    answer: {
      it: 'Sì. Prima del matrimonio mi accordo con loro su orari e spazi, così il giorno stesso nessuno deve pensare al bar.',
      en: 'Yes. Before the wedding I agree timings and space with them, so on the day nobody has to think about the bar.',
    },
  },
  {
    topic: 'matrimonio',
    position: 3,
    question: { it: 'Porti un bancone e i bicchieri di vetro?', en: 'Do you bring a bar counter and glassware?' },
    answer: {
      it: 'No. Lavoro su un tavolo o su un piano che trovo sul posto e uso bicchieri monouso. Se volete il vetro, va chiesto alla location o al catering: ne parliamo prima.',
      en: 'No. I work at a table or a counter I find on site and use disposable cups. If you want glassware, it has to come from the venue or the caterer: we talk about it beforehand.',
    },
  },
  {
    topic: 'matrimonio',
    position: 4,
    question: {
      it: 'Per un matrimonio con tanti ospiti lavori da solo?',
      en: 'Do you work alone at a large wedding?',
    },
    answer: {
      it: 'Di solito lavoro da solo, e a bordo delle navi sono abituato a ritmi molto alti. Per i matrimoni più grandi valutiamo insieme se serve un aiuto.',
      en: 'I usually work alone, and on board the ships I’m used to a very fast pace. For the largest weddings we decide together whether an extra pair of hands is needed.',
    },
  },
  {
    topic: 'diciottesimo',
    position: 1,
    question: {
      it: 'Cosa bevono i ragazzi che non hanno ancora 18 anni?',
      en: 'What do guests under 18 drink?',
    },
    answer: {
      it: 'Drink analcolici, preparati sul momento con la stessa cura degli altri. Quali preparare lo scegliamo insieme, sui loro gusti.',
      en: 'Alcohol-free drinks, made on the spot with the same care as the others. We choose together which ones, around their tastes.',
    },
  },
  {
    topic: 'diciottesimo',
    position: 2,
    question: {
      it: 'Alla festa ci sono anche adulti: come ti organizzi?',
      en: 'There will be adults at the party too: how do you handle it?',
    },
    answer: {
      it: 'Ne parliamo prima e decidiamo insieme come organizzarci, così è chiaro cosa si serve a chi. Ai minorenni l’alcol non lo servo in nessun caso.',
      en: 'We talk about it beforehand and decide together how to organise things, so it is clear who gets what. Minors get no alcohol in any case.',
    },
  },
  {
    topic: 'diciottesimo',
    position: 3,
    question: { it: 'La festa è in un locale: puoi lavorare lì?', en: 'The party is at a venue: can you work there?' },
    answer: {
      it: 'Sì, se il locale è d’accordo: mi serve un tavolo o un piano dove lavorare. Orari e spazi li concordiamo con il locale prima della festa.',
      en: 'Yes, if the venue agrees: I need a table or a counter to work at. We agree timings and space with the venue before the party.',
    },
  },
  {
    topic: 'laurea',
    position: 1,
    question: {
      it: 'Puoi seguire sia il brindisi sia la serata con gli amici?',
      en: 'Can you cover both the toast and the night with friends?',
    },
    answer: {
      it: 'Sì, tutte e due le parti, o solo quella che ti serve. Me lo dici quando mi scrivi, insieme agli orari.',
      en: 'Yes, both halves, or just the one you need. Tell me when you get in touch, along with the timings.',
    },
  },
  {
    topic: 'laurea',
    position: 2,
    question: {
      it: 'La data della laurea non è ancora sicura: posso scriverti lo stesso?',
      en: 'My graduation date isn’t certain yet: can I still get in touch?',
    },
    answer: {
      it: 'Sì: nel modulo puoi indicare che la data è da definire. Intanto vediamo se in quel periodo sono a Roma.',
      en: 'Yes: the form lets you say the date isn’t fixed yet. Meanwhile we can see whether I’m in Rome around then.',
    },
  },
  {
    topic: 'laurea',
    position: 3,
    question: { it: 'La festa è in giardino o in terrazza: va bene?', en: 'The party is in a garden or on a terrace: is that fine?' },
    answer: {
      it: 'Sì. Lavoro su un tavolo o un piano che trovo sul posto, in casa come all’aperto. Spazio e orari li vediamo insieme.',
      en: 'Yes. I work at a table or a counter I find on site, indoors or outdoors. We work out the space and timings together.',
    },
  },
  {
    topic: 'aziendale',
    position: 1,
    question: { it: 'Emetti fattura?', en: 'Can you issue an invoice?' },
    answer: {
      it: 'Oggi no: non ho la partita IVA, quindi non emetto fattura. Se alla tua azienda serve, dimmelo quando mi scrivi, così lo sai prima di tutto il resto.',
      en: 'Not for now: I don’t have an Italian VAT number, so I can’t issue invoices. If your company needs one, tell me when you get in touch, so you know before anything else.',
    },
  },
  {
    topic: 'aziendale',
    position: 2,
    question: { it: 'Cosa ti serve sapere per un preventivo?', en: 'What do you need to know for a quote?' },
    answer: {
      it: 'Data, luogo, numero di persone e orari. Con questi ti preparo una proposta e ti rispondo io.',
      en: 'The date, the place, the number of people and the timings. With those I put a proposal together and reply myself.',
    },
  },
  {
    topic: 'aziendale',
    position: 3,
    question: { it: 'Lavori anche per le cene aziendali di Natale?', en: 'Do you work at company Christmas dinners?' },
    answer: {
      it: 'Sì, se in quel periodo sono a Roma: lavoro anche sulle navi da crociera. Per le date di fine anno conviene scrivermi per tempo.',
      en: 'Yes, if I’m in Rome at the time: I also work on cruise ships. For end-of-year dates it’s worth getting in touch early.',
    },
  },
];

/* -------------------------------------------------------------------------- */
/* SEO landing pages                                                          */
/* -------------------------------------------------------------------------- */

/**
 * The party pages. Each answers one search with its own content and its own
 * questions (faqTopic = its key). In the <title> the word people search,
 * «barman»; in the H1 the brand's, «bartender» (docs/15, §7). The H1s keep the
 * «Bartender per …» pattern that landingNavLabel shortens for the footer.
 *
 * `/barman-a-domicilio-roma` is gone: it answered the home page's own search
 * and now redirects there (src/lib/consolidated.ts). Its row on an existing
 * install is switched off by content.update.v4.
 */
export const landingPageSeeds = [
  {
    key: 'feste-private',
    position: 2,
    inNavigation: true,
    slugIt: 'cocktail-bar-feste-private-roma',
    slugEn: 'private-party-cocktail-bar-rome',
    eventTypeSlug: 'festa-privata',
    recommendedPackage: '',
    faqTopic: 'feste-private',
    heroImagePath: '/images/landing/feste-private.jpg',
    heroTitle: {
      it: 'Bartender per feste private a Roma',
      en: 'Bartender for private parties in Rome',
    },
    heroSubtitle: {
      it: 'Compleanni, cene, serate in casa o in terrazza: ai drink penso io, tu stai con i tuoi ospiti.',
      en: 'Birthdays, dinners, nights at home or on a terrace: I take care of the drinks, you stay with your guests.',
    },
    highlights: {
      it: [
        'Drink scelti sui gusti tuoi e dei tuoi ospiti',
        'Attrezzatura, ghiaccio e bottiglie inclusi',
        'Un solo interlocutore, dalla prima domanda all’ultimo drink',
        'Preventivo gratuito e senza impegno',
      ],
      en: [
        'Drinks chosen around your tastes and your guests’',
        'Kit, ice and bottles included',
        'One person to deal with, from your first question to the last drink',
        'Free, no-obligation quote',
      ],
    },
    body: {
      it: `## Chi organizza, di solito, non si gode la festa

Finisce dietro al tavolo delle bottiglie, a versare e a cercare il ghiaccio, invece di stare con i propri ospiti. È esattamente la parte di cui mi occupo io: faccio il barman a domicilio a Roma e provincia, e per tutta la sera il bar è il mio lavoro.

## Come si svolge la serata

Arrivo con attrezzi, ghiaccio e bottiglie, mi sistemo su un tavolo o un piano e preparo i drink per tutta la sera. Quando il lavoro lo permette chiacchiero con gli ospiti: la festa deve essere leggera per tutti, anche per chi la organizza.

## Compleanni

Per un compleanno mi aiuta sapere cosa beve di solito il festeggiato: da lì preparo qualcosa di simile, ma più interessante, e il resto della carta lo costruiamo sui gusti degli ospiti. Se vuoi un’idea dei numeri, ho scritto [quanti cocktail servono per una festa](/it/journal/quanti-cocktail-servono-per-una-festa), con i conti per 20, 30 e 50 persone.

## In casa, in terrazza, in giardino

Non serve un bancone: mi basta un tavolo o un piano. Meglio in un punto di passaggio che in cucina, dove si ammassano già tutti. In terrazza o in giardino il ghiaccio lo tengo io, in frigo o nelle borse frigo, anche d’estate. Altri consigli per la serata sono in [come organizzare un open bar in casa](/it/journal/organizzare-open-bar-in-casa).

## Cosa si beve

Si parte da quello che piace a voi. Nella [carta](/it/cocktail) trovi qualche idea, compresi gli analcolici; se cerchi altro, basta chiedere. Come funziona il resto, dal preventivo alla data, è spiegato nella pagina [del servizio](/it/pacchetti).`,
      en: `## Whoever hosts usually misses the party

They end up behind the table of bottles, pouring and hunting for ice, instead of being with their guests. That is exactly the part I take care of: I work as a private bartender at parties in Rome and its province, and for the whole night the bar is my job.

## How the night goes

I arrive with the tools, the ice and the bottles, set up at a table or a counter and make the drinks all night. When there’s time I chat with the guests: a party should feel light for everyone, including whoever is hosting.

## Birthdays

For a birthday it helps to know what the person celebrating usually drinks: I start from there and make something similar, but more interesting, and we build the rest of the list around the guests’ tastes. For a sense of the numbers, I wrote up [how many cocktails you need for a party](/en/journal/how-many-cocktails-for-a-party), with the maths for 20, 30 and 50 guests.

## At home, on a terrace, in a garden

There’s no need for a bar counter: a table or a worktop is enough. Somewhere people pass through works better than the kitchen, where everyone crowds anyway. On a terrace or in a garden I keep the ice myself, in a fridge or cool bags, even in summer. More tips for the night are in [how to run an open bar at home](/en/journal/how-to-run-an-open-bar-at-home).

## What gets drunk

We start from what you like. The [drinks list](/en/cocktails) has a few ideas, alcohol-free ones included; if you want something else, just ask. How the rest works, from the quote to the date, is on the [service page](/en/packages).`,
    },
    seoTitle: {
      it: 'Barman per feste private e compleanni a Roma',
      en: 'Bartender for private parties in Rome',
    },
    seoDescription: {
      it: 'Barman per feste private e compleanni a Roma e provincia: in casa, in terrazza o in giardino. Porto attrezzi, ghiaccio e bottiglie. Preventivo gratuito.',
      en: 'A bartender for private parties and birthdays in Rome: at home, on a terrace or in a garden. I bring the kit, the ice and the bottles. Free quote.',
    },
  },
  {
    key: 'matrimonio',
    position: 3,
    inNavigation: true,
    slugIt: 'cocktail-bar-matrimonio-roma',
    slugEn: 'wedding-cocktail-bar-rome',
    eventTypeSlug: 'matrimonio',
    recommendedPackage: '',
    faqTopic: 'matrimonio',
    heroImagePath: '/images/landing/matrimonio.jpg',
    heroTitle: {
      it: 'Bartender per matrimoni a Roma',
      en: 'Bartender for weddings in Rome',
    },
    heroSubtitle: {
      it: 'Per l’aperitivo o per il dopocena, d’accordo con chi organizza la giornata.',
      en: 'For the drinks reception or after dinner, agreed with whoever runs the day.',
    },
    highlights: {
      it: [
        'Orari e spazi concordati con catering e wedding planner',
        'Drink scelti sui gusti degli sposi',
        'Attrezzatura, ghiaccio e bottiglie li porto io',
        'Preventivo gratuito e su misura',
      ],
      en: [
        'Timings and space agreed with the caterer and the planner',
        'Drinks chosen around the couple’s tastes',
        'I bring the kit, the ice and the bottles',
        'Free quote, made to measure',
      ],
    },
    body: {
      it: `## Quando serve il bar, a un matrimonio

Di solito in due momenti: all’aperitivo, quando arrivano gli ospiti, e dopo la cena, quando si comincia a ballare. Possiamo scegliere uno dei due, o tutti e due.

## Con chi organizza la giornata

Prima del matrimonio mi accordo con il catering, la location o la wedding planner su orari e spazi. Il giorno stesso nessuno deve pensare al bar.

## Cosa porto e cosa no

Porto attrezzi, ghiaccio e bottiglie, che compro io. Lavoro su un tavolo o su un piano che trovo sul posto: un bancone mobile oggi non ce l’ho. I bicchieri sono monouso; se volete il vetro, va chiesto alla location o al catering, e ne parliamo prima. Lo dico subito perché a un matrimonio sono dettagli che contano.

## La carta degli sposi

Si parte da quello che bevete voi due e dai gusti dei vostri ospiti, con almeno un analcolico fatto bene. Pochi drink preparati bene funzionano meglio di una carta lunga: le idee da cui partire sono nella [carta](/it/cocktail).

## Una nota sui numeri

A un matrimonio gli ospiti sono tanti. A bordo delle navi sono abituato a ritmi molto alti, ma per le feste più grandi valutiamo insieme se serve un aiuto. Per capire come si arriva al prezzo, leggi [cosa c’è dentro un preventivo](/it/journal/quanto-costa-cocktail-bar-a-domicilio-roma).

## Quando scrivermi

Appena hai la data. Lavoro anche sulle navi da crociera e conosco i miei periodi a terra con mesi di anticipo: così sai subito se ci sono. Le risposte su tutto il resto sono nelle [domande frequenti](/it/domande-frequenti).`,
      en: `## When a wedding needs a bar

Usually at two moments: the drinks reception, as guests arrive, and after dinner, when the dancing starts. We can choose one of the two, or both.

## Working with whoever runs the day

Before the wedding I agree timings and space with the caterer, the venue or the planner. On the day itself, nobody has to think about the bar.

## What I bring, and what I don’t

I bring the tools, the ice and the bottles, which I buy. I work at a table or a counter I find on site: I don’t have a mobile bar counter yet. The cups are disposable; if you want glassware, it has to come from the venue or the caterer, and we talk about it beforehand. I say it up front because at a wedding these details matter.

## The couple’s list

We start from what the two of you drink and from your guests’ tastes, with at least one alcohol-free drink done properly. A few drinks made well work better than a long list: the [drinks list](/en/cocktails) has ideas to start from.

## A note on numbers

Weddings have a lot of guests. On board the ships I’m used to a very fast pace, but for the largest parties we decide together whether an extra pair of hands is needed. To see how a price comes together, read [what goes into a quote](/en/journal/what-a-private-cocktail-bar-costs-in-rome).

## When to get in touch

As soon as you have the date. I also work on cruise ships and I know my periods on land months ahead, so you’ll know straight away whether I’m around. Answers to everything else are in the [FAQ](/en/faq).`,
    },
    seoTitle: {
      it: 'Barman per matrimoni a Roma',
      en: 'Wedding bartender in Rome',
    },
    seoDescription: {
      it: 'Barman per il tuo matrimonio a Roma e provincia: aperitivo e dopocena, d’accordo con catering, location e wedding planner. Preventivo gratuito.',
      en: 'A wedding bartender in Rome: drinks reception and after dinner, agreed with the caterer, the venue and the planner. Free quote, made to measure.',
    },
  },
  {
    key: 'diciottesimo',
    position: 4,
    inNavigation: true,
    slugIt: 'cocktail-bar-18-anni-roma',
    slugEn: '18th-birthday-cocktail-bar-rome',
    eventTypeSlug: 'diciottesimo',
    recommendedPackage: '',
    faqTopic: 'diciottesimo',
    heroImagePath: '/images/landing/diciottesimo.jpg',
    heroTitle: {
      it: 'Bartender per diciottesimi a Roma',
      en: 'Bartender for 18th birthdays in Rome',
    },
    heroSubtitle: {
      it: 'Una festa vera, con un bartender vero, e niente alcol a chi non ha ancora 18 anni.',
      en: 'A real party with a real bartender, and no alcohol for anyone under 18.',
    },
    highlights: {
      it: [
        'Niente alcol a chi non ha ancora 18 anni',
        'Drink scelti sui gusti dei ragazzi',
        'Attrezzatura, ghiaccio e bottiglie li porto io',
        'Preventivo gratuito e senza impegno',
      ],
      en: [
        'No alcohol for anyone under 18',
        'Drinks chosen around the guests’ tastes',
        'I bring the kit, the ice and the bottles',
        'Free, no-obligation quote',
      ],
    },
    body: {
      it: `## Due cose da tenere insieme

Il festeggiato vuole una festa che sembri una festa vera. I genitori vogliono stare tranquilli. Si possono avere tutte e due.

## La regola

Ai minorenni non servo alcol: lo vieta la legge e non faccio eccezioni, nemmeno con il permesso dei genitori. Se alla festa ci sono ospiti di età diverse, ne parliamo prima e decidiamo come organizzarci.

## Gli analcolici

Chi non ha ancora 18 anni beve analcolici, e li preparo con la stessa cura degli altri drink: sul momento, scelti sui gusti dei ragazzi. Qualche idea è nella carta, alla voce [analcolici](/it/cocktail#zero); quali preparare lo decidiamo insieme.

## Prima della festa

Mi servono la data, il posto, quante persone sono e più o meno quanti hanno già 18 anni. Con queste informazioni ti preparo una proposta. Se vuoi farti un’idea dei numeri, leggi [quanti cocktail servono per una festa](/it/journal/quanti-cocktail-servono-per-una-festa).

## Il resto della serata

Arrivo con attrezzi, ghiaccio e bottiglie e mi occupo dei drink per tutta la sera, così chi organizza può godersi la festa. Le altre domande, dal pagamento alle zone, sono nelle [domande frequenti](/it/domande-frequenti).`,
      en: `## Two things to keep together

The birthday boy or girl wants a party that feels like a real one. The parents want peace of mind. You can have both.

## The rule

I don’t serve alcohol to minors: the law forbids it and I make no exceptions, not even with parental consent. If the guests are of different ages, we talk about it beforehand and decide how to organise things.

## Alcohol-free drinks

Guests under 18 drink alcohol-free, and I make those with the same care as everything else: on the spot, around the guests’ tastes. There are a few ideas in the list, under [alcohol-free](/en/cocktails#zero); we choose together which ones to make.

## Before the party

I need the date, the place, how many people and roughly how many of them are already 18. With that I put a proposal together. For a sense of the numbers, read [how many cocktails you need for a party](/en/journal/how-many-cocktails-for-a-party).

## The rest of the night

I arrive with the tools, the ice and the bottles and take care of the drinks all night, so whoever is hosting can enjoy the party. Other questions, from payment to areas, are in the [FAQ](/en/faq).`,
    },
    seoTitle: {
      it: 'Barman per feste di 18 anni a Roma',
      en: 'Bartender for 18th birthday parties in Rome',
    },
    seoDescription: {
      it: 'Barman per feste di 18 anni a Roma: drink sui gusti dei ragazzi, analcolici preparati con cura e niente alcol ai minorenni. Preventivo gratuito.',
      en: 'A bartender for 18th birthday parties in Rome: drinks around the guests’ tastes, alcohol-free ones made with care, no alcohol for minors. Free quote.',
    },
  },
  {
    key: 'laurea',
    position: 5,
    inNavigation: true,
    slugIt: 'cocktail-bar-laurea-roma',
    slugEn: 'graduation-party-cocktail-bar-rome',
    eventTypeSlug: 'laurea',
    recommendedPackage: '',
    faqTopic: 'laurea',
    heroImagePath: '/images/landing/laurea.jpg',
    heroTitle: {
      it: 'Bartender per feste di laurea a Roma',
      en: 'Bartender for graduation parties in Rome',
    },
    heroSubtitle: {
      it: 'Dal brindisi alla fine della festa: ai drink penso io, tu festeggi.',
      en: 'From the toast to the end of the party: I take care of the drinks, you celebrate.',
    },
    highlights: {
      it: [
        'Dal brindisi alla fine della festa',
        'Drink scelti sui gusti tuoi e dei tuoi amici',
        'Attrezzatura, ghiaccio e bottiglie li porto io',
        'Preventivo gratuito e senza impegno',
      ],
      en: [
        'From the toast to the end of the party',
        'Drinks chosen around your tastes and your friends’',
        'I bring the kit, the ice and the bottles',
        'Free, no-obligation quote',
      ],
    },
    body: {
      it: `## Una festa in due tempi

Spesso una laurea si festeggia due volte: prima il brindisi con la famiglia, poi la serata con gli amici. Posso seguire tutte e due le parti, o solo quella che ti serve.

## Il brindisi e la serata

Per il brindisi servono pochi drink, pronti in fretta, perché arrivano tutti insieme. Per la serata con gli amici la carta può essere più lunga, costruita sui vostri gusti: qualche idea è nella [carta](/it/cocktail).

## Dove

In casa, in terrazza, in giardino o in un locale preso per l’occasione, a Roma e provincia. Lavoro su un tavolo o un piano che trovo sul posto. Se organizzi tu, in [come organizzare un open bar in casa](/it/journal/organizzare-open-bar-in-casa) trovi dove mettere il bar e come evitare la coda.

## Quando scrivermi

Le date delle sessioni si sanno presto: appena conosci la tua, scrivimi. Lavoro anche sulle navi da crociera, quindi vediamo subito se in quel periodo sono a Roma. Se la data non è ancora sicura, nel modulo puoi indicarlo.

## Quanto bere serve

Dipende da quante persone siete e da quanto dura la serata. Ho messo i conti per 20, 30 e 50 persone in [quanti cocktail servono per una festa](/it/journal/quanti-cocktail-servono-per-una-festa).`,
      en: `## A party in two halves

A graduation is often celebrated twice: first the toast with the family, then the night with friends. I can cover both halves, or just the one you need.

## The toast and the night

The toast needs a few drinks, ready fast, because everyone arrives at once. For the night with friends the list can be longer, built around your tastes: there are a few ideas in the [drinks list](/en/cocktails).

## Where

At home, on a terrace, in a garden or in a venue hired for the occasion, in Rome and its province. I work at a table or a counter I find on site. If you are organising it yourself, [how to run an open bar at home](/en/journal/how-to-run-an-open-bar-at-home) covers where to put the bar and how to avoid the queue.

## When to get in touch

Graduation dates are known early: as soon as you know yours, get in touch. I also work on cruise ships, so we’ll see straight away whether I’m in Rome then. If the date isn’t certain yet, you can say so in the form.

## How much to drink

It depends on how many of you there are and how long the night lasts. I’ve put the numbers for 20, 30 and 50 guests in [how many cocktails you need for a party](/en/journal/how-many-cocktails-for-a-party).`,
    },
    seoTitle: {
      it: 'Barman per feste di laurea a Roma',
      en: 'Bartender for graduation parties in Rome',
    },
    seoDescription: {
      it: 'Barman per la festa di laurea a Roma e provincia: dal brindisi in famiglia alla serata con gli amici. Porto io bottiglie e ghiaccio. Preventivo gratuito.',
      en: 'A bartender for your graduation party in Rome: from the family toast to the night with friends. I bring the bottles and the ice. Free quote.',
    },
  },
  {
    key: 'aziendale',
    position: 6,
    inNavigation: true,
    slugIt: 'cocktail-bar-eventi-aziendali-roma',
    slugEn: 'corporate-cocktail-bar-rome',
    eventTypeSlug: 'aziendale',
    recommendedPackage: '',
    faqTopic: 'aziendale',
    heroImagePath: '/images/landing/aziendale.jpg',
    heroTitle: {
      it: 'Bartender per eventi aziendali a Roma',
      en: 'Bartender for corporate events in Rome',
    },
    heroSubtitle: {
      it: 'Inaugurazioni, cene di Natale, serate di squadra: drink preparati al momento, e un solo referente.',
      en: 'Openings, Christmas dinners, team nights: drinks made on the spot, and one person to deal with.',
    },
    highlights: {
      it: [
        'Orari concordati prima e rispettati',
        'Attrezzatura, ghiaccio e bottiglie li porto io',
        'Un solo referente: io',
        'Preventivo gratuito e su misura',
      ],
      en: [
        'Timings agreed in advance and kept',
        'I bring the kit, the ice and the bottles',
        'One person to deal with: me',
        'Free quote, made to measure',
      ],
    },
    body: {
      it: `## Cosa mi serve sapere

Per prepararti una proposta mi bastano data, luogo, numero di persone e orari. Ti rispondo io.

## Come lavoro

Lavoro veloce e con precisione: sulle navi da crociera sono abituato a servire tante persone in poco tempo. Porto attrezzi, ghiaccio e bottiglie, e lavoro su un tavolo o un piano che trovo sul posto.

## Una nota sulla fattura

Oggi non ho la partita IVA, quindi non emetto fattura. Se alla tua azienda serve, dimmelo quando mi scrivi: è meglio saperlo subito, prima di parlare del resto.

## Inaugurazioni, cene di Natale, serate di squadra

Le date dipendono dai periodi in cui sono a Roma, perché lavoro anche sulle navi: per le cene di fine anno conviene scrivermi per tempo. Come funziona il servizio, passo per passo, è nella pagina [del servizio](/it/pacchetti); le altre domande sono nelle [domande frequenti](/it/domande-frequenti).`,
      en: `## What I need to know

To put a proposal together I only need the date, the place, the number of people and the timings. I reply myself.

## How I work

I work fast and precisely: on cruise ships I’m used to serving a lot of people in a short time. I bring the tools, the ice and the bottles, and work at a table or a counter I find on site.

## A note on invoices

I don’t have an Italian VAT number for now, so I can’t issue invoices. If your company needs one, tell me when you get in touch: better to know straight away, before we talk about the rest.

## Openings, Christmas dinners, team nights

Dates depend on when I’m in Rome, because I also work on cruise ships: for end-of-year dinners it’s worth getting in touch early. How the service works, step by step, is on the [service page](/en/packages); other questions are in the [FAQ](/en/faq).`,
    },
    seoTitle: {
      it: 'Barman per eventi aziendali a Roma',
      en: 'Bartender for corporate events in Rome',
    },
    seoDescription: {
      it: 'Barman per eventi aziendali a Roma: inaugurazioni, cene di Natale, serate di squadra. Orari concordati e un solo referente. Preventivo gratuito.',
      en: 'A bartender for corporate events in Rome: openings, Christmas dinners, team nights. Agreed timings and one person to deal with. Free quote.',
    },
  },
];

/* -------------------------------------------------------------------------- */
/* Journal                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Articles for people still finding out. Each one links, in its own text, to
 * the two or three service pages its reader is likely to need next, with
 * different words each time. No numbers about prices until Samuele sets them;
 * the quantities article states every assumption its numbers come from.
 */
export const postSeeds = [
  {
    slugIt: 'quanto-costa-cocktail-bar-a-domicilio-roma',
    slugEn: 'what-a-private-cocktail-bar-costs-in-rome',
    published: true,
    coverImagePath: '/images/journal/costo-cocktail-bar.jpg',
    title: {
      it: 'Quanto costa un bartender a domicilio a Roma',
      en: 'What a private bartender costs in Rome',
    },
    excerpt: {
      it: 'Cosa c’è dentro un preventivo, cosa sposta davvero il prezzo, cosa oggi non è compreso e le domande da fare prima di scegliere.',
      en: 'What goes into a quote, what really moves the price, what is not included for now and the questions to ask before you choose.',
    },
    seoTitle: {
      it: 'Quanto costa un barman a domicilio a Roma',
      en: 'What a private bartender costs in Rome',
    },
    seoDescription: {
      it: 'Cosa c’è nel preventivo di un barman a domicilio a Roma, cosa fa cambiare il prezzo, cosa oggi non è compreso e le domande da fare prima di scegliere.',
      en: 'What a private bartender quote in Rome includes, what changes the price, what is not included and the questions to ask before you choose.',
    },
    body: {
      it: `Il prezzo di un barman a domicilio cambia molto a seconda di cosa comprende. Prima di confrontare due preventivi, conviene capire quali voci ci sono dentro.

## Cosa può esserci in un preventivo

- **Il bartender.** La persona che prepara i drink per tutta la sera.
- **Le bottiglie.** Alcolici, mixer, succhi e frutta. Io le compro e le porto: non devi fare la spesa né calcolare le quantità.
- **Il ghiaccio.** Ne serve più di quanto si pensi, ed è la prima cosa che finisce.
- **Attrezzi e bicchieri.** Shaker, attrezzi da bar e bicchieri, che nel mio caso sono monouso.

Se un preventivo non comprende le bottiglie, quella spesa resta a te: tienine conto quando confronti i numeri.

## Cosa sposta il prezzo

- **Quante persone bevono.** È il fattore principale.
- **Cosa bevono.** Un drink con un distillato pregiato costa di più; uno con tanta frutta fresca richiede più tempo.
- **Il posto.** Distanza, accessi e spazio a disposizione contano.
- **Gli orari.** Quanto dura la festa e quando si beve di più.

Per farti un’idea delle quantità, in [quanti cocktail servono per una festa](/it/journal/quanti-cocktail-servono-per-una-festa) ci sono i conti per 20, 30 e 50 persone.

## Cosa oggi non è compreso nel mio preventivo

Lo dico subito, così confronti preventivi uguali:

- **Il bancone.** Lavoro su un tavolo o un piano che trovo sul posto.
- **I bicchieri di vetro.** Uso bicchieri monouso.
- **La fattura.** Oggi non ho la partita IVA.
- **Un secondo bartender.** Di solito lavoro da solo; per le feste molto grandi valutiamo insieme se serve un aiuto.

## Le domande da fare

1. Le bottiglie sono comprese?
2. Il ghiaccio è compreso?
3. Cosa devo mettere a disposizione io?
4. Cosa succede se gli ospiti aumentano?
5. Il prezzo concordato può cambiare a fine serata?

## Perché qui non trovi un prezzo fisso

Ogni festa è diversa, quindi faccio ogni preventivo su misura. Come funziona, dalla richiesta alla data, lo trovi nella pagina [del servizio](/it/pacchetti). Se vuoi un numero per la tua festa, [raccontamela dal modulo](/it/richiedi-preventivo): ti rispondo io, ed è gratuito e senza impegno.`,
      en: `The price of a private bartender varies a lot depending on what it includes. Before comparing two quotes, it is worth understanding what is inside them.

## What a quote can include

- **The bartender.** The person who makes the drinks all night.
- **The bottles.** Spirits, mixers, juices and fruit. I buy them and bring them: you don’t have to shop or work out quantities.
- **The ice.** You need more than you think, and it is the first thing to run out.
- **Tools and cups.** A shaker, bar tools and cups, which in my case are disposable.

If a quote doesn’t include the bottles, that cost is still yours: keep it in mind when you compare the numbers.

## What moves the price

- **How many people drink.** It is the main factor.
- **What they drink.** A drink with a premium spirit costs more; one with lots of fresh fruit takes longer.
- **The place.** Distance, access and the space available all count.
- **The timings.** How long the party lasts and when people drink the most.

For a sense of the quantities, [how many cocktails you need for a party](/en/journal/how-many-cocktails-for-a-party) has the numbers for 20, 30 and 50 guests.

## What my quote does not include, for now

I’d rather say it up front, so you compare like with like:

- **A bar counter.** I work at a table or a counter I find on site.
- **Glassware.** I use disposable cups.
- **An invoice.** I don’t have an Italian VAT number for now.
- **A second bartender.** I usually work alone; for very large parties we decide together whether an extra pair of hands is needed.

## Questions worth asking

1. Are the bottles included?
2. Is the ice included?
3. What do I need to provide?
4. What happens if more guests turn up?
5. Can the agreed price change at the end of the night?

## Why there is no fixed price here

Every party is different, so I make every quote to measure. How it works, from the request to the date, is on the [service page](/en/packages). If you want a figure for your party, [tell me about it through the form](/en/request-a-quote): I reply myself, and it’s free and commits you to nothing.`,
    },
  },
  {
    slugIt: 'quanti-cocktail-servono-per-una-festa',
    slugEn: 'how-many-cocktails-for-a-party',
    published: true,
    coverImagePath: '/images/journal/quanti-cocktail.jpg',
    title: {
      it: 'Quanti cocktail servono per una festa: i conti per 20, 30 e 50 persone',
      en: 'How many cocktails you need for a party: the numbers for 20, 30 and 50 guests',
    },
    excerpt: {
      it: 'Quanti drink, quante bottiglie, quanto ghiaccio e quanti bicchieri servono: i conti per 20, 30 e 50 persone, le ipotesi da cui partono e gli errori più comuni.',
      en: 'How many drinks, bottles, kilos of ice and cups you need: the numbers for 20, 30 and 50 guests, the assumptions behind them and the most common mistakes.',
    },
    seoTitle: {
      it: 'Quanti cocktail e quanto ghiaccio per una festa',
      en: 'How many cocktails and how much ice for a party',
    },
    seoDescription: {
      it: 'Quanti drink, bottiglie, chili di ghiaccio e bicchieri servono per una festa di 20, 30 o 50 persone: i conti, le ipotesi e gli errori da evitare.',
      en: 'How many drinks, bottles, kilos of ice and cups you need for a party of 20, 30 or 50: the numbers, the assumptions behind them and the mistakes to avoid.',
    },
    body: {
      it: `La risposta breve: in una serata di quattro ore conta indicativamente **tra 2,5 e 3,5 drink a persona**. Per 30 persone sono tra 75 e 105 drink. Il numero vero dipende dalla festa, quindi ecco come ragionare, con i conti per 20, 30 e 50 persone.

## Le ipotesi

Tutti i conti qui sotto partono da queste ipotesi. Le scrivo perché tu possa cambiarle e rifare i conti per la tua festa:

- una serata di **quattro ore**;
- **2,5–3,5 drink a persona**: si sale se fa caldo, se la festa finisce tardi o se c’è poco da mangiare; si scende se c’è una cena vera;
- **5 cl di distillato** per drink, quindi **14 drink** da una bottiglia da 70 cl;
- **da mezzo chilo a un chilo di ghiaccio a persona**, verso il chilo d’estate;
- **almeno due bicchieri a persona**.

## I conti

- **20 persone:** 50–70 drink, 4–5 bottiglie di distillato, 10–20 kg di ghiaccio, almeno 40 bicchieri.
- **30 persone:** 75–105 drink, 6–8 bottiglie di distillato, 15–30 kg di ghiaccio, almeno 60 bicchieri.
- **50 persone:** 125–175 drink, 9–13 bottiglie di distillato, 25–50 kg di ghiaccio, almeno 100 bicchieri.

Le bottiglie si dividono fra le basi che scegli: gin, vodka, rum, tequila. A queste si aggiungono mixer, succhi e frutta.

## Il ghiaccio

È la cosa che finisce per prima. Serve per shakerare, per riempire i bicchieri e per tenere in fresco le bottiglie: per questo il conto è così alto rispetto a quello che finisce nei drink.

## I bicchieri

Calcola **almeno due bicchieri a persona**, di più se non pensi di lavarli durante la serata.

## Gli errori più comuni

- **Una carta troppo lunga.** Più drink in carta vuol dire più bottiglie aperte e più attesa. Pochi drink fatti bene funzionano meglio.
- **Dimenticare chi non beve.** Un paio di analcolici costruiti come cocktail veri fanno la differenza.
- **Sottovalutare lime e limoni.** Nei sour se ne usano tanti.
- **Comprare il ghiaccio troppo presto,** senza un posto dove conservarlo.

## Se preferisci non pensarci

Le bottiglie le compro io e le quantità le calcolo io, sui gusti tuoi e dei tuoi ospiti. Se stai organizzando un compleanno o una cena in casa, guarda come lavoro alle [feste private](/it/cocktail-bar-feste-private-roma); per una laurea, la pagina sulle [feste di laurea](/it/cocktail-bar-laurea-roma). E se ti chiedi cosa c’è dentro un preventivo, ho scritto anche [quanto costa un bartender a domicilio](/it/journal/quanto-costa-cocktail-bar-a-domicilio-roma).`,
      en: `The short answer: over a four-hour evening, allow roughly **between 2.5 and 3.5 drinks per person**. For 30 people that is between 75 and 105 drinks. The real number depends on the party, so here is how to think about it, with the numbers for 20, 30 and 50 guests.

## The assumptions

All the numbers below start from these assumptions. I spell them out so you can change them and redo the maths for your own party:

- an evening of **four hours**;
- **2.5–3.5 drinks per person**: more if it is hot, if the party runs late or if there is little to eat; fewer if there is a proper dinner;
- **5 cl of spirit** per drink, so **14 drinks** from a 70 cl bottle;
- **half a kilo to a kilo of ice per person**, nearer the kilo in summer;
- **at least two cups per person**.

## The numbers

- **20 guests:** 50–70 drinks, 4–5 bottles of spirits, 10–20 kg of ice, at least 40 cups.
- **30 guests:** 75–105 drinks, 6–8 bottles of spirits, 15–30 kg of ice, at least 60 cups.
- **50 guests:** 125–175 drinks, 9–13 bottles of spirits, 25–50 kg of ice, at least 100 cups.

The bottles are split between the bases you choose: gin, vodka, rum, tequila. Then add mixers, juices and fruit.

## The ice

It is the first thing to run out. It is for shaking, for filling the cups and for keeping the bottles cold: that is why the figure is so high compared with what ends up in the drinks.

## The cups

Allow **at least two cups per person**, more if you are not planning to wash any during the night.

## The most common mistakes

- **A list that is too long.** More drinks on the list means more open bottles and longer waits. A few drinks made well work better.
- **Forgetting the people who don’t drink.** A couple of alcohol-free drinks built like real cocktails make a difference.
- **Underestimating limes and lemons.** Sours use a lot of them.
- **Buying the ice too early,** with nowhere to keep it.

## If you would rather not think about it

I buy the bottles and I work out the quantities, around your tastes and your guests’. If you are planning a birthday or a dinner at home, see how I work at [private parties](/en/private-party-cocktail-bar-rome); for a graduation, the page on [graduation parties](/en/graduation-party-cocktail-bar-rome). And if you are wondering what goes into a quote, I have also written up [what a private bartender costs](/en/journal/what-a-private-cocktail-bar-costs-in-rome).`,
    },
  },
  {
    slugIt: 'organizzare-open-bar-in-casa',
    slugEn: 'how-to-run-an-open-bar-at-home',
    published: true,
    coverImagePath: '/images/journal/open-bar-in-casa.jpg',
    title: {
      it: 'Open bar in casa: come organizzarlo senza impazzire',
      en: 'An open bar at home: how to run one without losing your mind',
    },
    excerpt: {
      it: 'Dove mettere la postazione, come evitare la coda, quanto ghiaccio serve e perché una carta corta funziona meglio.',
      en: 'Where to set up, how to avoid the queue, how much ice you need and why a short list works better.',
    },
    seoTitle: {
      it: 'Open bar a domicilio: come organizzarlo in casa',
      en: 'How to run an open bar at home',
    },
    seoDescription: {
      it: 'Come organizzare un open bar in casa: dove mettere il bar, quali drink scegliere, quanto ghiaccio e quanti bicchieri servono, quando chiamare un barman.',
      en: 'How to run an open bar at home: where to set up, which drinks to choose, how much ice and how many cups you need, and when to hire a bartender.',
    },
    body: {
      it: `Un open bar in casa raramente va male per colpa dei cocktail. Va male per la logistica: la postazione nel posto sbagliato, la coda, il ghiaccio che finisce, una carta troppo lunga.

## Dove mettere la postazione

Non nell’angolo più comodo, ma in un punto di passaggio, dove le persone si muovono. Intorno serve spazio per due o tre persone in attesa senza bloccare il passaggio. Evita la cucina: è già il posto dove si ammassano tutti.

## Pochi drink, fatti bene

Con troppi cocktail in carta le persone ci mettono di più a scegliere, si aprono troppe bottiglie e l’attesa si allunga. Meglio una carta corta, per esempio:

- uno o due drink **veloci da preparare**, come Gin Tonic o Spritz;
- un paio di **sour**, come Margarita o Daiquiri;
- uno **lungo e fresco**, come Mojito o Paloma;
- uno **da fine serata**, come l’Espresso Martini;
- e almeno un **analcolico**.

Altre idee da cui partire sono nella [carta dei cocktail](/it/cocktail).

## La coda

Si forma quasi sempre all’inizio, quando arrivano tutti insieme. Un drink di benvenuto già pronto, da offrire a chi entra, toglie il primo picco e mette subito qualcosa in mano a tutti.

## Ghiaccio, bicchieri, rifiuti

- **Ghiaccio:** da mezzo chilo a un chilo a persona, a seconda del caldo.
- **Bicchieri:** almeno due a persona.
- **Rifiuti:** un paio di sacchi vicino alla postazione, non uno solo in cucina.

I conti completi per 20, 30 e 50 persone sono in [quanti cocktail servono per una festa](/it/journal/quanti-cocktail-servono-per-una-festa).

## Quando chiamare qualcuno

Con pochi amici, un open bar in casa si gestisce. Con tanti ospiti diventa un lavoro vero, e di solito tocca a chi organizza passare la serata a versare. È lì che posso pensarci io: porto attrezzi, ghiaccio e bottiglie, e tu stai con i tuoi ospiti. Come funziona, passo per passo, è nella pagina sul [servizio di barman a domicilio](/it/pacchetti); per un compleanno o una serata in terrazza, vedi quella sulle [feste private](/it/cocktail-bar-feste-private-roma).`,
      en: `An open bar at home rarely goes wrong because of the cocktails. It goes wrong on logistics: the bar in the wrong place, the queue, the ice running out, a list that is too long.

## Where to set up

Not in the most convenient corner, but somewhere people pass through. Leave room for two or three people waiting without blocking the way. Avoid the kitchen: it is already where everyone crowds.

## A few drinks, made well

With too many cocktails on the list people take longer to choose, too many bottles get opened and the wait gets longer. A short list works better, for example:

- one or two drinks that are **quick to make**, like a Gin & Tonic or a Spritz;
- a couple of **sours**, like a Margarita or a Daiquiri;
- one **long, fresh** drink, like a Mojito or a Paloma;
- one **end-of-night** drink, like an Espresso Martini;
- and at least one **alcohol-free** drink.

More ideas to start from are in the [cocktail list](/en/cocktails).

## The queue

It almost always forms at the start, when everyone arrives at once. A welcome drink ready to hand to people as they come in takes away the first rush and puts something in everyone’s hand straight away.

## Ice, cups, rubbish

- **Ice:** half a kilo to a kilo per person, depending on the heat.
- **Cups:** at least two per person.
- **Rubbish:** a couple of bags next to the bar, not one in the kitchen.

The full numbers for 20, 30 and 50 guests are in [how many cocktails you need for a party](/en/journal/how-many-cocktails-for-a-party).

## When to call someone

With a few friends, an open bar at home is manageable. With a lot of guests it becomes a real job, and the host usually ends up pouring all night. That is where I can take over: I bring the tools, the ice and the bottles, and you stay with your guests. How it works, step by step, is on the page about my [private bartender service](/en/packages); for a birthday or a night on a terrace, see the one on [private parties](/en/private-party-cocktail-bar-rome).`,
    },
  },
];
