import type { CSSProperties } from 'react';
import Link from 'next/link';
import { WhatsAppIcon } from '@/components/icons';
import { Seal } from '@/components/blocks/Ornaments';
import { d } from '@/lib/dictionary';
import { areaLabels, areaOptions, guestRangeLabels, guestRanges } from '@/lib/form-options';
import { t, todayInSiteZone, type Locale } from '@/lib/i18n';
import { getEventTypes } from '@/lib/queries';
import { path } from '@/lib/routes';
import { getSettings } from '@/lib/settings';
import { typeset, whatsappLink } from '@/lib/utils';

/**
 * The closing call to action at the bottom of every public page.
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
 * `quickStart` (the home page) shows the three steps instead of that line, and
 * instead of a single button the first four questions of the form. It is a
 * plain GET form to the request page, which opens with those answers filled in
 * (RequestPage checks them): nothing is sent from here, so nothing pretends to
 * be — the request is made, and confirmed, by the form itself. Without
 * JavaScript it works the same.
 */
export async function FinalCta({
  locale,
  packageSlug,
  eventTypeSlug,
  brief = false,
  quickStart = false,
}: {
  locale: Locale;
  packageSlug?: string;
  eventTypeSlug?: string;
  brief?: boolean;
  quickStart?: boolean;
}) {
  const [settings, eventTypes] = await Promise.all([getSettings(), quickStart ? getEventTypes() : Promise.resolve([])]);
  const copy = d(locale);
  const whatsappHref = whatsappLink(settings.contact.whatsapp, t(settings.contact.whatsappMessage, locale));
  const note = t(settings.home.finalCtaNote, locale);
  const periods = t(settings.contact.periods, locale);
  const steps = settings.service.steps[locale]?.length ? settings.service.steps[locale] : settings.service.steps.it;

  // The same bounds as the form's own date picker.
  const today = todayInSiteZone();
  const [year, month, day] = today.split('-').map(Number);
  const maxDate = `${year + 2}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const whatsapp = whatsappHref && (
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
  );

  const notes = (note || periods) && (
    <div className="mt-6 space-y-1.5 border-t border-[var(--hairline)] pt-5 text-sm leading-relaxed text-ink-3">
      {note && <p>{note}</p>}
      {periods && <p className="font-medium text-ink">{periods}</p>}
    </div>
  );

  return (
    // A dark band in either theme, and the last thing before the footer: the
    // page closes on the one question that matters, set as large as the
    // opening. The coupe over the buttons is drawn, not photographed.
    <section className="tone-night grain border-t border-[var(--hairline)] bg-paper">
      <div className="section container-page">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-16">
          <div className={quickStart ? 'lg:col-span-6 lg:self-start' : 'lg:col-span-7'} data-reveal>
            <div aria-hidden className="rule-brass" />
            <h2 className="display-1 mt-8 max-w-[14ch]">{typeset(t(settings.home.finalCtaTitle, locale))}</h2>
            {quickStart ? (
              // How a request goes, in three lines: what happens after the
              // button is the last doubt before pressing it.
              <ol className="mt-10 max-w-xl border-t border-[var(--hairline)]">
                {steps.map((step, index) => (
                  <li key={`${index}-${step.title}`} className="flex gap-5 border-b border-[var(--hairline)] py-5">
                    <span aria-hidden className="numeral w-8 shrink-0 text-[1.75rem] leading-none">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h3 className="font-[family-name:var(--font-display)] text-[1.45rem] leading-tight text-ink">
                        {typeset(step.title)}
                      </h3>
                      <p className="mt-1 text-[0.9375rem] leading-relaxed text-ink-2">{typeset(step.body)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              !brief && <p className="lede mt-7 max-w-xl">{typeset(t(settings.home.finalCtaBody, locale))}</p>
            )}
          </div>

          {quickStart ? (
            <div className="lg:col-span-5 lg:col-start-8" data-reveal style={{ '--reveal-delay': '0.12s' } as CSSProperties}>
              <form
                method="get"
                action={path('request', locale)}
                className="quick-start"
                data-track="quote"
                data-track-location="final"
                data-cta-zone="end"
              >
                <fieldset>
                  <legend className="eyebrow">{copy.quickStart.legend}</legend>
                  <div className="mt-5 grid gap-x-4 gap-y-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="qs-evento" className="field-label">
                        {copy.quickStart.eventType}
                      </label>
                      <select id="qs-evento" name="evento" className="field" defaultValue="">
                        <option value="">{copy.quickStart.choose}</option>
                        {eventTypes
                          .filter((type) => type.selectable)
                          .map((type) => (
                            <option key={type.slug} value={type.slug}>
                              {t(type.name, locale)}
                            </option>
                          ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="qs-data" className="field-label">
                        {copy.quickStart.date}
                      </label>
                      <input id="qs-data" name="data" type="date" className="field" min={today} max={maxDate} />
                    </div>
                    <div>
                      <label htmlFor="qs-zona" className="field-label">
                        {copy.quickStart.area}
                      </label>
                      <select id="qs-zona" name="zona" className="field" defaultValue="">
                        <option value="">{copy.quickStart.choose}</option>
                        {areaOptions.map((option) => (
                          <option key={option} value={option}>
                            {areaLabels[option][locale]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="qs-ospiti" className="field-label">
                        {copy.quickStart.guests}
                      </label>
                      <select id="qs-ospiti" name="ospiti" className="field" defaultValue="">
                        <option value="">{copy.quickStart.choose}</option>
                        {guestRanges.map((range) => (
                          <option key={range} value={range}>
                            {guestRangeLabels[range][locale]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </fieldset>
                <button type="submit" className="btn btn-primary mt-7 w-full">
                  {copy.cta.quoteLong}
                  <span aria-hidden className="arrow">
                    →
                  </span>
                </button>
                <p className="mt-4 text-sm leading-relaxed text-ink-3">{typeset(copy.quickStart.note)}</p>
              </form>
              {whatsapp && <div className="mt-6 flex">{whatsapp}</div>}
              {notes}
            </div>
          ) : (
            <div className="lg:col-span-4 lg:col-start-9" data-reveal style={{ '--reveal-delay': '0.12s' } as CSSProperties}>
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
                {whatsapp}
              </div>
              {notes}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
