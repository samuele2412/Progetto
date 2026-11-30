import type { Faq } from '@/db/schema';
import { t, type Locale } from '@/lib/i18n';

/**
 * Native `<details>` rather than a JS accordion: it is keyboard-accessible and
 * searchable in-page for free, works without hydration, and Google can read the
 * answers whether or not they are open. `.faq-item` (globals.css) eases the
 * answer open where the browser can animate to `auto`.
 */
export function FaqList({
  faqs,
  locale,
  headingLevel = 3,
}: {
  faqs: Faq[];
  locale: Locale;
  /**
   * h3 by default: these sit under a section heading. A section built in the
   * panel can have its title left empty, and then these become the first
   * headings under the page h1 — a skipped level — so the renderer moves them
   * up to h2. See BlockRenderer.
   */
  headingLevel?: 2 | 3;
}) {
  if (!faqs.length) return null;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  return (
    <div className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline-strong)]">
      {faqs.map((faq) => (
        <details key={faq.id} className="faq-item group">
          {/* The question in the list-item title, the same as the steps and
              the points of the service; the toggle in the circle every round
              control on the site shares. */}
          <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-8 text-left">
            <Heading className="title-item transition-colors group-hover:text-accent-strong">{t(faq.question, locale)}</Heading>
            <span
              aria-hidden
              className="faq-toggle flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--hairline-strong)] transition-[transform,background-color,border-color] duration-300 group-open:rotate-45"
            >
              <svg viewBox="0 0 14 14" className="h-3.5 w-3.5 text-accent" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <path d="M7 2v10M2 7h10" strokeLinecap="round" />
              </svg>
            </span>
          </summary>
          {/* Clear of the question and of the circle's column: the answer
              reads as what opened, not as the next line of the title. */}
          <div className="faq-answer max-w-2xl whitespace-pre-line pb-1 pr-14 pt-4 text-[0.98rem] leading-[1.7] text-ink-2">
            {t(faq.answer, locale)}
          </div>
        </details>
      ))}
    </div>
  );
}
