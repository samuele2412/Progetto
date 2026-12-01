import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AboutPage } from '@/components/pages/AboutPage';
import { CocktailsPage } from '@/components/pages/CocktailsPage';
import { FaqPage } from '@/components/pages/FaqPage';
import { HomePage } from '@/components/pages/HomePage';
import { JournalIndexPage, JournalPostPage } from '@/components/pages/JournalPages';
import { LandingPageView } from '@/components/pages/LandingPageView';
import { LegalPage } from '@/components/pages/LegalPage';
import { PackagesPage } from '@/components/pages/PackagesPage';
import { PartnersPage } from '@/components/pages/PartnersPage';
import { RequestPage } from '@/components/pages/RequestPage';
import { ThanksPage } from '@/components/pages/ThanksPage';
import { CmsPage } from '@/components/builder/CmsPage';
import { JsonLd } from '@/components/JsonLd';
import { getBuiltInPages, getPublishedPageBySlug } from '@/lib/cms';
import { d } from '@/lib/dictionary';
import { isLocale, t, type Locale } from '@/lib/i18n';
import { getLandingBySlug, getPostBySlug } from '@/lib/queries';
import { path, routeKeyForSlug, routeSlugs, type RouteKey } from '@/lib/routes';
import { absoluteUrl, breadcrumbJsonLd, buildMetadata, webPageJsonLd } from '@/lib/seo';
import { getSettings } from '@/lib/settings';
import type { SiteSettings } from '@/content/settings';

type PageParams = { locale: string; slug?: string[] };
type SearchParams = Record<string, string | string[] | undefined>;

/**
 * One catch-all instead of a folder per page.
 *
 * Localised slugs (/it/pacchetti vs /en/packages) cannot be expressed as
 * folders for two languages at once, and the hand-written SEO landing pages
 * live in the database — so a single resolver handles both, and every URL the
 * site can produce is decided in exactly one place.
 */
type Resolved =
  | { kind: 'route'; key: RouteKey }
  | { kind: 'landing'; slugIt: string; slugEn: string; id: number }
  | { kind: 'post'; slugIt: string; slugEn: string; id: number }
  | { kind: 'cms'; slug: string }
  | null;

async function resolve(locale: Locale, slug: string[] | undefined): Promise<Resolved> {
  const segments = slug ?? [];

  if (segments.length === 0) return { kind: 'route', key: 'home' };

  if (segments.length === 1) {
    const key = routeKeyForSlug(segments[0], locale);
    if (key && key !== 'home') return { kind: 'route', key };

    const landing = await getLandingBySlug(segments[0]);
    // Only the slug belonging to this locale resolves. Accepting the other
    // language's slug too meant every page had two working URLs per language,
    // which is duplicate content Google has to sort out on its own.
    if (landing && (locale === 'en' ? landing.slugEn : landing.slugIt) === segments[0]) {
      return { kind: 'landing', slugIt: landing.slugIt, slugEn: landing.slugEn, id: landing.id };
    }

    // Pages built in the panel come last, so nothing that already has a URL can
    // be shadowed by one: a page saved with the slug "pacchetti" simply never
    // resolves, instead of quietly replacing the coded route.
    const cms = await getPublishedPageBySlug(segments[0], locale);
    if (cms) return { kind: 'cms', slug: segments[0] };

    return null;
  }

  if (segments.length === 2 && segments[0] === routeSlugs.journal[locale]) {
    const post = await getPostBySlug(segments[1]);
    if (post && (locale === 'en' ? post.slugEn : post.slugIt) === segments[1]) {
      return { kind: 'post', slugIt: post.slugIt, slugEn: post.slugEn, id: post.id };
    }
  }

  return null;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * The name each coded page has in a breadcrumb: the same words as the menu and
 * the footer that lead to it. The home, the thank-you page and the legal pages
 * have none — the first is the root, the others are kept out of the index.
 */
function crumbName(key: RouteKey, locale: Locale): string | null {
  const copy = d(locale);
  const names: Partial<Record<RouteKey, string>> = {
    packages: copy.nav.packages,
    cocktails: copy.nav.cocktails,
    about: copy.nav.about,
    partners: copy.nav.partners,
    faq: copy.nav.faq,
    request: copy.cta.quote,
    journal: copy.nav.journal,
  };
  return names[key] ?? null;
}

/**
 * The coded pages that get a node of their own in the structured data
 * (webPageJsonLd), of which kind, and whether their main subject is the
 * Service they render. «Chi sono» has its AboutPage, the FAQ page is a
 * FAQPage, and the pages kept out of the index need none.
 */
const pageNodes: Partial<Record<RouteKey, { type?: 'WebPage' | 'ContactPage' | 'CollectionPage'; service?: boolean }>> = {
  home: { service: true },
  packages: { service: true },
  cocktails: {},
  partners: {},
  request: { type: 'ContactPage' },
  journal: { type: 'CollectionPage' },
};

async function Breadcrumb({ locale, name, href }: { locale: Locale; name: string; href: string }) {
  const settings = await getSettings();
  return (
    <JsonLd
      data={breadcrumbJsonLd([
        { name: settings.brand.name, path: path('home', locale) },
        { name, path: href },
      ])}
    />
  );
}

/**
 * The coded pages' own <title> and description, and whether they are kept out
 * of the index. One function for the page's metadata and for its node in the
 * structured data (webPageJsonLd), so the two always say the same thing.
 */
async function codedPageSeo(key: RouteKey, locale: Locale, settings: SiteSettings) {
  const en = locale === 'en';

  /**
   * The coded pages' own <title> and description: written for a results page,
   * so they are not the visible headings (which speak in the brand's words —
   * "bartender" — while the title uses the word people search, "barman").
   * The template adds " | Cordiale". Each can be replaced from the panel
   * (Pagine → the page → SEO); see the overrides below.
   */
  const titles: Record<RouteKey, { title: string; description: string; noIndex?: boolean }> = {
    home: {
      title: t(settings.seo.defaultTitle, locale),
      description: t(settings.seo.defaultDescription, locale),
    },
    // «Servizio cocktail a domicilio» and, in English, «cocktail catering»:
    // the searches about the service itself, which no title answered. «Barman
    // a domicilio» stays the home page's — the two titles used to share it
    // (docs/20, I6).
    packages: {
      title: en ? 'Cocktail catering in Rome: how my service works' : 'Servizio cocktail a domicilio a Roma',
      description: en
        ? 'How my cocktail catering works in Rome and its province: what I bring, what you provide, how we choose the drinks. Free, no-obligation quote.'
        : 'Come funziona il servizio cocktail a domicilio a Roma e provincia: cosa porto io, cosa serve a te, come scegliamo i drink. Preventivo gratuito.',
    },
    cocktails: {
      title: en ? 'Party cocktails: classics and alcohol-free' : 'Cocktail per feste: classici e analcolici',
      description: en
        ? 'Cocktails to start from for your party: classics, fresh drinks and alcohol-free ones, made on the spot. Want something else? Ask: I start from your tastes.'
        : 'I cocktail da cui partire per la tua festa: classici, freschi e analcolici, preparati sul momento. Se cerchi altro, chiedimelo: parto dai tuoi gusti.',
    },
    about: {
      title: en ? 'I’m Samuele, a private bartender in Rome' : 'Sono Samuele, bartender a domicilio a Roma',
      description: en
        ? 'I’m Samuele, 21, behind the bar since I was 16. Today I also work on cruise ships, and I bring the same pace to private parties in Rome.'
        : 'Sono Samuele, 21 anni, dietro al bancone da quando ne avevo 16. Oggi lavoro anche sulle navi da crociera e porto lo stesso ritmo alle feste a Roma.',
    },
    partners: {
      title: en ? 'Bartender for venues and planners in Rome' : 'Barman per location, planner e catering a Roma',
      description: en
        ? 'A bartender for event venues, wedding planners and caterers in Rome: I bring the kit, the ice and the bottles and fit around your timings. Get in touch.'
        : 'Bartender per location, wedding planner e catering a Roma e provincia: porto attrezzatura, ghiaccio e bottiglie e mi adeguo ai tuoi orari. Scrivimi.',
    },
    faq: {
      title: en ? 'Private bartender: frequently asked questions' : 'Barman a domicilio: le domande frequenti',
      description: en
        ? 'Questions before you hire a private bartender in Rome: what I bring, what I need on site, cost, when I’m available, under-18s and payment.'
        : 'Le domande prima di chiamare un barman a domicilio a Roma: cosa porto, cosa serve sul posto, quanto costa, quando sono disponibile, minorenni e pagamento.',
    },
    request: {
      title: en ? 'Free quote for a private bartender in Rome' : 'Preventivo gratuito per un barman a domicilio',
      description: en
        ? 'Tell me about the party: date, area and how many guests. I reply myself with a made-to-measure quote, free and no-obligation. Nothing is paid online.'
        : 'Raccontami la festa: data, zona e quante persone. Ti rispondo io con un preventivo su misura, gratuito e senza impegno. Dal sito non si paga niente.',
    },
    thanks: {
      title: t(settings.requestForm.successTitle, locale),
      description: t(settings.requestForm.successBody, locale),
      noIndex: true,
    },
    journal: {
      title: en ? 'Journal: practical notes for a party bar' : 'Journal: consigli per il bar della tua festa',
      description: en
        ? 'Practical notes on the bar for a party: what a private bartender costs, how many cocktails and how much ice you need, how to run an open bar at home.'
        : 'Note pratiche per il bar di una festa: quanto costa un barman, quanti cocktail e quanto ghiaccio servono, come organizzare un open bar in casa.',
    },
    privacy: {
      title: en ? 'Privacy policy' : 'Informativa privacy',
      description: d(locale).footer.privacy,
      noIndex: true,
    },
    cookies: {
      title: 'Cookie policy',
      description: d(locale).footer.cookies,
      noIndex: true,
    },
  };

  const meta = titles[key];

  // What the owner wrote in the panel for this page (Pagine → … → SEO), in
  // this language only: an English field left empty keeps the English default
  // instead of falling back to the Italian override. Before, these fields were
  // saved and never read.
  const row = (await getBuiltInPages()).get(key);
  const own = (value: { it: string; en: string } | undefined) => value?.[locale]?.trim() ?? '';
  return {
    title: own(row?.seoTitle) || meta.title,
    description: own(row?.seoDescription) || meta.description,
    noIndex: Boolean(meta.noIndex || row?.noIndex),
    row,
    own,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) return {};
  const locale: Locale = rawLocale;

  const [settings, resolved] = await Promise.all([getSettings(), resolve(locale, slug)]);
  if (!resolved) return { title: d(locale).misc.notFoundTitle, robots: { index: false, follow: false } };

  if (resolved.kind === 'landing') {
    const landing = await getLandingBySlug(locale === 'en' ? resolved.slugEn : resolved.slugIt);
    if (!landing) return {};
    return buildMetadata({
      title: t(landing.seoTitle, locale),
      description: t(landing.seoDescription, locale),
      locale,
      pathsByLocale: { it: `/it/${landing.slugIt}`, en: `/en/${landing.slugEn}` },
      settings,
      imagePath: landing.heroImagePath,
    });
  }

  if (resolved.kind === 'post') {
    const post = await getPostBySlug(locale === 'en' ? resolved.slugEn : resolved.slugIt);
    if (!post) return {};
    return buildMetadata({
      title: t(post.seoTitle, locale) || t(post.title, locale),
      description: t(post.seoDescription, locale) || t(post.excerpt, locale),
      locale,
      pathsByLocale: {
        it: `/it/${routeSlugs.journal.it}/${post.slugIt}`,
        en: `/en/${routeSlugs.journal.en}/${post.slugEn}`,
      },
      settings,
      imagePath: post.coverImagePath,
      type: 'article',
      publishedTime: new Date(post.publishedAt).toISOString(),
    });
  }

  if (resolved.kind === 'cms') {
    const found = await getPublishedPageBySlug(resolved.slug, locale);
    if (!found) return {};
    const { page, content } = found;
    // Read from the published snapshot, not the row: a draft edit to a meta
    // description must not reach a crawler before the owner publishes it.
    return buildMetadata({
      title: t(content.seoTitle, locale) || t(content.title, locale),
      description: t(content.seoDescription, locale),
      locale,
      pathsByLocale: { it: `/it/${page.slugIt}`, en: `/en/${page.slugEn}` },
      settings,
      imagePath: content.ogImagePath,
      ogTitle: t(content.ogTitle, locale),
      ogDescription: t(content.ogDescription, locale),
      canonicalUrl: content.canonicalUrl,
      noIndex: content.noIndex,
    });
  }

  const key = resolved.key;
  const pathsByLocale = { it: path(key, 'it'), en: path(key, 'en') };
  const { title, description, noIndex, row, own } = await codedPageSeo(key, locale, settings);

  const built = buildMetadata({
    title,
    description,
    locale,
    pathsByLocale,
    settings,
    imagePath: row?.ogImagePath || undefined,
    ogTitle: own(row?.ogTitle),
    ogDescription: own(row?.ogDescription),
    canonicalUrl: row?.canonicalUrl,
    noIndex,
  });
  // The home title already carries the brand; the template would make it
  // "… | Cordiale | Cordiale". `absolute` opts out.
  return key === 'home' ? { ...built, title: { absolute: title } } : built;
}

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<PageParams>;
  searchParams: Promise<SearchParams>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;

  const resolved = await resolve(locale, slug);
  if (!resolved) notFound();

  if (resolved.kind === 'landing') {
    const landing = await getLandingBySlug(locale === 'en' ? resolved.slugEn : resolved.slugIt);
    if (!landing) notFound();
    return <LandingPageView locale={locale} landing={landing} />;
  }

  if (resolved.kind === 'post') {
    const post = await getPostBySlug(locale === 'en' ? resolved.slugEn : resolved.slugIt);
    if (!post) notFound();
    return <JournalPostPage locale={locale} post={post} />;
  }

  if (resolved.kind === 'cms') {
    const found = await getPublishedPageBySlug(resolved.slug, locale);
    if (!found) notFound();
    // CmsPage publishes its own breadcrumb.
    return <CmsPage locale={locale} page={found.content} slug={resolved.slug} />;
  }

  const key = resolved.key;
  const name = crumbName(key, locale);
  const node = pageNodes[key];
  const [content, settings] = await Promise.all([routeContent(key, locale, searchParams), getSettings()]);
  const seo = node ? await codedPageSeo(key, locale, settings) : null;
  const url = absoluteUrl(path(key, locale));
  return (
    <>
      {content}
      {name && <Breadcrumb locale={locale} name={name} href={path(key, locale)} />}
      {node && seo && !seo.noIndex && (
        <JsonLd
          data={webPageJsonLd({
            url,
            name: seo.title,
            description: seo.description,
            locale,
            type: node.type,
            // The home page and the service page each render their Service.
            mainEntity: node.service ? `${url}#service` : undefined,
            breadcrumb: Boolean(name),
          })}
        />
      )}
    </>
  );
}

async function routeContent(key: RouteKey, locale: Locale, searchParams: Promise<SearchParams>) {
  const query = await searchParams;

  switch (key) {
    case 'home':
      return <HomePage locale={locale} />;
    case 'packages':
      return <PackagesPage locale={locale} />;
    case 'cocktails':
      return <CocktailsPage locale={locale} />;
    case 'about':
      return <AboutPage locale={locale} />;
    case 'partners':
      return <PartnersPage locale={locale} />;
    case 'faq':
      return <FaqPage locale={locale} />;
    case 'journal':
      return <JournalIndexPage locale={locale} />;
    case 'request':
      return (
        <RequestPage
          locale={locale}
          initialEventType={first(query.evento) ?? first(query.event)}
          initialPackage={first(query.pacchetto) ?? first(query.package)}
          initialDate={first(query.data) ?? first(query.date)}
          initialArea={first(query.zona) ?? first(query.area)}
          initialGuests={first(query.ospiti) ?? first(query.guests)}
          isPartner={first(query.partner) === '1'}
        />
      );
    case 'thanks':
      return <ThanksPage locale={locale} reference={first(query.ref)} />;
    case 'privacy':
      return <LegalPage locale={locale} kind="privacy" />;
    case 'cookies':
      return <LegalPage locale={locale} kind="cookies" />;
    default:
      notFound();
  }
}
