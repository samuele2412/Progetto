import type { CSSProperties } from 'react';
import Link from 'next/link';
import { FaqList } from '@/components/blocks/FaqList';
import { FinalCta } from '@/components/blocks/FinalCta';
import { PackageCard } from '@/components/blocks/PackageCard';
import { PageHero } from '@/components/blocks/PageHero';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { StepList } from '@/components/blocks/StepList';
import { JsonLd } from '@/components/JsonLd';
import { CheckIcon } from '@/components/icons';
import { d } from '@/lib/dictionary';
import { t, tList, type Locale } from '@/lib/i18n';
import { getAddons, getFaqs, getNavigationLandings, getPackages, getPostBySlug } from '@/lib/queries';
import { journalPath, landingNavLabel, landingPath, path } from '@/lib/routes';
import { absoluteUrl, serviceJsonLd, serviceName } from '@/lib/seo';
import { getSettings } from '@/lib/settings';
import { typeset } from '@/lib/utils';

/**
 * The service page. It still lives at /pacchetti so no link or search result
 * breaks, but it no longer sells four priced formats: until Samuele sets his
 * prices every quote is made to measure, and the page says what he brings,
 * what the host provides and how a date gets fixed.
 *
 * Formats, extras and pricing questions come back on their own as soon as
 * they are switched on in the panel — the sections below render only when
 * there is something to show.
 */
/** The article on what a quote contains, linked under «Quanto costa». */
const PRICE_ARTICLE_SLUG = 'quanto-costa-cocktail-bar-a-domicilio-roma';

export async function PackagesPage({ locale }: { locale: Locale }) {
  const [settings, packages, addons, faqs, landings, priceArticle] = await Promise.all([
    getSettings(),
    getPackages(),
    getAddons(),
    getFaqs('pricing'),
    getNavigationLandings(),
    getPostBySlug(PRICE_ARTICLE_SLUG),
  ]);
  const copy = d(locale);
  const service = settings.service;
  const bring = tList(service.bringItems, locale);
  const notIncluded = tList(service.notIncludedItems, locale);
  const areaBody = t(service.areaBody, locale);
  // The party pages, so the page that explains the service leads to each of them.
  const occasions = landings.map((landing) => ({
    label: landingNavLabel(t(landing.heroTitle, locale), locale),
    href: landingPath(locale === 'en' ? landing.slugEn : landing.slugIt, locale),
  }));
  // `??` only catches undefined: an English list saved as empty from the panel
  // would render an empty block instead of falling back to Italian.
  const steps = service.steps[locale]?.length ? service.steps[locale] : service.steps.it;

  return (
    <>
      <PageHero
        eyebrow={t(settings.brand.descriptor, locale)}
        title={t(service.pageTitle, locale)}
        intro={t(service.pageIntro, locale)}
        imagePath={settings.homePhotos.service1}
        imageAlt={t(settings.homePhotos.service1Alt, locale)}
      >
        <div className="mt-cta flex flex-wrap items-center gap-x-7 gap-y-4" data-cta-zone>
          <Link href={path('request', locale)} className="btn btn-primary" data-track="quote" data-track-location="service">
            {copy.cta.quoteLong}
            <span aria-hidden className="arrow">
              →
            </span>
          </Link>
        </div>
      </PageHero>

      {/* Three questions, three columns: what he brings, what the host
          provides, how the drinks are chosen. Numbered like the rest of the
          site, each under its own rule. */}
      <section className="section">
        <div className="container-page grid gap-y-block md:grid-cols-3 md:gap-x-8 lg:gap-x-gutter">
          <div className="border-t border-[var(--hairline-strong)] pt-6" data-reveal>
            <p aria-hidden className="bar-no">N° 01</p>
            <h2 className="display-3 mt-3">{t(service.bringTitle, locale)}</h2>
            <ul className="mt-title space-y-3 text-[0.98rem] leading-relaxed text-ink-2">
              {bring.map((item) => (
                <li key={item} className="flex gap-3">
                  <CheckIcon className="mt-1.5 h-3.5 w-3.5 text-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-[var(--hairline-strong)] pt-6" data-reveal style={{ '--reveal-delay': '0.08s' } as CSSProperties}>
            <p aria-hidden className="bar-no">N° 02</p>
            <h2 className="display-3 mt-3">{t(service.needTitle, locale)}</h2>
            <p className="mt-title text-[0.98rem] leading-relaxed text-ink-2">{t(service.needBody, locale)}</p>
          </div>
          <div className="border-t border-[var(--hairline-strong)] pt-6" data-reveal style={{ '--reveal-delay': '0.16s' } as CSSProperties}>
            <p aria-hidden className="bar-no">N° 03</p>
            <h2 className="display-3 mt-3">{t(service.drinksTitle, locale)}</h2>
            <p className="mt-title text-[0.98rem] leading-relaxed text-ink-2">{t(service.drinksBody, locale)}</p>
            <Link
              href={path('cocktails', locale)}
              className="link-more mt-cta"
            >
              <span className="label">{copy.cta.seeCocktails}</span> <span aria-hidden className="arrow">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* What is not part of the service today, said before the price: the
          list style is the home's facts list (section IV). */}
      {notIncluded.length > 0 && (
        <section className="section border-t border-[var(--hairline)]">
          <div className="container-page grid gap-y-title lg:grid-cols-[1fr_1.4fr] lg:gap-x-gutter">
            <h2 className="display-2">{t(service.notIncludedTitle, locale)}</h2>
            <ul className="border-t border-[var(--hairline-strong)] lg:mt-2">
              {notIncluded.map((item) => (
                <li
                  key={item}
                  className="flex items-baseline gap-4 border-b border-[var(--hairline)] py-3.5 text-[0.9375rem] text-ink-2"
                >
                  <span aria-hidden className="h-px w-4 shrink-0 translate-y-[-0.3em] bg-brass" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* The price, said plainly on a band of paper in either theme: the
          question everyone has, answered where the eye stops. */}
      <section className="tone-day section bg-paper-2">
        <div className="container-page grid gap-y-title lg:grid-cols-[1fr_1.4fr] lg:gap-x-gutter">
          <h2 className="display-2">{t(service.priceTitle, locale)}</h2>
          <div className="lg:pt-2">
            <p className="font-[family-name:var(--font-display)] text-[clamp(1.5rem,1.25rem+1vw,2.1rem)] leading-[1.25] text-ink">
              {typeset(t(service.priceBody, locale))}
            </p>
            {priceArticle && (
              <Link
                href={journalPath(locale === 'en' ? priceArticle.slugEn : priceArticle.slugIt, locale)}
                className="link-more mt-cta"
              >
                <span className="label">{copy.cta.priceArticle}</span> <span aria-hidden className="arrow">→</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Where he works, and the parties the service is for. */}
      {(areaBody || occasions.length > 0) && (
        <section className="section border-t border-[var(--hairline)]">
          <div className="container-page grid gap-y-title lg:grid-cols-[1fr_1.4fr] lg:gap-x-gutter">
            <h2 className="display-2">{t(service.areaTitle, locale)}</h2>
            <div className="lg:pt-2">
              {areaBody && <p className="lede">{areaBody}</p>}
              {occasions.length > 0 && (
                <p className="mt-cta flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-[var(--hairline)] pt-6 text-sm text-ink-3">
                  <span>{copy.nav.occasions}</span>
                  {occasions.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="tap-target link-line text-ink-2 transition-colors hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  ))}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {packages.length > 0 && (
        <section className="section">
          <div className="container-page">
            <SectionHeader title={copy.packages.title} />
            <div className="section-body grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {packages.map((pkg) => (
                <div key={pkg.id}>
                  <PackageCard pkg={pkg} locale={locale} copy={copy} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {addons.length > 0 && (
        <section className="section border-t border-[var(--hairline)] bg-paper-2">
          <div className="container-page">
            <SectionHeader title={copy.packages.addons} intro={copy.packages.addonsIntro} />
            <ul className="section-body grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
              {addons.map((addon) => (
                <li key={addon.id} className="flex flex-col border-t border-[var(--hairline-strong)] py-5">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-[family-name:var(--font-display)] text-2xl leading-tight text-ink">
                      {t(addon.name, locale)}
                    </h3>
                    <span className="shrink-0 whitespace-nowrap text-sm font-medium text-accent">
                      {t(addon.price, locale)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink-2">{t(addon.description, locale)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {steps.length > 0 && (
        <section className="section border-t border-[var(--hairline)]">
          <div className="container-page">
            <h2 className="display-2 max-w-xl">{t(service.stepsTitle, locale)}</h2>
            <div className="section-body">
              <StepList steps={steps} />
            </div>
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="section border-t border-[var(--hairline)]">
          {/* The same arrangement as the questions on the home page and the
              party pages: the heading on the left, the answers on the right. */}
          <div className="container-page grid gap-y-block lg:grid-cols-12 lg:gap-x-gutter">
            <h2 className="display-2 lg:col-span-5">{t(settings.home.faqTitle, locale)}</h2>
            <div className="lg:col-span-7">
              <FaqList faqs={faqs} locale={locale} />
            </div>
          </div>
        </section>
      )}

      <FinalCta locale={locale} brief />

      <JsonLd
        data={serviceJsonLd({
          name: serviceName[locale],
          description: t(service.pageIntro, locale),
          url: absoluteUrl(path('packages', locale)),
          locale,
          // Offers only for formats that really exist and carry a price: the
          // catalogue used to be built from estimates, and structured data is
          // a public claim.
          offers: packages.map((pkg) => ({
            name: t(pkg.name, locale),
            price: pkg.pricePerGuestFrom,
            description: t(pkg.description, locale),
          })),
        })}
      />
      {/* The pricing questions are shown here but marked up on the FAQ page
          only: the same question marked twice is a duplicate to Google. */}
    </>
  );
}
