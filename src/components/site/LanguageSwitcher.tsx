'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { locales, localeLabel, localeShort, type Locale } from '@/lib/i18n';
import { routeSlugs } from '@/lib/routes';
import { cn } from '@/lib/utils';

/**
 * Swaps the locale while keeping the visitor on the *same* page.
 *
 * Static pages are translated through the route map; landing pages and journal
 * posts carry their own slug pair, handed down from the server so the switcher
 * never has to hit the database.
 */
export type SlugPair = { it: string; en: string };

export function LanguageSwitcher({
  locale,
  slugPairs,
  className,
  variant = 'short',
}: {
  locale: Locale;
  slugPairs: SlugPair[];
  className?: string;
  /**
   * 'short': "IT / EN", in the header bar. 'full': the two languages by their
   * own names as a pair of pills, in the phone menu, where there is room to
   * say it plainly.
   */
  variant?: 'short' | 'full';
}) {
  const pathname = usePathname() ?? `/${locale}`;
  const searchParams = useSearchParams();
  // Keeping the query string matters on the thank-you page, where dropping it
  // loses the ?ref= code the visitor was just given.
  const query = searchParams?.toString();
  const withQuery = (path: string) => (query ? `${path}?${query}` : path);

  function translate(target: Locale): string {
    if (target === locale) return withQuery(pathname);

    const segments = pathname.split('/').filter(Boolean);
    // segments[0] is the current locale.
    const rest = segments.slice(1);
    if (rest.length === 0) return withQuery(`/${target}`);

    // A journal post: /<locale>/journal/<slug>
    if (rest.length === 2 && rest[0] === routeSlugs.journal[locale]) {
      const pair = slugPairs.find((p) => p[locale] === rest[1]);
      const slug = pair ? pair[target] : rest[1];
      return withQuery(`/${target}/${routeSlugs.journal[target]}/${slug}`);
    }

    if (rest.length === 1) {
      // A known static page?
      for (const value of Object.values(routeSlugs)) {
        if (value[locale] === rest[0]) return withQuery(`/${target}/${value[target]}`.replace(/\/$/, ''));
      }
      // A landing page?
      const pair = slugPairs.find((p) => p[locale] === rest[0]);
      if (pair) return withQuery(`/${target}/${pair[target]}`);
    }

    return `/${target}`;
  }

  if (variant === 'full') {
    return (
      <div className={cn('lang-pills', className)}>
        {locales.map((target) => (
          <Link
            key={target}
            href={translate(target)}
            hrefLang={target}
            lang={target}
            aria-current={target === locale ? 'true' : undefined}
            className="lang-pill"
          >
            {localeLabel[target]}
          </Link>
        ))}
      </div>
    );
  }

  // 13px, the size of the eyebrows, so the two letters sit beside the 14px
  // button and the circle as one row rather than as footnote type. The last
  // link's tap padding is handed back (-mr-2): the gap after the switcher is
  // then the header's own gap, the same as between the circle and the button.
  return (
    <div className={cn('-mr-2 flex items-center gap-0.5 text-[0.8125rem]', className)}>
      {locales.map((target, index) => (
        <span key={target} className="flex items-center gap-0.5">
          {index > 0 && <span aria-hidden className="text-ink-3/50">/</span>}
          <Link
            href={translate(target)}
            hrefLang={target}
            // "IT" and "EN" are clear on screen and meaningless read aloud, so
            // the accessible name is the language's own name — and `lang` makes
            // the screen reader pronounce it with that language's voice.
            lang={target}
            aria-label={localeLabel[target]}
            aria-current={target === locale ? 'true' : undefined}
            className={cn(
              'tap-target rounded px-2 py-2 tracking-[0.08em] transition-colors',
              target === locale ? 'text-accent' : 'text-ink-3 hover:text-ink',
            )}
          >
            {localeShort[target]}
          </Link>
        </span>
      ))}
    </div>
  );
}
