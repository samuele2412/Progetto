/**
 * Default site copy and configuration.
 *
 * Everything here can be overridden from the admin panel (Contenuti); these
 * values are the fallback and the seed. Placeholders in SCREAMING_SNAKE_CASE
 * are meant to be replaced before going live — the admin panel flags them.
 *
 * The copy follows docs/13-brand-voice.md: first person singular, "tu" to the
 * reader, only facts Samuele confirmed. Nothing here may promise what the
 * service does not do today (no counter, no glassware, no invoices, no prices,
 * no fixed reply time) — the "Da evitare" section of that document lists them.
 * The previous copy is frozen in scripts/content/legacy-v1.json.
 */

export type L = { it: string; en: string };
export type LL = { it: string[]; en: string[] };
/** A localized list of small title + body pairs (steps). */
export type LPairs = { it: { title: string; body: string }[]; en: { title: string; body: string }[] };

export type SiteSettings = {
  brand: {
    name: string;
    /** Sits under the wordmark in the header and the footer. */
    descriptor: L;
    claim: L;
    legalName: string;
    vatNumber: string;
  };
  contact: {
    /** E.164, e.g. +39XXXXXXXXXX. Used for tel: links. */
    phone: string;
    /** Digits only, e.g. 39XXXXXXXXXX. Used for wa.me links. */
    whatsapp: string;
    whatsappMessage: L;
    email: string;
    serviceArea: L;
    availability: L;
    /**
     * When Samuele is in Rome and taking parties, in his own words. He works
     * on cruise ships between these periods, so this changes a few times a
     * year; empty means nothing is shown anywhere.
     */
    periods: L;
    /** Prefix applied to national numbers before opening a WhatsApp chat. */
    defaultCountryCode: string;
  };
  social: { instagram: string; tiktok: string; facebook: string };
  /** Home, section 1. */
  hero: {
    eyebrow: L;
    title: L;
    subtitle: L;
    primaryCta: L;
    /** The quieter way on, next to the button: down to the service section. */
    secondaryCta: L;
    /**
     * Two or three short facts at the foot of the opening, one per line: why
     * a stranger can trust him with the party, before reading anything else.
     */
    facts: LL;
    imagePath: string;
    /** Optional short muted loop behind the hero. Leave empty to use the image. */
    videoPath: string;
  };
  /** Home, «Chi sono»: who he is, in three lines. The photo is the one in `about`. */
  intro: {
    eyebrow: L;
    title: L;
    body: L;
    linkLabel: L;
  };
  /** Home, «Il servizio», and the service page (/pacchetti). */
  service: {
    homeEyebrow: L;
    homeTitle: L;
    homeBody: L;
    homeLinkLabel: L;
    /** The three numbered points of the home section: what having him at the party means. */
    homeItems: LPairs;
    pageTitle: L;
    pageIntro: L;
    bringTitle: L;
    bringItems: LL;
    needTitle: L;
    needBody: L;
    drinksTitle: L;
    drinksBody: L;
    priceTitle: L;
    priceBody: L;
    /**
     * What the service does not include today, said plainly on the service
     * page (docs/13-brand-voice.md, «Promesse che oggi non può mantenere»):
     * better read here than discovered after the quote.
     */
    notIncludedTitle: L;
    notIncludedItems: LL;
    /** Where he works: only places and conditions he has confirmed. */
    areaTitle: L;
    areaBody: L;
    stepsTitle: L;
    steps: LPairs;
  };
  /** Home, «La carta»: the one thing that is his, set over the drinks. */
  method: {
    title: L;
    body: L;
    linkLabel: L;
  };
  /** Titles shared by pages, the home's occasions, and the closing call to action. */
  home: {
    /** Home, «Le occasioni»: the three kinds of party, each with its page. */
    occasionsEyebrow: L;
    occasionsTitle: L;
    /** In this order: private parties, weddings, corporate events (their pages are matched by position). */
    occasions: LPairs;
    cocktailsTitle: L;
    cocktailsIntro: L;
    galleryTitle: L;
    galleryIntro: L;
    faqTitle: L;
    faqIntro: L;
    finalCtaTitle: L;
    finalCtaBody: L;
    /** One short line under the call to action. */
    finalCtaNote: L;
  };
  /**
   * The home page's photographs other than the opening and the portrait: the
   * two of the service section, one per occasion, and the three beside the
   * drinks. Paths into the media library, each with what it shows.
   */
  homePhotos: {
    service1: string;
    service1Alt: L;
    service2: string;
    service2Alt: L;
    occasion1: string;
    occasion1Alt: L;
    occasion2: string;
    occasion2Alt: L;
    occasion3: string;
    occasion3Alt: L;
    mood1: string;
    mood1Alt: L;
    mood2: string;
    mood2Alt: L;
    mood3: string;
    mood3Alt: L;
  };
  about: {
    eyebrow: L;
    title: L;
    body: L;
    factsTitle: L;
    /** Training and roles, one per line, no adjectives. */
    facts: LL;
    approachTitle: L;
    approachBody: L;
    imagePath: string;
    /** Describes what the photo shows — not who it is meant to be. */
    imageAlt: L;
    signature: string;
    /**
     * His name as he wants it to appear to Google: the `Person` in the
     * structured data, author of the articles. First name only until he says
     * otherwise.
     */
    personName: string;
  };
  partners: {
    title: L;
    intro: L;
    bullets: LL;
    ctaLabel: L;
    ctaBody: L;
  };
  requestForm: {
    title: L;
    intro: L;
    submitLabel: L;
    reassurance: L;
    successTitle: L;
    successBody: L;
  };
  seo: {
    siteName: string;
    defaultTitle: L;
    titleTemplate: L;
    defaultDescription: L;
    ogImagePath: string;
    /**
     * The subjects he knows, comma-separated: the `knowsAbout` of the business
     * in the structured data, and nothing else. Topics, not search keywords —
     * it used to hold «barman a domicilio Roma», which is a query, not a
     * subject. The key keeps its old name so a saved value is not lost.
     */
    focusKeywords: L;
  };
  legal: {
    dataController: string;
    controllerAddress: string;
    privacyEmail: string;
    lastUpdated: string;
    privacyBody: L;
    cookieBody: L;
  };
};

export const defaultSettings: SiteSettings = {
  brand: {
    name: 'Cordiale',
    // The same words as the home's opening line, everywhere they appear
    // (footer, the inner pages' eyebrow, the manifest).
    descriptor: {
      it: 'Bartender privato · Roma e provincia',
      en: 'Private bartender · Rome and province',
    },
    // The opening's headline, signed again at the foot of every page.
    claim: {
      it: 'Il cocktail bar, a casa tua.',
      en: 'The cocktail bar, at your place.',
    },
    legalName: 'LEGAL_NAME_HERE',
    vatNumber: 'VAT_NUMBER_HERE',
  },

  contact: {
    phone: 'PHONE_NUMBER_HERE',
    whatsapp: 'WHATSAPP_NUMBER_HERE',
    whatsappMessage: {
      it: 'Ciao Samuele! Vorrei un bartender per una festa. Ti racconto: ',
      en: 'Hi Samuele! I’d like a bartender for a party. Here are the details: ',
    },
    email: 'EMAIL_HERE',
    serviceArea: {
      it: 'Roma e provincia. Più lontano? Chiedimi pure.',
      en: 'Rome and its province. Further away? Just ask.',
    },
    availability: {
      it: 'Rispondo io, anche quando sono a bordo.',
      en: 'I reply myself, even when I’m on board.',
    },
    periods: { it: '', en: '' },
    defaultCountryCode: '39',
  },

  social: {
    instagram: 'INSTAGRAM_URL_HERE',
    tiktok: 'TIKTOK_URL_HERE',
    facebook: '',
  },

  hero: {
    eyebrow: {
      it: 'Bartender privato · Roma e provincia',
      en: 'Private bartender · Rome and province',
    },
    // What it is, in five words: a visitor knows what is offered before
    // reading anything else. The eyebrow says who and where.
    title: {
      it: 'Il cocktail bar, a casa tua.',
      en: 'The cocktail bar, at your place.',
    },
    // The first paragraph of the home: what he does in the words people
    // search («a domicilio»), while the heading above keeps the brand's.
    subtitle: {
      it: 'Cocktail su misura, preparati sul momento: faccio il bartender a domicilio, per feste ed eventi. Arrivo con quello che serve per fare da bere, compro io le bottiglie e preparo i drink pensando a te e ai tuoi ospiti.',
      en: 'Made-to-measure cocktails, mixed on the spot: I’m a private bartender for parties and events. I arrive with what it takes to make the drinks, buy the bottles myself and mix with you and your guests in mind.',
    },
    primaryCta: { it: 'Richiedi un preventivo gratuito', en: 'Request a free quote' },
    secondaryCta: { it: 'Scopri il servizio', en: 'See how it works' },
    // Two lines that read as one: the first is said in full lower down, as
    // the title of «Chi sono», so here it stays short.
    facts: {
      it: ['Bartender da quando avevo 16 anni', 'Oggi anche sulle navi da crociera'],
      en: ['A bartender since I was 16', 'Today on cruise ships too'],
    },
    imagePath: '/images/hero/hero-main.jpg',
    videoPath: '',
  },

  service: {
    homeEyebrow: { it: 'Il servizio', en: 'The service' },
    // Why a private bartender, before what he brings.
    homeTitle: {
      it: 'Tu pensi agli ospiti. Al cocktail bar penso io.',
      en: 'You look after your guests. I’ll look after the bar.',
    },
    homeBody: {
      it: 'Non devi fare la spesa, calcolare le quantità o passare la serata a versare: dal primo all’ultimo drink, ci penso io.',
      en: 'No shopping, no working out quantities, no evening spent pouring: from the first drink to the last, I take care of it.',
    },
    homeLinkLabel: { it: 'Come funziona il servizio', en: 'How the service works' },
    // Only what the "Cosa porto io" list below already states: nothing here
    // may promise glassware, a counter or a second pair of hands.
    homeItems: {
      it: [
        {
          title: 'Preparati al momento',
          body: 'Ogni drink lo preparo sul posto, mentre la festa va avanti.',
        },
        {
          title: 'Scelti sui tuoi gusti',
          body: 'Mi dici cosa piace a te e ai tuoi ospiti, e da lì scegliamo insieme cosa preparare.',
        },
        {
          title: 'Il resto lo porto io',
          body: 'Attrezzi, ghiaccio e bicchieri monouso; le bottiglie le compro io. A te serve solo un tavolo o un piano dove lavorare.',
        },
      ],
      en: [
        {
          title: 'Made on the spot',
          body: 'I make every drink on site, while the party goes on.',
        },
        {
          title: 'Chosen around your tastes',
          body: 'You tell me what you and your guests like, and we choose what to make from there.',
        },
        {
          title: 'I bring the rest',
          body: 'The tools, the ice and disposable cups; the bottles I buy myself. All you need is a table or a counter for me to work at.',
        },
      ],
    },
    pageTitle: { it: 'Come funziona il servizio', en: 'How the service works' },
    pageIntro: {
      it: 'Vengo alla tua festa e mi occupo di tutto il bere. Qui trovi cosa porto io, cosa serve a te e come scegliamo cosa preparare.',
      en: 'I come to your party and take care of all the drinks. Here is what I bring, what you need to provide and how we choose what to make.',
    },
    bringTitle: { it: 'Cosa porto io', en: 'What I bring' },
    bringItems: {
      it: [
        'Shaker e attrezzi da bar',
        'Il ghiaccio, con frigo o borse frigo per tenerlo',
        'Le bottiglie, che compro io',
        'I bicchieri, monouso',
      ],
      en: [
        'A shaker and the bar tools',
        'The ice, with a fridge or cool bags to keep it',
        'The bottles, which I buy',
        'The cups, disposable',
      ],
    },
    needTitle: { it: 'Cosa serve a te', en: 'What you need to provide' },
    needBody: {
      it: 'Un tavolo o un piano dove lavorare. Gli altri dettagli, come spazio e orari, li vediamo insieme quando mi scrivi.',
      en: 'A table or a counter to work at. The other details, like space and timings, we work out together when you get in touch.',
    },
    drinksTitle: { it: 'Come scegliamo i drink', en: 'How we choose the drinks' },
    drinksBody: {
      it: 'Mi dici cosa piace a te e ai tuoi ospiti, e da lì scegliamo cosa preparare. Se vuoi qualche idea, nella carta trovi da dove partire.',
      en: 'You tell me what you and your guests like, and we choose what to make from there. If you want a few ideas, the list is a good place to start.',
    },
    priceTitle: { it: 'Quanto costa', en: 'What it costs' },
    priceBody: {
      it: 'Ogni festa è diversa: dipende da quante persone siete, da cosa bevete e dal posto. Per questo faccio ogni preventivo su misura. È gratuito e non impegna.',
      en: 'Every party is different: it depends on how many of you there are, what you drink and where it is. That is why every quote is made to measure. It is free and commits you to nothing.',
    },
    notIncludedTitle: { it: 'Cosa oggi non è incluso', en: 'What is not included, for now' },
    notIncludedItems: {
      it: [
        'Il bancone: lavoro su un tavolo o un piano che trovo sul posto',
        'I bicchieri di vetro: uso bicchieri monouso',
        'La fattura: oggi non ho la partita IVA',
        'Un secondo bartender: di solito lavoro da solo, e per le feste molto grandi valutiamo insieme se serve un aiuto',
      ],
      en: [
        'A bar counter: I work at a table or a counter I find on site',
        'Glassware: I use disposable cups',
        'An invoice: I don’t have an Italian VAT number for now',
        'A second bartender: I usually work alone, and for very large parties we decide together whether an extra pair of hands is needed',
      ],
    },
    areaTitle: { it: 'Dove lavoro', en: 'Where I work' },
    areaBody: {
      it: 'A Roma e in provincia: in casa, in terrazza, in giardino o in un locale preso per l’occasione. Se la festa è più lontano, scrivimi e vediamo.',
      en: 'In Rome and its province: at home, on a terrace, in a garden or in a venue hired for the occasion. If the party is further away, get in touch and we’ll see.',
    },
    stepsTitle: { it: 'Come si procede', en: 'What happens next' },
    steps: {
      it: [
        { title: 'Mi racconti la festa', body: 'Dal modulo: data, zona, quante persone, che tipo di serata.' },
        { title: 'Ti rispondo io', body: 'Con una proposta pensata per la tua festa.' },
        { title: 'Fissiamo la data', body: 'Solo quando la proposta ti convince. Nessuna data si conferma in automatico.' },
      ],
      en: [
        { title: 'Tell me about the party', body: 'Through the form: date, area, how many people, what kind of night.' },
        { title: 'I reply myself', body: 'With a proposal made for your party.' },
        { title: 'We fix the date', body: 'Only once the proposal works for you. No date is confirmed automatically.' },
      ],
    },
  },

  intro: {
    eyebrow: { it: 'Chi sono', en: 'About me' },
    title: {
      it: 'Dietro al bancone da quando avevo 16 anni.',
      en: 'Behind the bar since I was 16.',
    },
    body: {
      it: 'Ho 21 anni. Ho iniziato per caso, in un piccolo bistrot vicino Roma, e mi sono innamorato del mestiere. Oggi lavoro anche come barman sulle navi Costa Crociere, e tra un imbarco e l’altro porto lo stesso ritmo alle feste private.',
      en: 'I’m 21. I started by chance, in a small bistro just outside Rome, and fell in love with the job. Today I also work as a bartender on Costa Cruises ships, and between contracts I bring the same pace to private parties.',
    },
    linkLabel: { it: 'La mia storia', en: 'My story' },
  },

  method: {
    title: {
      it: 'Dimmi cosa bevi di solito. Ti preparo qualcosa di simile, ma più interessante.',
      en: 'Tell me what you usually drink. I’ll make you something similar, but more interesting.',
    },
    body: {
      it: 'Spesso capisco i gusti di una persona solo guardandola. Quando non ci riesco, chiedo. Poi lavoro veloce, senza lasciare niente al caso.',
      en: 'I can often tell what someone likes just by looking at them. When I can’t, I ask. Then I work fast, without leaving anything to chance.',
    },
    linkLabel: { it: 'Vedi la carta', en: 'See the list' },
  },

  home: {
    occasionsEyebrow: { it: 'Le occasioni', en: 'Occasions' },
    occasionsTitle: {
      it: 'Dal compleanno in casa al matrimonio.',
      en: 'From a birthday at home to a wedding.',
    },
    // The opening line of each party's own page, so the two never disagree.
    occasions: {
      it: [
        {
          title: 'Feste private e compleanni',
          body: 'Compleanni, cene, serate in casa o in terrazza: ai drink penso io, tu stai con i tuoi ospiti.',
        },
        {
          title: 'Matrimoni e occasioni speciali',
          body: 'Per l’aperitivo o per il dopocena, d’accordo con chi organizza la giornata.',
        },
        {
          title: 'Eventi aziendali',
          body: 'Inaugurazioni, cene di Natale, serate di squadra: drink preparati al momento e un solo referente.',
        },
      ],
      en: [
        {
          title: 'Private parties and birthdays',
          body: 'Birthdays, dinners, nights at home or on a terrace: I take care of the drinks, you stay with your guests.',
        },
        {
          title: 'Weddings and special occasions',
          body: 'For the drinks reception or after dinner, agreed with whoever runs the day.',
        },
        {
          title: 'Corporate events',
          body: 'Openings, Christmas dinners, team nights: drinks made on the spot, and one person to deal with.',
        },
      ],
    },
    cocktailsTitle: { it: 'La carta', en: 'The list' },
    cocktailsIntro: {
      it: 'I cocktail da cui partire per la tua festa: classici, freschi e analcolici. Se cerchi qualcosa che non c’è, chiedimelo: di solito parto da quello che bevi tu.',
      en: 'Cocktails to start from for your party: classics, fresh drinks and alcohol-free ones. If what you want isn’t here, just ask: I usually start from what you already drink.',
    },
    galleryTitle: { it: 'Galleria', en: 'Gallery' },
    galleryIntro: {
      it: 'Qualche immagine per darti un’idea dell’atmosfera.',
      en: 'A few images to give you a feel for the atmosphere.',
    },
    faqTitle: { it: 'Domande frequenti', en: 'Frequently asked questions' },
    faqIntro: {
      it: 'Le cose da sapere prima di scrivermi.',
      en: 'What is worth knowing before you get in touch.',
    },
    finalCtaTitle: {
      it: 'Raccontami la tua festa.',
      en: 'Tell me about your party.',
    },
    finalCtaBody: {
      it: 'Mi scrivi dal modulo, ti rispondo con una proposta e, se ti convince, fissiamo la data. Il preventivo è gratuito e non impegna.',
      en: 'You write to me through the form, I reply with a proposal and, if it works for you, we fix the date. The quote is free and commits you to nothing.',
    },
    finalCtaNote: {
      it: 'Se sono a bordo, fisso la data per quando torno.',
      en: 'If I’m on board, I book the date for when I’m back.',
    },
  },

  // Temporary stock photographs (docs/photo-sources.md), chosen for one warm,
  // low light. None of them shows Samuele or one of his parties, and the copy
  // around them never says they do.
  homePhotos: {
    service1: '/images/stock/servizio-limone.webp',
    service1Alt: {
      it: 'Mani che spremono un limone con lo spremiagrumi direttamente nello shaker',
      en: 'Hands squeezing a lemon with a citrus press straight into the shaker',
    },
    service2: '/images/stock/servizio-attrezzatura.webp',
    service2Alt: {
      it: 'Strainer e shaker accanto a un cocktail con ghiaccio, bottiglie sfocate sullo sfondo',
      en: 'A strainer and a shaker beside a cocktail on ice, bottles blurred behind',
    },
    occasion1: '/images/stock/occasione-festa.webp',
    occasion1Alt: {
      it: 'Mani che brindano con cocktail diversi, tra coppe e bicchieri bassi',
      en: 'Hands toasting with different cocktails, coupes and short glasses',
    },
    occasion2: '/images/stock/occasione-matrimonio.webp',
    occasion2Alt: {
      it: 'Brindisi con le flûte intorno a una sposa con il bouquet',
      en: 'A toast with flutes around a bride holding her bouquet',
    },
    occasion3: '/images/stock/occasione-aziendale.webp',
    occasion3Alt: {
      it: 'Brindisi tra un cocktail ambrato e un calice di vino rosso',
      en: 'A toast between an amber cocktail and a glass of red wine',
    },
    mood1: '/images/stock/atmosfera-sour.webp',
    mood1Alt: {
      it: 'Whisky sour in coppa con una fetta d’arancia essiccata, sul bancone di legno',
      en: 'A whisky sour in a coupe with a dried orange slice, on a wooden bar',
    },
    mood2: '/images/stock/atmosfera-coppa.webp',
    mood2Alt: {
      it: 'Una mano posa una coppa di cristallo sul bancone, tra luci calde sfocate',
      en: 'A hand setting a crystal coupe down on the bar, warm lights blurred behind',
    },
    mood3: '/images/stock/galleria-ghiaccio-fiamma.webp',
    mood3Alt: {
      it: 'Bicchiere e ghiaccio illuminati da una fiamma su fondo nero',
      en: 'Glass and ice lit by a flame against a black background',
    },
  },

  about: {
    eyebrow: { it: 'Chi sono', en: 'About me' },
    title: { it: 'Sono Samuele.', en: 'I’m Samuele.' },
    body: {
      it: 'Ho 21 anni e lavoro dietro al bancone da quando ne avevo 16. All’inizio era un modo per guadagnare qualcosa, in un piccolo bistrot vicino Roma, e lo alternavo con la scuola. Poi mi sono innamorato del mestiere.\n\nDopo il bistrot ho fatto qualche serata in locali diversi e ho continuato a studiare. Oggi lavoro come barman sulle navi Costa Crociere.\n\nTra un imbarco e l’altro porto il mio lavoro alle feste private, a Roma e provincia. Si chiama Cordiale, e di solito lavoro da solo: dalla prima domanda all’ultimo drink, parli con me.',
      en: 'I’m 21 and I’ve been working behind a bar since I was 16. At first it was a way to earn some money, in a small bistro just outside Rome, alongside school. Then I fell in love with the job.\n\nAfter the bistro I worked a few nights in different venues and kept studying. Today I work as a bartender on Costa Cruises ships.\n\nBetween contracts I bring my work to private parties in Rome and its province. It’s called Cordiale, and I usually work alone: from your first question to the last drink, you deal with me.',
    },
    factsTitle: { it: 'Formazione', en: 'Training' },
    facts: {
      it: ['Corso alla Mixology Academy', 'Master sui cocktail sour', 'Corso da barman per Costa Crociere'],
      en: ['A course at Mixology Academy', 'A masterclass on sour cocktails', 'Bartender training for Costa Cruises'],
    },
    approachTitle: { it: 'Come lavoro', en: 'How I work' },
    approachBody: {
      it: 'Mi dicono spesso che sono molto veloce ma preciso, e che ho un modo elegante di fare da bere. Niente flair: il mio stile sta nei gesti e nel ritmo.\n\nLavoro in ordine e tengo pulito. Quando il lavoro lo permette chiacchiero con gli ospiti, senza esagerare: la serata deve essere più leggera per tutti, anche per chi la organizza.\n\nLa parte che preferisco è quando una serata riesce meglio grazie al mio lavoro. Bastano piccoli segnali: un sorriso, un complimento sincero, un grazie.',
      en: 'People often tell me I’m very fast but precise, and that I have an elegant way of making drinks. No flair: my style is in the gestures and the pace.\n\nI work tidily and keep things clean. When there’s time I chat with the guests, without overdoing it: the night should feel lighter for everyone, including whoever is hosting.\n\nThe part I love most is when a night goes better because of my work. The signs are small: a smile, a sincere compliment, a thank-you.',
    },
    imagePath: '/images/bartender/bartender-portrait.jpg',
    imageAlt: {
      it: 'Mani che completano un cocktail con menta fresca e ghiaccio tritato',
      en: 'Hands finishing a cocktail with fresh mint and crushed ice',
    },
    signature: '',
    personName: 'Samuele',
  },

  partners: {
    title: { it: 'Location, planner, catering', en: 'Venues, planners, caterers' },
    intro: {
      it: 'Se organizzi eventi a Roma e provincia per lavoro, location, wedding planner o catering, posso essere il bartender delle tue serate. Arrivo con la mia attrezzatura e mi adeguo ai tuoi orari e al tuo modo di lavorare con i clienti.',
      en: 'If you organise events in Rome for a living, as a venue, a wedding planner or a caterer, I can be the bartender at your events. I arrive with my own kit and fit around your timings and the way you work with your clients.',
    },
    bullets: {
      it: [
        'Orari e spazi concordati con te prima dell’evento',
        'Attrezzatura, ghiaccio e bottiglie li porto io',
        'Drink scelti sui gusti dei tuoi ospiti',
        'Disponibile tra un imbarco e l’altro: scrivimi per tempo',
        'Oggi non emetto fattura: se ti serve, dimmelo subito',
      ],
      en: [
        'Timings and space agreed with you before the event',
        'I bring the kit, the ice and the bottles',
        'Drinks chosen around your guests’ tastes',
        'Available between contracts at sea: get in touch early',
        'I can’t issue invoices for now: if you need one, tell me straight away',
      ],
    },
    ctaLabel: { it: 'Scrivimi come professionista', en: 'Get in touch as a professional' },
    ctaBody: {
      it: 'Raccontami che eventi organizzi e con che frequenza. Ti rispondo con le date in cui sono disponibile.',
      en: 'Tell me what kind of events you organise and how often. I’ll reply with the dates I’m available.',
    },
  },

  requestForm: {
    title: { it: 'Raccontami la tua festa', en: 'Tell me about your party' },
    // What happens after «Invia», without a reply time he cannot promise.
    intro: {
      it: 'Poche domande veloci: la festa, i dettagli che vuoi darmi e come ricontattarti. Dopo l’invio la richiesta la leggo io e ti rispondo appena posso, anche se sono a bordo. Nessuna data si conferma in automatico.',
      en: 'A few quick questions: the party, any details you want to add, and how to reach you. Once it’s sent I read the request myself and reply as soon as I can, even if I’m on board. No date is confirmed automatically.',
    },
    submitLabel: { it: 'Invia la richiesta', en: 'Send the request' },
    reassurance: {
      it: 'Nessun pagamento e nessun impegno: mi stai solo raccontando la festa.',
      en: 'No payment and no commitment: you’re just telling me about the party.',
    },
    successTitle: { it: 'Richiesta ricevuta.', en: 'Request received.' },
    successBody: {
      it: 'Ti rispondo io appena posso, anche se sono a bordo.',
      en: 'I’ll reply as soon as I can, even if I’m on board.',
    },
  },

  seo: {
    siteName: 'Cordiale',
    // The home page's <title>, used whole (the template is not applied): the
    // service in the words people search, the brand last. «Feste private»
    // belongs to the private-parties page, which answers that search.
    defaultTitle: {
      it: 'Barman e cocktail bar a domicilio a Roma | Cordiale',
      en: 'Private bartender & mobile cocktail bar in Rome | Cordiale',
    },
    // «Roma» is already in every title that needs it.
    titleTemplate: { it: '%s | Cordiale', en: '%s | Cordiale' },
    defaultDescription: {
      it: 'Barman a domicilio a Roma e provincia: sono Samuele, bartender da quando avevo 16 anni. Porto attrezzi, ghiaccio e bottiglie. Preventivo gratuito.',
      en: 'A private bartender at your party in Rome: I’m Samuele, behind the bar since I was 16. I bring the kit, the ice and the bottles. Free, no-obligation quote.',
    },
    ogImagePath: '/images/og/og-default.jpg',
    // Subjects, not queries: what he studied and does (docs/13-brand-voice.md).
    focusKeywords: {
      it: 'cocktail classici, cocktail sour, drink analcolici, mixology, servizio bar per feste ed eventi',
      en: 'classic cocktails, sour cocktails, alcohol-free drinks, mixology, bar service for parties and events',
    },
  },

  legal: {
    dataController: 'LEGAL_NAME_HERE',
    controllerAddress: 'ADDRESS_HERE',
    privacyEmail: 'EMAIL_HERE',
    // The cookie policy gained the light/dark preference on this date.
    lastUpdated: '2026-10-23',
    privacyBody: { it: '', en: '' },
    cookieBody: { it: '', en: '' },
  },
};
