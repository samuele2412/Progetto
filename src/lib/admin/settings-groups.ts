/**
 * Human labels for the settings editor. Anything not listed here still renders
 * — the key is prettified — so adding a setting never breaks the panel.
 */
export const settingsGroupMeta: Record<string, { title: string; description: string }> = {
  brand: { title: 'Brand', description: 'Nome, descrittore e claim. Compaiono in header, footer e metadati.' },
  contact: {
    title: 'Contatti',
    description: 'Numeri, email, messaggio precompilato di WhatsApp e i periodi in cui sei a Roma.',
  },
  social: { title: 'Social', description: 'Link ai profili. Lascia vuoto per nascondere il link.' },
  hero: {
    title: 'Home · Apertura',
    description:
      'La prima schermata: cosa fai e dove, il titolo, una frase, il pulsante per il preventivo, il link alla sezione del servizio e due fatti in fondo.',
  },
  service: {
    title: 'Home · I. Il servizio (e la pagina del servizio)',
    description:
      'La sezione I della home (titolo, frase e tre punti) e la pagina del servizio (/pacchetti): cosa porti, cosa serve a chi ti chiama, prezzo e passaggi. I passaggi compaiono anche nel contatto in fondo alla home.',
  },
  method: {
    title: 'Home · III. La carta',
    description:
      'La frase che ti distingue, con le tue parole, e il link alla carta. Sotto compaiono i primi tre cocktail «in evidenza»; le tre foto sono in «Home · Fotografie».',
  },
  intro: {
    title: 'Home · IV. Chi sono, in breve',
    description: 'Tre o quattro righe di fatti. La foto è quella della sezione «Chi sono»; sotto compare la tua formazione.',
  },
  homePhotos: {
    title: 'Home · Fotografie',
    description:
      'Le due foto del servizio, le tre delle occasioni (nell’ordine: feste private, matrimoni, eventi aziendali) e le tre della carta. Sono temporanee: carica le tue in Media, copia il percorso e incollalo qui, aggiornando la descrizione di cosa si vede.',
  },
  home: {
    title: 'Home · II. Le occasioni, V. Domande e titoli delle pagine',
    description:
      'Le tre occasioni della home (ognuna apre la sua pagina: feste private, matrimoni, eventi aziendali, in quest’ordine), i titoli di cocktail, galleria e domande frequenti (in home compaiono le prime cinque domande generali) e il blocco di contatto in fondo a ogni pagina.',
  },
  about: {
    title: 'Chi sono',
    description:
      'La tua presentazione: storia, formazione, come lavori. Solo fatti veri. Nei testi lunghi lascia una riga vuota tra un paragrafo e l’altro.',
  },
  partners: { title: 'Collaboriamo', description: 'Pagina rivolta a location, planner e catering.' },
  requestForm: { title: 'Modulo di richiesta', description: 'Testi del configuratore e del messaggio di conferma.' },
  seo: { title: 'SEO', description: 'Title, meta description e immagine di anteprima predefiniti.' },
  legal: { title: 'Legale', description: 'Titolare del trattamento e testi di privacy e cookie policy.' },
};

export const settingsFieldLabels: Record<string, string> = {
  name: 'Nome',
  descriptor: 'Descrittore',
  claim: 'Claim',
  legalName: 'Ragione sociale',
  vatNumber: 'Partita IVA (se ce l’hai)',
  phone: 'Telefono (formato +39…)',
  whatsapp: 'WhatsApp (solo cifre, es. 39…)',
  whatsappMessage: 'Messaggio precompilato WhatsApp',
  email: 'Email',
  serviceArea: 'Zona servita',
  availability: 'Frase sulla disponibilità (footer)',
  periods: 'Periodi in cui sei a Roma (es. «A Roma dal 10 dicembre al 20 gennaio»). Vuoto = non compare',
  defaultCountryCode: 'Prefisso internazionale predefinito (senza +, es. 39)',
  instagram: 'URL Instagram',
  tiktok: 'URL TikTok',
  facebook: 'URL Facebook',
  eyebrow: 'Sopratitolo',
  title: 'Titolo',
  subtitle: 'Sottotitolo',
  primaryCta: 'Pulsante principale',
  secondaryCta: 'Link accanto al pulsante (porta alla sezione del servizio, più in basso)',
  note: 'Nota',
  imagePath: 'Immagine',
  imageAlt: 'Descrizione della foto (cosa si vede: aggiornala se cambi la foto)',
  videoPath: 'Video (facoltativo)',
  linkLabel: 'Testo del link',
  homeEyebrow: 'Sopratitolo in home',
  homeTitle: 'Titolo in home',
  homeBody: 'Testo in home',
  homeLinkLabel: 'Testo del link in home',
  homeItems: 'I tre punti in home (Titolo | Testo, uno per riga)',
  service1: 'Servizio — foto grande',
  service1Alt: 'Servizio — cosa si vede nella foto grande',
  service2: 'Servizio — foto piccola (sovrapposta alla grande, su schermi larghi)',
  service2Alt: 'Servizio — cosa si vede nella foto piccola',
  occasion1: 'Occasioni — foto delle feste private',
  occasion1Alt: 'Occasioni — cosa si vede nella foto delle feste private',
  occasion2: 'Occasioni — foto dei matrimoni',
  occasion2Alt: 'Occasioni — cosa si vede nella foto dei matrimoni',
  occasion3: 'Occasioni — foto degli eventi aziendali',
  occasion3Alt: 'Occasioni — cosa si vede nella foto degli eventi aziendali',
  mood1: 'La carta — foto 1 (la più grande)',
  mood1Alt: 'La carta — cosa si vede nella foto 1',
  mood2: 'La carta — foto 2',
  mood2Alt: 'La carta — cosa si vede nella foto 2',
  mood3: 'La carta — foto 3',
  mood3Alt: 'La carta — cosa si vede nella foto 3',
  pageTitle: 'Titolo della pagina',
  pageIntro: 'Introduzione della pagina',
  bringTitle: 'Titolo — cosa porti',
  bringItems: 'Cosa porti (uno per riga)',
  needTitle: 'Titolo — cosa serve a chi ti chiama',
  needBody: 'Testo — cosa serve a chi ti chiama',
  drinksTitle: 'Titolo — i drink',
  drinksBody: 'Testo — i drink',
  priceTitle: 'Titolo — il prezzo',
  priceBody: 'Testo — il prezzo',
  stepsTitle: 'Titolo — come si procede',
  steps: 'Passaggi (Titolo | Testo, uno per riga)',
  occasionsEyebrow: 'Sopratitolo — occasioni',
  occasionsTitle: 'Titolo — occasioni',
  occasions: 'Le tre occasioni (Titolo | Testo, una per riga: feste private, matrimoni, eventi aziendali)',
  cocktailsTitle: 'Titolo — cocktail',
  cocktailsIntro: 'Introduzione — cocktail',
  galleryTitle: 'Titolo — galleria',
  galleryIntro: 'Introduzione — galleria',
  faqTitle: 'Sopratitolo — domande frequenti',
  faqIntro: 'Titolo — domande frequenti',
  finalCtaTitle: 'Titolo — contatto finale',
  finalCtaBody: 'Testo — contatto finale',
  finalCtaNote: 'Nota sotto i pulsanti — contatto finale',
  body: 'Testo',
  factsTitle: 'Titolo — formazione',
  facts: 'Formazione ed esperienze (una per riga, senza aggettivi)',
  approachTitle: 'Titolo — come lavori',
  approachBody: 'Testo — come lavori (paragrafi separati da una riga vuota)',
  signature: 'Firma sotto la presentazione (facoltativa)',
  intro: 'Introduzione',
  bullets: 'Elenco puntato (uno per riga)',
  ctaLabel: 'Titolo del riquadro di contatto',
  ctaBody: 'Testo del riquadro di contatto',
  submitLabel: 'Etichetta del pulsante di invio',
  reassurance: 'Testo di rassicurazione',
  successTitle: 'Titolo pagina di conferma',
  successBody: 'Testo pagina di conferma',
  siteName: 'Nome del sito',
  defaultTitle: 'Title predefinito',
  titleTemplate: 'Template dei title (%s = titolo pagina)',
  defaultDescription: 'Meta description predefinita',
  ogImagePath: 'Immagine di anteprima social',
  focusKeywords: 'Argomenti che conosci, separati da virgola (vanno nei dati strutturati per Google: argomenti, non ricerche)',
  personName: 'Il tuo nome, come vuoi che compaia a Google (dati strutturati, autore degli articoli)',
  notIncludedTitle: 'Titolo — cosa oggi non è incluso',
  notIncludedItems: 'Cosa oggi non è incluso (uno per riga, detto chiaro)',
  areaTitle: 'Titolo — dove lavori',
  areaBody: 'Dove lavori: zone e condizioni vere (comuni, trasferta, distanza massima)',
  dataController: 'Titolare del trattamento',
  controllerAddress: 'Indirizzo del titolare',
  privacyEmail: 'Email per richieste privacy',
  lastUpdated: 'Data ultimo aggiornamento (AAAA-MM-GG)',
  privacyBody: 'Testo privacy policy (vuoto = testo predefinito)',
  cookieBody: 'Testo cookie policy (vuoto = testo predefinito)',
};

/**
 * The same key can mean different things in two groups: «facts» is the
 * training list in «Chi sono» and the two lines at the foot of the opening.
 * A `group.key` entry wins over the plain one.
 */
const groupFieldLabels: Record<string, string> = {
  'hero.facts': 'Fatti in fondo alla prima schermata (uno per riga, brevi e veri)',
  'home.cocktailsTitle': 'Titolo — cocktail (in home è il sopratitolo della sezione III)',
};

export function labelForSettingsField(key: string, group?: string): string {
  return (
    (group ? groupFieldLabels[`${group}.${key}`] : undefined) ??
    settingsFieldLabels[key] ??
    key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())
  );
}

/** Fields that deserve a tall editor rather than a single line. */
export const longFields = new Set([
  'body',
  'privacyBody',
  'cookieBody',
  'subtitle',
  'intro',
  'homeBody',
  'pageIntro',
  'needBody',
  'drinksBody',
  'priceBody',
  'areaBody',
  'approachBody',
  'cocktailsIntro',
  'galleryIntro',
  'faqIntro',
  'finalCtaBody',
  'ctaBody',
  'successBody',
  'reassurance',
  'defaultDescription',
  'whatsappMessage',
  'blurb',
]);
