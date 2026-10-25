'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Locale } from '@/lib/i18n';
import type { Theme } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { LanguageSwitcher, type SlugPair } from './LanguageSwitcher';
import { ThemeToggle } from './ThemeToggle';

export type NavLink = { label: string; href: string };

export type HeaderProps = {
  locale: Locale;
  brandName: string;
  /**
   * Four pages, no more: the service, the drinks, who he is, the questions.
   * The party pages are reached from the home's occasions and the footer; a
   * dropdown of six of them here was the first thing that scattered a visit.
   */
  links: NavLink[];
  ctaLabel: string;
  ctaHref: string;
  homeHref: string;
  slugPairs: SlugPair[];
  menuLabel: string;
  closeLabel: string;
  theme: Theme;
  themeLabels: { label: string; toLight: string; toDark: string };
};

export function Header(props: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the drawer on navigation and lock the body while it is open.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  // Escape closes the menu and puts focus back on the button that opened it:
  // without that the focus fell to <body> and a keyboard user had to start
  // the page over from the top.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // While the drawer covers the screen, the page behind it must not take
  // focus: tabbing past the last menu link used to land on links nobody could
  // see. `inert` takes everything except the header out of reach at once.
  useEffect(() => {
    if (!open) return;
    const header = headerRef.current;
    if (!header) return;
    const behind = Array.from(document.body.children).filter(
      (element) => element !== header && !element.contains(header),
    );
    behind.forEach((element) => element.setAttribute('inert', ''));
    return () => behind.forEach((element) => element.removeAttribute('inert'));
  }, [open]);

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  // On the home page the header floats over the hero photograph until the
  // visitor scrolls or opens the menu: transparent, with the light type the
  // photograph needs (.on-image). The open menu turns it back into the bar.
  const overImage = pathname === props.homeHref && !scrolled && !open;

  return (
    <header
      ref={headerRef}
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        scrolled || open
          ? 'border-b border-[var(--hairline)] bg-paper'
          : 'border-b border-transparent',
        overImage && 'on-image',
      )}
    >
      {/*
        * The bar gives back 8px once you start reading. On a 640px phone the
        * fixed header and the CTA bar together were 22% of the screen, and the
        * full height is only earning its keep at the top of the page where the
        * brand is the first thing you see. The transition is on the container
        * rather than the header so the backdrop blur does not re-rasterise.
        */}
      <div
        className={cn(
          'container-page flex items-center justify-between gap-4 transition-[height] duration-300 md:h-20',
          scrolled && !open ? 'h-14' : 'h-16',
        )}
      >
        {/* The wordmark alone. The descriptor used to sit under it, and every
            page then said "Bartender per feste private · Roma" twice in the
            first screen: the page's own eyebrow (or the home headline) says it
            once, where it is read. */}
        <Link href={props.homeHref} className="group flex min-h-11 items-center" aria-label={props.brandName}>
          <span className="font-[family-name:var(--font-display)] text-[1.75rem] font-medium leading-none tracking-[-0.01em] text-ink transition-colors duration-300 group-hover:text-accent-strong md:text-[2rem]">
            {props.brandName}
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
          {props.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isCurrent(link.href) ? 'page' : undefined}
              className="nav-link text-sm text-ink-2 transition-colors hover:text-ink aria-[current=page]:text-ink"
            >
              {link.label}
            </Link>
          ))}

        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitcher locale={props.locale} slugPairs={props.slugPairs} className="hidden sm:flex" />
          <ThemeToggle
            initialTheme={props.theme}
            label={props.themeLabels.label}
            toLight={props.themeLabels.toLight}
            toDark={props.themeLabels.toDark}
          />
          {/* An outline over the opening photograph, where the hero's own
              button is the one to press; the filled button once the page is
              being read, so the request is always one click away. */}
          <Link
            href={props.ctaHref}
            className={cn(
              'btn hidden !min-h-11 !px-5 !py-2.5 text-sm lg:inline-flex',
              overImage ? 'btn-ghost' : 'btn-primary',
            )}
            data-track="quote"
            data-track-location="header"
          >
            {props.ctaLabel}
          </Link>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? props.closeLabel : props.menuLabel}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--hairline-strong)] text-ink transition-colors hover:border-ink lg:hidden"
          >
            <span className="sr-only">{open ? props.closeLabel : props.menuLabel}</span>
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              {open ? (
                <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
              ) : (
                <>
                  <path d="M3 6h14" strokeLinecap="round" />
                  <path d="M3 12h14" strokeLinecap="round" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu. Always in the page and faded in and out rather than
          mounted on demand (globals.css, "Mobile menu"); closed, it is
          visibility: hidden, so it is out of the tab order and the
          accessibility tree just as `hidden` would make it. */}
      <div
        id="mobile-menu"
        data-open={open}
        className="mobile-menu absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[var(--hairline)] bg-paper lg:hidden"
      >
        <nav aria-label="Mobile" className="container-page flex min-h-full flex-col pb-10 pt-4">
          <ul>
            {props.links.map((link, index) => (
              <li
                key={link.href}
                className="menu-item border-b border-[var(--hairline)]"
                style={{ '--i': index } as CSSProperties}
              >
                <Link
                  href={link.href}
                  aria-current={isCurrent(link.href) ? 'page' : undefined}
                  className="group flex items-baseline gap-4 py-4 text-ink aria-[current=page]:text-accent"
                >
                  <span aria-hidden className="numeral w-6 shrink-0 text-base">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="font-[family-name:var(--font-display)] text-[2.1rem] leading-tight">
                    {link.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div
            className="menu-item mt-auto flex flex-col gap-5 pt-10"
            style={{ '--i': props.links.length } as CSSProperties}
          >
            <LanguageSwitcher locale={props.locale} slugPairs={props.slugPairs} />
            <Link href={props.ctaHref} className="btn btn-primary w-full" data-track="quote" data-track-location="menu">
              {props.ctaLabel}
              <span aria-hidden className="arrow">
                →
              </span>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
