import Link from 'next/link';
import { FaqList } from '@/components/blocks/FaqList';
import { FinalCta } from '@/components/blocks/FinalCta';
import { PackageCard } from '@/components/blocks/PackageCard';
import { PageHero } from '@/components/blocks/PageHero';
import { JsonLd } from '@/components/JsonLd';
import { CheckIcon, WhatsAppIcon } from '@/components/icons';
import type { LandingPage } from '@/db/schema';
import { d } from '@/lib/dictionary';
import { t, tList, type Locale } from '@/lib/i18n';
import { renderMarkdown } from '@/lib/markdown';
import { getFaqs, getLandingPages, getNavigationLandings, getPackages } from '@/lib/queries';
import { landingNavLabel, landingPath, path } from '@/lib/routes';
import { absoluteUrl, breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from '@/lib/seo';
import { getSettings } from '@/lib/settings';
import { typeset, whatsappLink } from '@/lib/utils';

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
  const [settings, packages, faqs, landings, navLandings] = await Promise.all([
    getSettings(),
    getPackages(),
    getFaqs(topic),
    getLandingPages(),
    getNavigationLandings(),
  ]);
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
        imagePath={landing.heroImagePath}
      >
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4" data-cta-zone>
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

      {highlights.length > 0 && (
        <section className="border-b border-[var(--hairline)]">
          <div className="container-page py-8 md:py-10">
            <ul className="grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckIcon className="mt-1 h-3.5 w-3.5 text-accent" />
                  <span className="text-[0.95rem] leading-relaxed text-ink-2">{typeset(item)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="section">
        <div className={`container-page grid gap-14 lg:gap-20 ${recommended ? 'lg:grid-cols-[1.5fr_1fr]' : ''}`}>
          <div className="max-w-2xl">
            <article className="prose-cordiale">{renderMarkdown(t(landing.body, locale))}</article>

            {/* The same row as the home's other occasions. */}
            {related.length > 0 && (
              <p className="mt-14 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-[var(--hairline)] pt-6 text-sm text-ink-3">
                <span>{copy.nav.otherOccasions}</span>
                {related.map((link) => (
                  <Link key={link.href} href={link.href} className="tap-target link-line text-ink-2 transition-colors hover:text-ink">
                    {link.label}
                  </Link>
                ))}
              </p>
            )}
          </div>

          {recommended && (
            <aside className="h-fit lg:sticky lg:top-28">
              <p className="eyebrow mb-4">
                {locale === 'en' ? 'Recommended format' : 'Formula consigliata'}
              </p>
              <PackageCard pkg={recommended} locale={locale} copy={copy} compact />
            </aside>
          )}
        </div>
      </section>

      {shownFaqs.length > 0 && (
        <section className="section border-t border-[var(--hairline)]">
          <div className="container-page">
            <div className="max-w-4xl">
              <h2 className="display-2">{t(settings.home.faqTitle, locale)}</h2>
              <div className="mt-8">
                <FaqList faqs={shownFaqs} locale={locale} />
              </div>
              <Link href={path('faq', locale)} className="link-more mt-6">
                <span className="label">{copy.cta.allQuestions}</span> <span aria-hidden className="arrow">→</span>
              </Link>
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
    </>
  );
}
