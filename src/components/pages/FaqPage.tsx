import Link from 'next/link';
import { FaqList } from '@/components/blocks/FaqList';
import { FinalCta } from '@/components/blocks/FinalCta';
import { PageHero } from '@/components/blocks/PageHero';
import { JsonLd } from '@/components/JsonLd';
import type { Faq, LandingPage } from '@/db/schema';
import { d } from '@/lib/dictionary';
import { t, type Locale } from '@/lib/i18n';
import { getAllFaqs, getLandingPages } from '@/lib/queries';
import { landingNavLabel, landingPath, path } from '@/lib/routes';
import { absoluteUrl, faqJsonLd } from '@/lib/seo';
import { getSettings } from '@/lib/settings';

/** The topics that live on this page, in this order. */
const ownTopics: { key: string; title: { it: string; en: string } }[] = [
  { key: 'general', title: { it: 'Il servizio', en: 'The service' } },
  { key: 'pricing', title: { it: 'Prezzi', en: 'Prices' } },
  { key: 'wedding', title: { it: 'Matrimoni', en: 'Weddings' } },
  { key: 'corporate', title: { it: 'Eventi aziendali', en: 'Corporate' } },
];

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

/** The anchor of a topic's chapter: readable in a shared link. */
function topicAnchor(key: string): string {
  return `domande-${key}`;
}

/**
 * Every question in one place, each marked up once on the whole site.
 *
 * The general and pricing questions are this page's own: shown and marked
 * here. Each party page has its own questions (its FAQ topic): they are listed
 * here as well, so someone reading the FAQ finds them, but their FAQPage
 * markup stays on the party page — and each group links there.
 */
export async function FaqPage({ locale }: { locale: Locale }) {
  const [settings, faqs, landings] = await Promise.all([getSettings(), getAllFaqs(), getLandingPages()]);
  const copy = d(locale);

  const byTopic = new Map<string, Faq[]>();
  for (const faq of faqs) byTopic.set(faq.topic, [...(byTopic.get(faq.topic) ?? []), faq]);

  // The first party page (by position) using a topic owns its markup — the
  // same rule as LandingPageView.
  const owners = new Map<string, LandingPage>();
  for (const landing of landings) {
    if (landing.faqTopic && landing.faqTopic !== 'general' && !owners.has(landing.faqTopic)) {
      owners.set(landing.faqTopic, landing);
    }
  }

  const groups = [
    ...ownTopics
      .filter((topic) => !owners.has(topic.key))
      .map((topic) => ({ key: topic.key, title: topic.title[locale], faqs: byTopic.get(topic.key) ?? [], href: '' })),
    ...[...owners].map(([topic, landing]) => ({
      key: topic,
      title: landingNavLabel(t(landing.heroTitle, locale), locale),
      faqs: byTopic.get(topic) ?? [],
      href: landingPath(locale === 'en' ? landing.slugEn : landing.slugIt, locale),
    })),
  ].filter((group) => group.faqs.length > 0);

  const marked = groups.filter((group) => !group.href).flatMap((group) => group.faqs);

  return (
    <>
      <PageHero
        eyebrow={t(settings.brand.descriptor, locale)}
        title={t(settings.home.faqTitle, locale)}
        intro={t(settings.home.faqIntro, locale)}
        compact
      >
        {groups.length > 1 && (
          <nav aria-label={copy.misc.onThisPage} className="mt-cta flex flex-wrap gap-2">
            {groups.map((group) => (
              <a key={group.key} href={`#${topicAnchor(group.key)}`} className="menu-chip">
                {group.title}
              </a>
            ))}
          </nav>
        )}
      </PageHero>

      {/* One chapter per topic: its numeral, name and count on the left,
          travelling with the questions; the questions on the right. */}
      <section className="section">
        <div className="container-page grid gap-y-section">
          {groups.map((group, index) => (
            <div
              key={group.key}
              id={topicAnchor(group.key)}
              className="grid scroll-mt-28 gap-y-title lg:grid-cols-12 lg:gap-x-gutter"
            >
              <div className="lg:col-span-4">
                <div className="lg:sticky lg:top-28">
                  <p aria-hidden className="bar-no text-[1.1rem]">
                    {ROMAN[index] ?? index + 1}
                  </p>
                  <h2 className="display-3 mt-2">{group.title}</h2>
                  <p className="mt-2 text-sm text-ink-3">
                    {group.faqs.length} {locale === 'en' ? (group.faqs.length === 1 ? 'question' : 'questions') : group.faqs.length === 1 ? 'domanda' : 'domande'}
                  </p>
                  {group.href && (
                    <Link href={group.href} className="link-more mt-cta">
                      <span className="label">{copy.cta.occasionPage}</span>{' '}
                      <span aria-hidden className="arrow">
                        →
                      </span>
                    </Link>
                  )}
                </div>
              </div>
              <div className="lg:col-span-8">
                <FaqList faqs={group.faqs} locale={locale} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <FinalCta locale={locale} brief />

      <JsonLd
        data={faqJsonLd(
          marked.map((faq) => ({ question: t(faq.question, locale), answer: t(faq.answer, locale) })),
          absoluteUrl(path('faq', locale)),
        )}
      />
    </>
  );
}
