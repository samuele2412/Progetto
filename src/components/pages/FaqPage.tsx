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
      />

      <section className="section">
        {/* Aligned with the page title above, not centred in its own column. */}
        <div className="container-page">
          <div className="max-w-4xl">
            {groups.map((group) => (
              <div key={group.key} className="mb-14 last:mb-0">
                <h2 className="display-3 mb-6">{group.title}</h2>
                <div>
                  <FaqList faqs={group.faqs} locale={locale} />
                </div>
                {group.href && (
                  <Link href={group.href} className="link-more mt-6">
                    <span className="label">{copy.cta.occasionPage}</span>{' '}
                    <span aria-hidden className="arrow">
                      →
                    </span>
                  </Link>
                )}
              </div>
            ))}
          </div>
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
