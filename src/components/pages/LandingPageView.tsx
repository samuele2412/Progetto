import Link from 'next/link';
import { FaqList } from '@/components/blocks/FaqList';
import { FinalCta } from '@/components/blocks/FinalCta';
import { LinkRow } from '@/components/blocks/LinkRow';
import { PackageCard } from '@/components/blocks/PackageCard';
import { PageHero } from '@/components/blocks/PageHero';
import { JsonLd } from '@/components/JsonLd';
import { CheckIcon, WhatsAppIcon } from '@/components/icons';
import type { LandingPage } from '@/db/schema';
import { d } from '@/lib/dictionary';
import { t, tList, type Locale } from '@/lib/i18n';
import { markdownHeadings, renderMarkdown } from '@/lib/markdown';
import { getEventTypeBySlug, getFaqs, getLandingPages, getMediaAlt, getNavigationLandings, getPackages } from '@/lib/queries';
import { landingNavLabel, landingPath, path } from '@/lib/routes';
import { absoluteUrl, breadcrumbJsonLd, faqJsonLd, serviceJsonLd, webPageJsonLd } from '@/lib/seo';
import { getSettings } from '@/lib/settings';
import { typeset, whatsappLink } from '@/lib/utils';
import { mediaExists } from '@/components/Media';

/**
 * The parties closest to each one, for the «Altre occasioni» row under the
 * text: someone reading about a graduation is more likely to be planning an
 * 18th than a corporate dinner. A page not listed here (one created in the
 * panel) gets the first other pages in menu order.
 */
const RELATED: Record<string, string[]> = {
  'feste-private': ['laurea', 'diciottesimo', 'matrimonio'],
  matrimonio: ['feste-private', 'aziendale'],
  diciottesimo: ['feste-private', 'laurea'],
  laurea: ['feste-private', 'diciottesimo'],
  aziendale: ['matrimonio', 'feste-private'],
};

export async function LandingPageView({ locale, landing }: { locale: Locale; landing: LandingPage }) {
  const topic = landing.faqTopic || 'general';
  const [settings, packages, faqs, landings, navLandings, eventType] = await Promise.all([
    getSettings(),
    getPackages(),
    getFaqs(topic),
    getLandingPages(),
    getNavigationLandings(),
    getEventTypeBySlug(landing.eventTypeSlug),
  ]);
  // The page's own photograph once there is one; until then the picture of
  // its kind of party from the event types (the same mood photographs the
  // form shows), described with the words written for that picture.
  const heroImage = mediaExists(landing.heroImagePath)
    ? landing.heroImagePath
    : mediaExists(eventType?.imagePath)
      ? eventType!.imagePath
      : '';
  const heroAlt = await getMediaAlt(heroImage, locale);
  const body = t(landing.body, locale);
  const headings = markdownHeadings(body);
  const copy = d(locale);
  const whatsappHref = whatsappLink(settings.contact.whatsapp, t(settings.contact.whatsappMessage, locale));
  const recommended = packages.find((pkg) => pkg.slug === landing.recommendedPackage);
  // Only a format that is actually on offer travels to the form: a landing can
  // still name one that has since been switched off in the panel.
  const packageSlug = recommended?.slug;
  const highlights = tList(landing.highlights, locale);
  const slug = locale === 'en' ? landing.slugEn : landing.slugIt;
  // A page with questions of its own (its FAQ topic) shows them all and marks
  // them up: they belong to this party, and this is the one place on the site
  // they are marked. A page still on the general questions shows four of them
  // as plain text — their markup lives on the FAQ page, and the same question
  // marked on seven pages was a duplicate seven times over. Two pages sharing a
  // topic: the first one (by position) owns the markup.
  const ownsTopic = topic !== 'general' && landings.find((entry) => entry.faqTopic === topic)?.id === landing.id;
  const shownFaqs = ownsTopic ? faqs : faqs.slice(0, 4);
  const url = absoluteUrl(landingPath(slug, locale));
  // Two or three related parties, only among the pages linked from the site.
  const others = navLandings.filter((entry) => entry.id !== landing.id);
  const preferred = (RELATED[landing.key] ?? [])
    .map((key) => others.find((entry) => entry.key === key))
    .filter((entry): entry is LandingPage => Boolean(entry));
  const related = [...preferred, ...others.filter((entry) => !preferred.includes(entry))]
    .slice(0, preferred.length >= 2 ? preferred.length : 3)
    .map((entry) => ({
      label: landingNavLabel(t(entry.heroTitle, locale), locale),
      href: landingPath(locale === 'en' ? entry.slugEn : entry.slugIt, locale),
    }));

  return (
    <>
      <PageHero
        // The descriptor ("Bartender per feste private") right above "Bartender
        // per matrimoni a Roma" said the same word twice and named the wrong
        // party; the menu section the page belongs to reads as orientation.
        eyebrow={copy.nav.events}
        title={t(landing.heroTitle, locale)}
        intro={t(landing.heroSubtitle, locale)}
        imagePath={heroImage}
        imageAlt={heroAlt}
      >
        <div className="mt-cta flex flex-wrap items-center gap-x-7 gap-y-4" data-cta-zone>
          <Link
            href={path('request', locale, {
              evento: landing.eventTypeSlug || undefined,
              pacchetto: packageSlug,
            })}
            className="btn btn-primary"
            data-track="quote"
            data-track-location="landing"
          >
            {copy.cta.quoteLong}
          </Link>
          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="link-more"
              data-track="whatsapp"
              data-track-location="landing"
            >
              <WhatsAppIcon />
              <span className="label">{copy.cta.whatsappLong}</span>
            </a>
          )}
        </div>
      </PageHero>

      {/* On a phone the facts come straight after the opening, as a short
          list; from a laptop up they move into the column beside the text. */}
      {highlights.length > 0 && (
        <section className="border-b border-[var(--hairline)] lg:hidden">
          <ul className="container-page grid gap-x-8 gap-y-3.5 py-8 sm:grid-cols-2">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckIcon className="mt-1 h-3.5 w-3.5 text-accent" />
                <span className="text-[0.95rem] leading-relaxed text-ink-2">{typeset(item)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="section">
        <div className="container-page grid gap-y-block lg:grid-cols-12 lg:gap-x-gutter">
          <div className="lg:col-span-7">
            <article className="prose-cordiale">{renderMarkdown(body, undefined, { headingIds: true })}</article>

            {/* The same row as the service page's occasions. */}
            <LinkRow label={copy.nav.otherOccasions} links={related} className="mt-block max-w-measure" />
          </div>

          {/* Beside the text, travelling with it: where each part is, the
              facts in short, and the button. Desktop only — on a phone the
              same facts are above and the button is in the bar at the foot
              of the screen. */}
          <aside className="hidden lg:col-span-5 lg:col-start-8 lg:block xl:col-span-4 xl:col-start-9">
            <div className="sticky top-28 space-y-10">
              {headings.length > 1 && (
                <nav aria-label={copy.misc.onThisPage} className="toc">
                  <p className="eyebrow">{copy.misc.onThisPage}</p>
                  <ol className="mt-4 border-t border-[var(--hairline-strong)]">
                    {headings.map((heading, index) => (
                      <li key={heading.id}>
                        <a href={`#${heading.id}`}>
                          <span aria-hidden className="bar-no">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span>{heading.text}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              {highlights.length > 0 && (
                <div className="panel">
                  <p className="eyebrow">{copy.misc.inShort}</p>
                  <ul className="mt-4 space-y-3">
                    {highlights.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <CheckIcon className="mt-1 h-3.5 w-3.5 text-accent" />
                        <span className="text-[0.9375rem] leading-relaxed text-ink-2">{typeset(item)}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={path('request', locale, {
                      evento: landing.eventTypeSlug || undefined,
                      pacchetto: packageSlug,
                    })}
                    className="btn btn-primary mt-6 w-full"
                    data-track="quote"
                    data-track-location="landing-aside"
                  >
                    {copy.cta.quote}
                    <span aria-hidden className="arrow">
                      →
                    </span>
                  </Link>
                </div>
              )}

              {recommended && (
                <div>
                  <p className="eyebrow mb-4">
                    {locale === 'en' ? 'Recommended format' : 'Formula consigliata'}
                  </p>
                  <PackageCard pkg={recommended} locale={locale} copy={copy} compact />
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* The questions on a band of paper (.tone-day), as on the home page:
          wherever the doubts are answered, the page turns light. */}
      {shownFaqs.length > 0 && (
        <section className="tone-day section bg-paper-2">
          <div className="container-page grid gap-y-block lg:grid-cols-12 lg:gap-x-gutter">
            <div className="lg:col-span-5">
              <h2 className="display-2">{t(settings.home.faqTitle, locale)}</h2>
              <Link href={path('faq', locale)} className="link-more mt-cta">
                <span className="label">{copy.cta.allQuestions}</span> <span aria-hidden className="arrow">→</span>
              </Link>
            </div>
            <div className="lg:col-span-7">
              <FaqList faqs={shownFaqs} locale={locale} />
            </div>
          </div>
        </section>
      )}

      <FinalCta
        locale={locale}
        packageSlug={packageSlug}
        eventTypeSlug={landing.eventTypeSlug || undefined}
        brief
      />

      <JsonLd
        data={serviceJsonLd({
          name: t(landing.heroTitle, locale),
          description: t(landing.seoDescription, locale),
          url,
          locale,
          offers: recommended
            ? [
                {
                  name: t(recommended.name, locale),
                  price: recommended.pricePerGuestFrom,
                  description: t(recommended.description, locale),
                },
              ]
            : [],
        })}
      />
      {ownsTopic && (
        <JsonLd
          data={faqJsonLd(
            shownFaqs.map((faq) => ({ question: t(faq.question, locale), answer: t(faq.answer, locale) })),
            url,
          )}
        />
      )}
      <JsonLd
        data={breadcrumbJsonLd([
          { name: settings.brand.name, path: path('home', locale) },
          { name: t(landing.heroTitle, locale), path: landingPath(slug, locale) },
        ])}
      />
      {/* The page, about the party's service declared above. */}
      <JsonLd
        data={webPageJsonLd({
          url,
          name: t(landing.seoTitle, locale) || t(landing.heroTitle, locale),
          description: t(landing.seoDescription, locale),
          locale,
          mainEntity: `${url}#service`,
          breadcrumb: true,
        })}
      />
    </>
  );
}
