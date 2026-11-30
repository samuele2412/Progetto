import Link from 'next/link';
import type { Package } from '@/db/schema';
import type { Dictionary } from '@/lib/dictionary';
import { formatEuro, t, tList, type Locale } from '@/lib/i18n';
import { path } from '@/lib/routes';
import { cn } from '@/lib/utils';

export function PackageCard({
  pkg,
  locale,
  copy,
  compact = false,
  headingLevel = 3,
}: {
  pkg: Package;
  locale: Locale;
  copy: Dictionary;
  /** Home page variant: fewer bullets, no "not included" list. */
  compact?: boolean;
  /**
   * The card is an h3 under a section heading, but on /pacchetti the grid is
   * the first thing after the page title and there is no h2 above it — which
   * left a hole in the outline (h1 straight to h3).
   */
  headingLevel?: 2 | 3;
}) {
  const includes = tList(pkg.includes, locale);
  const excludes = tList(pkg.excludes, locale);
  const onRequest = pkg.pricePerGuestFrom <= 0;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  const guestLabel = pkg.guestsMax
    ? `${pkg.guestsMin}–${pkg.guestsMax} ${copy.packages.guests}`
    : `${copy.packages.guestsOver} ${pkg.guestsMin} ${copy.packages.guests}`;

  return (
    <article
      className={cn(
        'card card-hover relative flex h-full flex-col p-6 sm:p-7 lg:p-8',
        pkg.highlighted && 'border-accent/50 bg-field',
      )}
    >
      {pkg.highlighted && (
        <span className="absolute -top-3 left-6 rounded-full bg-accent px-3 py-1 text-xs font-medium text-paper sm:left-7 lg:left-8">
          {copy.packages.mostRequested}
        </span>
      )}

      {/* Reserves two lines (3em at the body's 1.5 line height; it was 2.1em,
          one line and a half) so the cards stay aligned when one kicker
          wraps. The card fills its cell and the price note and the button
          sit at its foot, so a row of cards ends on one line. */}
      <p className="eyebrow sm:min-h-[3em]">{t(pkg.kicker, locale)}</p>
      <Heading className="display-3 mt-2 text-ink">{t(pkg.name, locale)}</Heading>
      <p className="mt-1 text-sm text-ink-3">{guestLabel}</p>

      <div className="mt-5 sm:mt-6">
        {onRequest ? (
          <span className="font-[family-name:var(--font-display)] text-[1.85rem] leading-tight text-ink">
            {copy.packages.onRequest}
          </span>
        ) : (
          <>
            {/* The label sits on its own line: at narrow card widths "a partire
                da" and "a ospite" both wrap, and the price stops reading as a
                single number. */}
            <p className="text-sm text-ink-3">{copy.packages.from}</p>
            <p className="mt-1 flex items-baseline gap-2">
              <span className="numeral text-5xl leading-none text-accent">
                {formatEuro(pkg.pricePerGuestFrom, locale)}
              </span>
              <span className="whitespace-nowrap text-sm text-ink-3">{copy.packages.perGuest}</span>
            </p>
          </>
        )}
      </div>
      {pkg.minimumTotal > 0 && (
        <p className="mt-1.5 text-xs text-ink-3">
          {copy.packages.minimum} {formatEuro(pkg.minimumTotal, locale)}
        </p>
      )}

      <p className="mt-4 text-sm leading-relaxed text-ink-3 sm:mt-5">{t(pkg.description, locale)}</p>

      <ul className="mt-5 space-y-2 text-sm text-ink-2 sm:mt-6 sm:space-y-2.5">
        {(compact ? includes.slice(0, 5) : includes).map((item, index) => (
          <li key={`${index}-${item}`} className="flex gap-2.5">
            <svg viewBox="0 0 16 16" className="mt-1 h-3.5 w-3.5 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M3 8.5l3.2 3.2L13 5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{item}</span>
          </li>
        ))}
        {compact && includes.length > 5 && (
          <li className="pl-6 text-xs text-ink-3">+ {includes.length - 5}…</li>
        )}
      </ul>

      {!compact && excludes.length > 0 && (
        <>
          <p className="mt-6 text-sm font-medium text-ink-3">{copy.packages.notIncluded}</p>
          <ul className="mt-2.5 space-y-1.5 text-sm text-ink-3">
            {excludes.map((item, index) => (
              <li key={`${index}-${item}`} className="flex gap-2.5">
                <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-ink-3/60" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="mt-auto pt-5 text-xs leading-relaxed text-ink-3 sm:pt-6">{t(pkg.priceNote, locale)}</p>

      <Link
        href={path('request', locale, { pacchetto: pkg.slug })}
        className={cn('btn mt-5 w-full sm:mt-6', pkg.highlighted ? 'btn-primary' : 'btn-ghost')}
        data-track="quote"
        data-track-location="package"
      >
        {copy.packages.choose}
      </Link>
    </article>
  );
}
