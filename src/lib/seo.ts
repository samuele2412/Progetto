import type { Metadata } from 'next';
import { env } from './env';
import { defaultLocale, locales, ogLocale, type Locale } from './i18n';
import { imageDimensions, mediaExists } from './media-files';
import { path } from './routes';
import { isPlaceholder } from './utils';
import type { SiteSettings } from '@/content/settings';

/** Absolute URL for a root-relative path. */
export function absoluteUrl(target: string): string {
  return `${env.SITE_URL}${target.startsWith('/') ? target : `/${target}`}`;
}

/**
 * hreflang values: the language alone.
 *
 * `<html lang>` keeps the regional tags (it-IT, en-GB), which describe the
 * text. hreflang is a targeting signal, and `en-GB` there told Google the
 * English pages were for the United Kingdom only — while the people reading
 * them are tourists, expats and couples marrying in Rome from anywhere.
 */
export const hreflang: Record<Locale, string> = { it: 'it', en: 'en' };

/**
 * The language alternates of a page that exists in both languages: one entry
 * per language plus `x-default` on the Italian version.
 *
 * The one place they are built. The page `<head>` and the sitemap both call
 * this, so the two can no longer disagree — they did, with `it-IT`/`en-GB` and
 * `x-default` in the HTML and `it`/`en` without it in the sitemap.
 */
export function languageAlternates(pathsByLocale: Record<Locale, string>): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of locales) languages[hreflang[locale]] = absoluteUrl(pathsByLocale[locale]);
  languages['x-default'] = absoluteUrl(pathsByLocale[defaultLocale]);
  return languages;
}

/** The shipped social card (scripts/make-brand-images.mjs), and its English twin. */
const DEFAULT_SOCIAL_CARD = '/images/og/og-default.jpg';
const ENGLISH_SOCIAL_CARD = '/images/og/og-default-en.jpg';

/**
 * The social card of a page that has no image of its own: the one set in the
 * panel (Testi e contatti → SEO) — or, on an English page while that is still
 * the shipped card, its English version. The card carries words («Il cocktail
 * bar, a casa tua.»), and an English link shared on WhatsApp opened on Italian
 * ones (docs/20, I1). A card chosen in the panel is used as it is, in both
 * languages.
 */
export function socialCard(settings: SiteSettings, locale: Locale): string {
  const configured = settings.seo.ogImagePath;
  if (locale === 'en' && configured === DEFAULT_SOCIAL_CARD && mediaExists(ENGLISH_SOCIAL_CARD)) {
    return ENGLISH_SOCIAL_CARD;
  }
  return configured;
}

/** Media type of an image URL, by extension. Undefined when it is not obvious. */
function mimeForImage(url: string): string | undefined {
  const extension = url.split('?')[0].split('.').pop()?.toLowerCase();
  const types: Record<string, string> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    avif: 'image/avif',
    gif: 'image/gif',
  };
  return extension ? types[extension] : undefined;
}

export function buildMetadata(options: {
  title: string;
  description: string;
  locale: Locale;
  pathsByLocale: Record<Locale, string>;
  settings: SiteSettings;
  imagePath?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  noIndex?: boolean;
  /**
   * What social cards say, when it should differ from the page title. A good
   * <title> is written for a search result and a good OG title for a shared
   * link; the page builder lets the owner separate them, and everything that
   * does not pass them keeps the previous behaviour of reusing the title.
   */
  ogTitle?: string;
  ogDescription?: string;
  /** Overrides the generated canonical. Empty means "use this page's URL". */
  canonicalUrl?: string;
  /** Articles: the last real change, when it differs from the publication. */
  modifiedTime?: string;
}): Metadata {
  // A page's own image only when the file exists: landing heroes and journal
  // covers are stored before the photographs are, and a card pointing at a
  // 404 shows no picture at all where it is shared.
  const own = options.imagePath && mediaExists(options.imagePath) ? options.imagePath : '';
  const imagePath = own || socialCard(options.settings, options.locale);
  const image = absoluteUrl(imagePath);
  // Declared only when read from the file itself: see imageDimensions.
  const size = imageDimensions(imagePath);
  const ownUrl = absoluteUrl(options.pathsByLocale[options.locale]);
  const social = {
    title: options.ogTitle?.trim() || options.title,
    description: options.ogDescription?.trim() || options.description,
  };
  const customCanonical = options.canonicalUrl?.trim();
  // A page that points its canonical elsewhere, or keeps itself out of the
  // index, is not a language version of anything: declaring hreflang there
  // contradicts the canonical (or the noindex) in the same <head>.
  const declaresLanguages = !customCanonical && !options.noIndex;
  const otherLocales = locales.filter((locale) => locale !== options.locale);

  return {
    title: options.title,
    description: options.description,
    alternates: {
      canonical: customCanonical || ownUrl,
      ...(declaresLanguages ? { languages: languageAlternates(options.pathsByLocale) } : {}),
    },
    robots: options.noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: options.type ?? 'website',
      siteName: options.settings.seo.siteName,
      title: social.title,
      description: social.description,
      url: customCanonical || ownUrl,
      locale: ogLocale[options.locale],
      ...(declaresLanguages ? { alternateLocale: otherLocales.map((locale) => ogLocale[locale]) } : {}),
      // The type is declared because several scrapers decide whether to fetch
      // the image at all from this line. It is derived from the file rather
      // than assumed: the default card is a JPEG, but a page can point at a
      // photograph uploaded from the panel, which is usually WebP.
      images: [{ url: image, ...(size ?? {}), type: mimeForImage(image), alt: social.title }],
      ...(options.publishedTime ? { publishedTime: options.publishedTime } : {}),
      ...(options.modifiedTime ? { modifiedTime: options.modifiedTime } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: social.title,
      description: social.description,
      images: [image],
    },
  };
}


/* -------------------------------------------------------------------------- */
/* JSON-LD                                                                    */
/* -------------------------------------------------------------------------- */

type Json = Record<string, unknown>;

/**
 * Stable identifiers for the entities every page talks about. Each page's
 * blocks refer to them by `@id`, and the layout declares all three on every
 * page (siteGraphJsonLd), so a reference always resolves within the page.
 */
export const ids = {
  website: () => `${env.SITE_URL}/#website`,
  business: () => `${env.SITE_URL}/#business`,
  person: () => `${env.SITE_URL}/#samuele`,
};

/** Rome and its metropolitan city, with their Wikidata entries (Q220, Q18288160). */
function areaServed(): Json[] {
  return [
    { '@type': 'City', name: 'Roma', sameAs: 'https://www.wikidata.org/wiki/Q220' },
    {
      '@type': 'AdministrativeArea',
      name: 'Città metropolitana di Roma Capitale',
      sameAs: 'https://www.wikidata.org/wiki/Q18288160',
    },
  ];
}

/** "a, b, c" → ["a", "b", "c"], without empty items. */
function list(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * The three entities every page shares, as one graph: the website, the
 * business and the person behind it.
 *
 * - `LocalBusiness` alone: `BarOrPub` described a venue people walk into, and
 *   this is a service that travels to the client. No street address on
 *   purpose (publishing a home address would be wrong for Google and needless
 *   exposure for the owner), which also means no LocalBusiness rich result —
 *   the markup is here to say who this is and where he works, not for a card.
 * - Telephone, email and profiles only once they are real: the shipped
 *   placeholders are filtered out, so nothing invented reaches Google.
 * - `image` only for a photograph uploaded as real in the media library; the
 *   temporary stock pictures never stand for his work.
 * - No `priceRange`, no `openingHours`, no `aggregateRating`: none exists yet,
 *   and reviews written by the business itself are not allowed for this type.
 */
export function siteGraphJsonLd(
  settings: SiteSettings,
  locale: Locale,
  options: { businessImage?: string; personImage?: string } = {},
): Json {
  const phone = isPlaceholder(settings.contact.phone) ? '' : settings.contact.phone;
  const email = isPlaceholder(settings.contact.email) ? '' : settings.contact.email;
  const sameAs = [settings.social.instagram, settings.social.tiktok, settings.social.facebook].filter(
    (url) => !isPlaceholder(url) && /^https?:\/\//i.test(url),
  );
  const home = absoluteUrl(`/${defaultLocale}`);
  const topics = list(settings.seo.focusKeywords[locale] || settings.seo.focusKeywords.it);

  const website: Json = {
    '@type': 'WebSite',
    '@id': ids.website(),
    name: settings.seo.siteName,
    url: home,
    inLanguage: locales.map((code) => hreflang[code]),
    publisher: { '@id': ids.business() },
  };

  const business: Json = {
    '@type': 'LocalBusiness',
    '@id': ids.business(),
    name: settings.brand.name,
    url: home,
    description: settings.seo.defaultDescription[locale] || settings.seo.defaultDescription.it,
    logo: { '@type': 'ImageObject', url: absoluteUrl('/apple-icon.png'), width: 180, height: 180 },
    ...(options.businessImage ? { image: absoluteUrl(options.businessImage) } : {}),
    ...(phone ? { telephone: phone } : {}),
    ...(email ? { email } : {}),
    ...(phone
      ? {
          contactPoint: {
            '@type': 'ContactPoint',
            telephone: phone,
            contactType: 'customer service',
            availableLanguage: ['Italian', 'English'],
          },
        }
      : {}),
    areaServed: areaServed(),
    currenciesAccepted: 'EUR',
    founder: { '@id': ids.person() },
    ...(topics.length ? { knowsAbout: topics } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };

  const person: Json = {
    '@type': 'Person',
    '@id': ids.person(),
    name: settings.about.personName.trim() || 'Samuele',
    jobTitle: 'Bartender',
    worksFor: { '@id': ids.business() },
    url: absoluteUrl(path('about', defaultLocale)),
    ...(options.personImage ? { image: absoluteUrl(options.personImage) } : {}),
  };

  return { '@context': 'https://schema.org', '@graph': [website, business, person] };
}

/**
 * The service itself, by its name: what the home page and the service page
 * describe. Not the <title> of either page, which is written for a results
 * page and changes with the wording of the day.
 */
export const serviceName: Record<Locale, string> = {
  it: 'Bartender a domicilio a Roma e provincia',
  en: 'Private bartender in Rome and its province',
};

/** What the service is called, in the language of the page. */
const serviceTypeLabel: Record<Locale, string> = {
  it: 'Servizio di bartender a domicilio',
  en: 'Private bartending service',
};

export function serviceJsonLd(options: {
  /** The service's own name — the page heading, not the <title>. */
  name: string;
  description: string;
  url: string;
  locale: Locale;
  offers?: { name: string; price: number; description: string }[];
  /**
   * The home page: the service for each party, by the page that describes it
   * (that page declares the same `@id` with the rest of its details). Used
   * only when there are no priced formats to list.
   */
  occasions?: { name: string; url: string }[];
}): Json {
  // Only formats with a real price: an offer without one says nothing, and a
  // made-up figure in structured data is a public claim like any other.
  const priced = (options.offers ?? []).filter((offer) => offer.price > 0);
  const occasions = priced.length ? [] : (options.occasions ?? []);
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${options.url}#service`,
    name: options.name,
    description: options.description,
    url: options.url,
    serviceType: serviceTypeLabel[options.locale],
    provider: { '@id': ids.business() },
    areaServed: areaServed(),
    ...(priced.length
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: options.name,
            itemListElement: priced.map((offer) => ({
              '@type': 'Offer',
              name: offer.name,
              description: offer.description,
              priceCurrency: 'EUR',
              priceSpecification: {
                '@type': 'UnitPriceSpecification',
                price: String(offer.price),
                priceCurrency: 'EUR',
                unitText: options.locale === 'en' ? 'per guest' : 'a ospite',
              },
            })),
          },
        }
      : {}),
    // The parties as the services this one is made of: no price, no claim the
    // page does not make — the name and the page, each the `Service` of its
    // own party page (LandingPageView), so the business, the home and the five
    // parties read as one offer.
    ...(occasions.length
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: options.name,
            itemListElement: occasions.map((occasion) => ({
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                '@id': `${occasion.url}#service`,
                name: occasion.name,
                url: occasion.url,
                provider: { '@id': ids.business() },
              },
            })),
          },
        }
      : {}),
  };
}

/**
 * The page itself, as a node of the site graph: what kind of page it is, the
 * site it belongs to, what it is about (the business), its main subject when
 * there is one (the `Service` the page describes) and its breadcrumb. The
 * entities were each declared, but nothing said which page they were on or
 * how the page related to them (docs/20, I5).
 *
 * Every reference must resolve in the same page: `mainEntity` and
 * `breadcrumb` are passed only by pages that render that node (seo:check
 * verifies it). The «Chi sono» page has its own (AboutPage), the FAQ page is
 * a FAQPage, the articles a BlogPosting: none of them takes this one.
 */
export function webPageJsonLd(options: {
  url: string;
  name: string;
  description: string;
  locale: Locale;
  /** ContactPage for the quote form, CollectionPage for the journal index. */
  type?: 'WebPage' | 'ContactPage' | 'CollectionPage';
  /** The `@id` of the page's main subject, declared in the same page. */
  mainEntity?: string;
  /** Whether the page declares its BreadcrumbList (`${url}#breadcrumb`). */
  breadcrumb?: boolean;
}): Json {
  return {
    '@context': 'https://schema.org',
    '@type': options.type ?? 'WebPage',
    '@id': `${options.url}#webpage`,
    url: options.url,
    name: options.name,
    description: options.description,
    inLanguage: hreflang[options.locale],
    isPartOf: { '@id': ids.website() },
    about: { '@id': ids.business() },
    ...(options.mainEntity ? { mainEntity: { '@id': options.mainEntity } } : {}),
    ...(options.breadcrumb ? { breadcrumb: { '@id': `${options.url}#breadcrumb` } } : {}),
  };
}

/**
 * One FAQPage per set of questions. The same question must be marked up in one
 * place only on the whole site: the general and pricing questions on the FAQ
 * page, each party's own questions on that party's page (see FaqPage and
 * LandingPageView). Expect no rich result from it — Google shows FAQ results
 * only for government and health sites now — it is here to state the answers.
 */
export function faqJsonLd(items: { question: string; answer: string }[], url: string): Json | null {
  if (!items.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    url,
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

export function breadcrumbJsonLd(trail: { name: string; path: string }[]): Json {
  const last = trail[trail.length - 1];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${absoluteUrl(last.path)}#breadcrumb`,
    itemListElement: trail.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function articleJsonLd(options: {
  headline: string;
  description: string;
  url: string;
  imagePath: string;
  publishedTime: string;
  modifiedTime: string;
  locale: Locale;
  authorName: string;
}): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${options.url}#article`,
    headline: options.headline.slice(0, 110),
    description: options.description,
    image: absoluteUrl(options.imagePath),
    datePublished: options.publishedTime,
    dateModified: options.modifiedTime,
    inLanguage: hreflang[options.locale],
    author: {
      '@type': 'Person',
      '@id': ids.person(),
      name: options.authorName,
      url: absoluteUrl(path('about', defaultLocale)),
    },
    publisher: { '@id': ids.business() },
    isPartOf: { '@id': ids.website() },
    mainEntityOfPage: options.url,
  };
}

/** «Chi sono»: the page is about the person in the site graph. */
export function aboutPageJsonLd(options: { url: string; name: string; description: string; locale: Locale }): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': `${options.url}#webpage`,
    url: options.url,
    name: options.name,
    description: options.description,
    inLanguage: hreflang[options.locale],
    isPartOf: { '@id': ids.website() },
    mainEntity: { '@id': ids.person() },
  };
}
