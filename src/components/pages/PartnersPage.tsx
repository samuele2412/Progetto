import Link from 'next/link';
import { EmailOff } from '@/components/EmailOff';
import { LinkRow } from '@/components/blocks/LinkRow';
import { PageHero } from '@/components/blocks/PageHero';
import { CheckIcon, PhoneIcon, WhatsAppIcon } from '@/components/icons';
import { d } from '@/lib/dictionary';
import { t, tList, type Locale } from '@/lib/i18n';
import { getNavigationLandings } from '@/lib/queries';
import { landingNavLabel, landingPath, path } from '@/lib/routes';
import { getSettings } from '@/lib/settings';
import { isPlaceholder, telLink, whatsappLink } from '@/lib/utils';

/**
 * The B2B page. Worth having: venues, planners and caterers book repeat work,
 * and they will not send business to a supplier whose site only speaks to
 * private clients. It stays a single page — a whole B2B section would be
 * disproportionate at this stage.
 */
export async function PartnersPage({ locale }: { locale: Locale }) {
  const [settings, landings] = await Promise.all([getSettings(), getNavigationLandings()]);
  const copy = d(locale);
  const whatsappHref = whatsappLink(settings.contact.whatsapp, t(settings.contact.whatsappMessage, locale));
  // What a venue or a planner reads before writing: how the service works, and
  // the two parties they book (docs/20, I4).
  const details = [
    { label: copy.nav.howItWorks, href: path('packages', locale) },
    ...landings
      .filter((landing) => ['matrimonio', 'aziendale'].includes(landing.eventTypeSlug))
      .map((landing) => ({
        label: landingNavLabel(t(landing.heroTitle, locale), locale),
        href: landingPath(locale === 'en' ? landing.slugEn : landing.slugIt, locale),
      })),
  ];

  return (
    <>
      <PageHero
        eyebrow={locale === 'en' ? 'For professionals' : 'Per professionisti'}
        title={t(settings.partners.title, locale)}
        intro={t(settings.partners.intro, locale)}
      />

      <section className="section">
        <div className="container-page grid gap-y-block lg:grid-cols-[1.2fr_1fr] lg:gap-x-gutter">
          <div>
            <ul className="space-y-6">
              {tList(settings.partners.bullets, locale).map((bullet) => (
                <li key={bullet} className="flex gap-4 border-b border-[var(--hairline)] pb-6 last:border-0">
                  <CheckIcon className="mt-1 h-4 w-4 text-accent" />
                  <span className="text-[1.02rem] leading-relaxed text-ink-2">{bullet}</span>
                </li>
              ))}
            </ul>
            <LinkRow label={copy.nav.findOutMore} links={details} className="mt-cta" />
          </div>

          <aside className="panel h-fit">
            <h2 className="display-3">
              {t(settings.partners.ctaLabel, locale)}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">{t(settings.partners.ctaBody, locale)}</p>
            <div className="btn-stack mt-cta" data-cta-zone>
              <Link
                href={path('request', locale, { evento: 'aziendale', partner: '1' })}
                className="btn btn-primary w-full"
                data-track="quote"
                data-track-location="partners"
              >
                {copy.cta.quoteLong}
              </Link>
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp w-full"
                  data-track="whatsapp"
                  data-track-location="partners"
                >
                  <WhatsAppIcon />
                  {copy.cta.whatsappLong}
                </a>
              )}
              {!isPlaceholder(settings.contact.phone) && (
                <a href={telLink(settings.contact.phone)} className="btn btn-ghost w-full" data-track-location="partners">
                  <PhoneIcon />
                  {copy.cta.call}
                </a>
              )}
            </div>
            {/* A link, like the footer's, and out of Cloudflare's reach (EmailOff). */}
            {!isPlaceholder(settings.contact.email) && (
              <p className="mt-6 break-all text-center text-xs text-ink-3">
                <EmailOff>
                  <a
                    href={`mailto:${settings.contact.email}`}
                    className="link-line transition-colors hover:text-ink"
                    data-track-location="partners"
                  >
                    {settings.contact.email}
                  </a>
                </EmailOff>
              </p>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
