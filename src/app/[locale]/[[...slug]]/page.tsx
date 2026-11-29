import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AboutPage } from '@/components/pages/AboutPage';
import { CocktailsPage } from '@/components/pages/CocktailsPage';
import { FaqPage } from '@/components/pages/FaqPage';
import { GalleryPage } from '@/components/pages/GalleryPage';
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
import { getPublishedPageBySlug } from '@/lib/cms';
import { d } from '@/lib/dictionary';
import { isLocale, t, type Locale } from '@/lib/i18n';
import { getLandingBySlug, getPostBySlug } from '@/lib/queries';
import { path, routeKeyForSlug, routeSlugs, type RouteKey } from '@/lib/routes';
import { breadcrumbJsonLd, buildMetadata } from '@/lib/seo';
import { getSettings } from '@/lib/settings';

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
 * First `limit` characters of a body of prose, cut at a word and finished with
 * an ellipsis. A plain slice() ended the "Chi siamo" meta description mid-word,
 * which is what a search result then showed.
 */
function summarise(text: string, limit: number): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat.length <= limit) return flat;
  const cut = flat.slice(0, limit);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > limit * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,;:.\s]+$/, '')}…`;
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
    gallery: copy.nav.gallery,
    about: copy.nav.about,
    partners: copy.nav.partners,
    faq: copy.nav.faq,
    request: copy.cta.quote,
    journal: copy.nav.journal,
  };
  return names[key] ?? null;
}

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
  const copy = d(locale);
  const pathsByLocale = { it: path(key, 'it'), en: path(key, 'en') };

  const titles: Record<RouteKey, { title: string; description: string; noIndex?: boolean }> = {
    home: {
      title: t(settings.seo.defaultTitle, locale),
      description: t(settings.seo.defaultDescription, locale),
    },
    // The service page keeps its /pacchetti address but no longer lists
    // prices, so the title stops promising them. "Roma" is left to the
    // template, which already ends in it.
    packages: {
      title: locale === 'en' ? 'How my private bartender service works' : 'Come funziona il servizio di barman a domicilio',
      description: t(settings.service.pageIntro, locale),
    },
    // Kept under ~60 characters with the template: longer titles are cut off
    // in the results page, and the cut used to fall in the middle of a word.
    cocktails: {
      title: locale === 'en' ? 'Cocktail list: classics and alcohol-free' : 'La carta: cocktail classici e analcolici',
      description: t(settings.home.cocktailsIntro, locale),
    },
    gallery: {
      title: t(settings.home.galleryTitle, locale),
      description: t(settings.home.galleryIntro, locale),
    },
    about: {
      // "Sono Samuele." alone said nothing to someone reading a results page.
      title: `${t(settings.about.title, locale).replace(/[.!]\s*$/, '')}, ${locale === 'en' ? 'private party bartender' : 'bartender per feste private'}`,
      description: summarise(t(settings.about.body, locale), 155),
    },
    partners: {
      title: t(settings.partners.title, locale),
      description: t(settings.partners.intro, locale),
    },
    faq: {
      title: t(settings.home.faqTitle, locale),
      description: t(settings.home.faqIntro, locale),
    },
    request: {
      title: t(settings.requestForm.title, locale),
      description: t(settings.requestForm.intro, locale),
    },
    thanks: {
      title: t(settings.requestForm.successTitle, locale),
      description: t(settings.requestForm.successBody, locale),
      noIndex: true,
    },
    journal: {
      title: 'Journal',
      description:
        locale === 'en'
          ? 'Practical notes on organising the bar for a party: costs, quantities and what actually goes wrong.'
          : 'Note pratiche su come si organizza il bar di una festa: costi, quantità e quello che va storto davvero.',
    },
    privacy: {
      title: locale === 'en' ? 'Privacy policy' : 'Informativa privacy',
      description: copy.footer.privacy,
      noIndex: true,
    },
    cookies: {
      title: 'Cookie policy',
      description: copy.footer.cookies,
      noIndex: true,
    },
  };

  const meta = titles[key];
  // The home title already contains the brand; the template would make it
  // "Cordiale — … | Cordiale Roma", about 85 characters. `absolute` opts out.
  if (key === 'home') {
    const built = buildMetadata({
      title: meta.title,
      description: meta.description,
      locale,
      pathsByLocale,
      settings,
    });
    return { ...built, title: { absolute: meta.title } };
  }

  return buildMetadata({
    title: meta.title,
    description: meta.description,
    locale,
    pathsByLocale,
    settings,
    noIndex: meta.noIndex,
  });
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

  const name = crumbName(resolved.key, locale);
  const content = await routeContent(resolved.key, locale, searchParams);
  return (
    <>
      {content}
      {name && <Breadcrumb locale={locale} name={name} href={path(resolved.key, locale)} />}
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
    case 'gallery':
      return <GalleryPage locale={locale} />;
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
