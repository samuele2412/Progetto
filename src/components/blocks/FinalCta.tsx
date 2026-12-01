import type { CSSProperties } from 'react';
import Link from 'next/link';
import { WhatsAppIcon } from '@/components/icons';
import { Seal } from '@/components/blocks/Ornaments';
import { d } from '@/lib/dictionary';
import { t, type Locale } from '@/lib/i18n';
import { path } from '@/lib/routes';
import { getSettings } from '@/lib/settings';
import { typeset, whatsappLink } from '@/lib/utils';

/**
 * The closing call to action at the bottom of the inner pages.
 *
 * It reads the settings itself: every page used to pass down the same title,
 * body and WhatsApp link, sixteen copies of one decision. The note says how a
 * date gets fixed while he is at sea; the periods line appears only once he
 * has written his dates on land in the panel.
 *
 * `brief` leaves out the line on how a request works and that the quote is
 * free: on the service page, the landings, the FAQ and the articles the page
 * itself has just said both, and the block would say them again.
 *
 * The home page no longer closes with it (1 December 2026, docs/19): its
 * questions lead straight to the footer. The short start of the request it
 * carried there — four questions passed on to the form — went with it; the
 * request page still reads the same answers from its address, for any link
 * that brings them.
 */
export async function FinalCta({
  locale,
  packageSlug,
  eventTypeSlug,
  brief = false,
}: {
  locale: Locale;
  packageSlug?: string;
  eventTypeSlug?: string;
  brief?: boolean;
}) {
  const settings = await getSettings();
  const copy = d(locale);
  const whatsappHref = whatsappLink(settings.contact.whatsapp, t(settings.contact.whatsappMessage, locale));
  const note = t(settings.home.finalCtaNote, locale);
  const periods = t(settings.contact.periods, locale);

  return (
    // A dark band in either theme, and the last thing before the footer: the
    // page closes on the one question that matters, set as large as the
    // opening. The seal over the buttons is drawn, not photographed. Below,
    // the band joins the footer (the same night) with the tight join of the
    // rhythm scale rather than a full section's padding: the two were 225px
    // of empty dark apart.
    <section className="tone-night grain border-t border-[var(--hairline)] bg-paper">
      <div className="container-page pb-band pt-section">
        <div className="grid gap-y-block lg:grid-cols-12 lg:items-end lg:gap-x-gutter">
          <div className="lg:col-span-7" data-reveal>
            {/* A chapter mark like every other section's, where a lone gold
                rule used to stand: it says what the band is before the title
                asks for it. */}
            <p className="eyebrow eyebrow-ruled">{copy.cta.finalEyebrow}</p>
            <h2 className="display-1 mt-eyebrow max-w-[14ch]">{typeset(t(settings.home.finalCtaTitle, locale))}</h2>
            {!brief && <p className="lede mt-title max-w-xl">{typeset(t(settings.home.finalCtaBody, locale))}</p>}
          </div>

          <div className="lg:col-span-5 lg:col-start-8 xl:col-span-4 xl:col-start-9" data-reveal style={{ '--reveal-delay': '0.12s' } as CSSProperties}>
            <Seal
              id="final"
              text={`${settings.brand.name} · ${copy.cta.quoteLong} · `}
              className="mx-auto mb-10 hidden w-44 text-brass lg:grid"
            />
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col" data-cta-zone="end">
              <Link
                href={path('request', locale, { pacchetto: packageSlug, evento: eventTypeSlug })}
                className="btn btn-primary sm:flex-1 lg:w-full"
                data-track="quote"
                data-track-location="final"
              >
                {copy.cta.quoteLong}
                <span aria-hidden className="arrow">
                  →
                </span>
              </Link>
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp sm:flex-1 lg:w-full"
                  data-track="whatsapp"
                  data-track-location="final"
                >
                  <WhatsAppIcon />
                  {copy.cta.whatsappLong}
                </a>
              )}
            </div>
            {(note || periods) && (
              <div className="mt-7 space-y-1.5 border-t border-[var(--hairline)] pt-6 text-sm leading-relaxed text-ink-3">
                {note && <p>{note}</p>}
                {periods && <p className="font-medium text-ink">{periods}</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
