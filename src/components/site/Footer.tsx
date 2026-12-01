import Link from 'next/link';
import { EmailOff } from '@/components/EmailOff';
import type { Locale } from '@/lib/i18n';
import { isPlaceholder } from '@/lib/utils';

export type FooterProps = {
  locale: Locale;
  brandName: string;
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

const linkClass = 'footer-link link-line text-sm text-ink-2 transition-colors hover:text-ink';

/**
 * The back cover, kept small (1 December 2026, docs/19): the name, three
 * short columns — where to go, which party, how to ask — and the legal line.
 * It used to open with the brand line and the claim set large («Bartender
 * privato · Roma e provincia», «Il cocktail bar, a casa tua.») and close on
 * the name as wide as the page: the last screen of every page was the
 * footer's, nearly a thousand pixels of it on a phone. Every link and every
 * contact is still here; only contacts and profiles that exist are shown — a
 * placeholder number or an empty profile is simply left out, never invented.
 */
export function Footer(props: FooterProps) {
  const year = new Date().getFullYear();
  const socials = [
    { label: 'Instagram', href: props.instagram },
    { label: 'TikTok', href: props.tiktok },
  ].filter((social) => !isPlaceholder(social.href));

  return (
    // `data-cta-zone="end"`: the phone's action bar slides away as soon as the
    // footer comes into view, on every page, so it never sits over its rows.
    <footer
      className="tone-night grain mt-auto overflow-hidden border-t border-[var(--hairline)] bg-paper"
      data-cta-zone="end"
    >
      <div className="container-page pb-[calc(2rem_+_env(safe-area-inset-bottom))] pt-12 lg:pb-10 lg:pt-14">
        <div className="grid gap-y-9 lg:grid-cols-12 lg:gap-x-gutter">
          {/* The name, small: a signature at the foot of the page, not a
              second masthead. A mark of the brand, not a heading, and the
              link home is in the header. */}
          <p aria-hidden className="footer-mark lg:col-span-3">
            {props.brandName}
          </p>

          {/* Two link columns side by side on a phone, the contacts under
              them; three columns from 640px. */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:col-span-9 lg:pt-1">
            {props.columns
              .filter((column) => column.links.length > 0)
              .map((column) => (
                <nav key={column.title} aria-label={column.title}>
                  <p className="eyebrow">{column.title}</p>
                  <ul className="mt-3">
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
              <ul className="mt-3">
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
                    {/* Out of Cloudflare's reach (EmailOff): rewritten, the
                        address broke the hydration of every page. */}
                    <EmailOff>
                      <a href={`mailto:${props.email}`} className={`${linkClass} break-all`} data-track-location="footer">
                        {props.email}
                      </a>
                    </EmailOff>
                  </li>
                )}
              </ul>
              {/* Only when there is something to say: emptied from the panel,
                  it used to leave an empty <p> on every page. */}
              {props.availability && (
                <p className="mt-3 max-w-[16rem] text-[0.8125rem] leading-relaxed text-ink-3">{props.availability}</p>
              )}

              {socials.length > 0 && (
                <>
                  <p className="eyebrow mt-6">{props.labels.follow}</p>
                  <ul className="mt-3 flex gap-6">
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

        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--hairline)] pt-6 text-[0.8125rem] text-ink-3 md:flex-row md:items-center md:justify-between lg:mt-12">
          <p>
            © {year} {isPlaceholder(props.legalName) ? props.brandName : props.legalName}
            {isPlaceholder(props.vatNumber) ? '' : ` · P.IVA ${props.vatNumber}`} — {props.labels.rights}
          </p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-1">
            {props.legalLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="footer-link link-line transition-colors hover:text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              {/* The skip link's target, so it lands on the content and moves focus there too. */}
              <a href="#main" className="footer-link group inline-flex items-center gap-2 transition-colors hover:text-ink">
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
