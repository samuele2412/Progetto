import { Fragment, type CSSProperties } from 'react';
import Link from 'next/link';
import type { Locale } from '@/lib/i18n';
import { cn, isPlaceholder, keepParts, typeset } from '@/lib/utils';

export type FooterProps = {
  locale: Locale;
  brandName: string;
  descriptor: string;
  claim: string;
  serviceArea: string;
  availability: string;
  email: string;
  phone: string;
  phoneHref: string;
  whatsappHref: string;
  instagram: string;
  tiktok: string;
  columns: { title: string; links: { label: string; href: string }[] }[];
  /** Always present, so the contact column is never empty before the numbers are set. */
  quoteLabel: string;
  quoteHref: string;
  legalLinks: { label: string; href: string }[];
  legalName: string;
  vatNumber: string;
  labels: { contact: string; follow: string; rights: string; backToTop: string };
};

const linkClass = 'tap-target link-line text-sm text-ink-2 transition-colors hover:text-ink';

/**
 * The back cover: a dark band in either theme, the wordmark and the claim,
 * then three short columns and the legal line. Kept to what someone looks for
 * at the bottom of a page — where to go, how to ask — rather than a second
 * home page. Only contacts and profiles that exist are shown: a placeholder
 * number or an empty profile is simply left out, never invented.
 */
export function Footer(props: FooterProps) {
  const year = new Date().getFullYear();
  const socials = [
    { label: 'Instagram', href: props.instagram },
    { label: 'TikTok', href: props.tiktok },
  ].filter((social) => !isPlaceholder(social.href));
  // "Il cocktail bar, a casa tua.": two halves of one sentence, set one under
  // the other. Left to the width, the line broke inside the second half.
  const comma = props.claim.indexOf(', ');
  const claimLines = comma > 0 ? [props.claim.slice(0, comma + 1), props.claim.slice(comma + 2)] : [props.claim];

  return (
    // `data-cta-zone="end"`: the phone's action bar slides away as soon as the
    // footer comes into view, on every page — it used to stay over the legal
    // links of the pages that close without the closing band (partners, the
    // legal pages, the 404), and at 768–1023px the footer had only 48px of
    // padding under a bar 76px tall.
    <footer
      className="tone-night grain mt-auto overflow-hidden border-t border-[var(--hairline)] bg-paper"
      data-cta-zone="end"
    >
      {/* The top is the tight join of the rhythm scale: the closing band
          above is the same night, and a full section's padding on each side
          of the rule left 225px of nothing between them. The bottom is the
          same join, plus the home indicator on phones that have one. */}
      <div className="container-page pb-[calc(var(--spacing-band)_+_env(safe-area-inset-bottom))] pt-band">
        <div className="grid gap-y-block lg:grid-cols-12 lg:gap-x-gutter">
          <div className="lg:col-span-5">
            {props.descriptor && <p className="eyebrow eyebrow-ruled">{keepParts(props.descriptor)}</p>}
            {/* Roman, not italic: the footer is on every page, and the italic
                face would then be downloaded by every landing page for this
                one line. */}
            <p
              className={cn(
                'max-w-sm font-[family-name:var(--font-display)] text-[clamp(1.9rem,1.5rem+1.4vw,2.6rem)] leading-[1.08] text-ink',
                props.descriptor && 'mt-eyebrow',
              )}
            >
              {claimLines.map((line, index) => (
                <Fragment key={index}>
                  {index > 0 && ' '}
                  <span className="block">{typeset(line)}</span>
                </Fragment>
              ))}
            </p>
            {props.serviceArea && <p className="mt-5 max-w-sm text-sm leading-relaxed text-ink-3">{props.serviceArea}</p>}
          </div>

          {/* Two link columns side by side on a phone: stacked, the footer was
              a second, longer menu. */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:col-span-7 lg:pt-3">
            {props.columns
              .filter((column) => column.links.length > 0)
              .map((column) => (
                <nav key={column.title} aria-label={column.title}>
                  <p className="eyebrow">{column.title}</p>
                  <ul className="mt-4 space-y-0.5">
                    {column.links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} className={linkClass}>
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}

            <div className="col-span-2 sm:col-span-1">
              <p className="eyebrow">{props.labels.contact}</p>
              <ul className="mt-4 space-y-0.5">
                <li>
                  <Link href={props.quoteHref} className={linkClass} data-track="quote" data-track-location="footer">
                    {props.quoteLabel}
                  </Link>
                </li>
                {!isPlaceholder(props.phone) && (
                  <li>
                    <a href={props.phoneHref} className={linkClass} data-track-location="footer">
                      {props.phone}
                    </a>
                  </li>
                )}
                {props.whatsappHref && (
                  <li>
                    <a
                      href={props.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                      data-track-location="footer"
                    >
                      WhatsApp
                    </a>
                  </li>
                )}
                {!isPlaceholder(props.email) && (
                  <li>
                    <a href={`mailto:${props.email}`} className={`${linkClass} break-all`} data-track-location="footer">
                      {props.email}
                    </a>
                  </li>
                )}
              </ul>
              {/* Only when there is something to say: emptied from the panel,
                  it used to leave an empty <p> on every page. */}
              {props.availability && (
                <p className="mt-4 max-w-[16rem] text-[0.8125rem] leading-relaxed text-ink-3">{props.availability}</p>
              )}

              {socials.length > 0 && (
                <>
                  <p className="eyebrow mt-8">{props.labels.follow}</p>
                  <ul className="mt-4 flex gap-6">
                    {socials.map((social) => (
                      <li key={social.label}>
                        <a href={social.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                          {social.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        </div>

        {/* The name as wide as the page, the last word on every page. A
            heading would be one too many on pages that already have theirs:
            it is the brand, shown, and the link home is in the header. */}
        <div className="wordmark-wrap mt-block">
          <p
            aria-hidden
            className="wordmark-mega -ml-[0.035em] select-none"
            style={{ '--chars': Math.max(props.brandName.length, 4) } as CSSProperties}
          >
            {props.brandName}
          </p>
        </div>

        {/* The rule under the name stands a full block away from it — the
            name is the largest thing on the page, and a button's distance
            made the rule read as its underline — and the legal line a clear
            32px under the rule. */}
        <div className="mt-block flex flex-col gap-4 border-t border-[var(--hairline)] pt-8 text-[0.8125rem] text-ink-3 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {isPlaceholder(props.legalName) ? props.brandName : props.legalName}
            {isPlaceholder(props.vatNumber) ? '' : ` · P.IVA ${props.vatNumber}`} — {props.labels.rights}
          </p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-1">
            {props.legalLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="tap-target link-line transition-colors hover:text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              {/* The skip link's target, so it lands on the content and moves focus there too. */}
              <a href="#main" className="tap-target group inline-flex items-center gap-2 transition-colors hover:text-ink">
                {props.labels.backToTop}
                <span aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5">
                  ↑
                </span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
