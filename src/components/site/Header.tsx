'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { WhatsAppIcon } from '@/components/icons';
import type { Locale } from '@/lib/i18n';
import type { Theme } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { LanguageSwitcher, type SlugPair } from './LanguageSwitcher';
import { ThemeToggle } from './ThemeToggle';

export type NavLink = {
  label: string;
  href: string;
  /** One line under the label in the phone menu: what is on that page. */
  note?: string;
};

export type MenuCopy = {
  open: string;
  close: string;
  pages: string;
  occasions: string;
  more: string;
  language: string;
  current: string;
};

export type HeaderProps = {
  locale: Locale;
  brandName: string;
  /**
   * Four pages, no more: the service, the drinks, who he is, the questions.
   * The party pages are reached from the home's occasions, the footer and
   * the phone menu; a dropdown of six of them in the desktop bar was the
   * first thing that scattered a visit.
   */
  links: NavLink[];
  /** The party pages, as chips in the phone menu. */
  occasionLinks: NavLink[];
  /** Partners, journal, pages from the panel: small links at the foot of the phone menu. */
  moreLinks: NavLink[];
  ctaLabel: string;
  /** The menu's own button has room for the full label. */
  ctaLongLabel: string;
  ctaHref: string;
  /** Empty until a real number is set in the panel: then no button at all. */
  whatsappHref: string;
  whatsappLabel: string;
  /** "Rispondo io, anche quando sono a bordo." — under the menu's button. */
  availability: string;
  homeHref: string;
  slugPairs: SlugPair[];
  menuLabel: string;
  closeLabel: string;
  menuCopy: MenuCopy;
  theme: Theme;
  themeLabels: { label: string; toLight: string; toDark: string };
};

/** Scroll position past which the bar turns solid and a little shorter. */
const SCROLLED_AT = 24;

export function Header(props: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLLED_AT);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // A new page closes the menu (back and forward buttons included).
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // From a laptop up there is no menu to show: a tablet turned to landscape,
  // or a window widened, must not keep the page locked under it.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)');
    const onChange = () => {
      if (wide.matches) setOpen(false);
    };
    wide.addEventListener('change', onChange);
    return () => wide.removeEventListener('change', onChange);
  }, []);

  // Scroll lock. `overflow: hidden` on <html> is the one that holds on iOS
  // Safari as well (on <body> alone the page still scrolled under a finger);
  // the scrollbar's width is given back as padding so a tablet with a mouse
  // does not see the page jump sideways. The menu itself scrolls on its own
  // and keeps the gesture (`overscroll-behavior: contain`, globals.css).
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const body = document.body;
    const gap = window.innerWidth - root.clientWidth;
    const previous = { root: root.style.overflow, body: body.style.overflow, padding: body.style.paddingRight };
    root.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    if (gap > 0) body.style.paddingRight = `${gap}px`;
    return () => {
      root.style.overflow = previous.root;
      body.style.overflow = previous.body;
      body.style.paddingRight = previous.padding;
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

  // While the menu covers the screen, the page behind it must not take focus
  // or be read out: `inert` takes everything except the header out of reach
  // at once, so Tab cycles through the bar and the menu only.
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

  // The menu opens as a circle growing out of the button that was pressed,
  // wherever that button sits: its centre is measured at the moment of the
  // tap and handed to the CSS (globals.css, "Phone menu").
  const toggle = useCallback(() => {
    const button = toggleRef.current;
    const menu = menuRef.current;
    if (button && menu) {
      const box = button.getBoundingClientRect();
      menu.style.setProperty('--menu-x', `${Math.round(box.left + box.width / 2)}px`);
      menu.style.setProperty('--menu-y', `${Math.round(box.top + box.height / 2)}px`);
    }
    setOpen((value) => !value);
  }, []);

  // A link to the page already on screen changes no pathname, so the effect
  // above would leave the menu open over it: any link closes it here.
  const closeOnLink = (event: MouseEvent<HTMLElement>) => {
    if ((event.target as Element).closest('a')) setOpen(false);
  };

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  // On the home page the header floats over the hero photograph until the
  // visitor scrolls: transparent, with the light type the photograph needs
  // (.on-image). With the menu open it sits on the menu's night instead.
  const overImage = pathname === props.homeHref && !scrolled && !open;
  const solid = scrolled && !open;

  return (
    <header
      ref={headerRef}
      className={cn('site-header fixed inset-x-0 top-0 z-50', overImage && 'on-image', open && 'tone-night !bg-transparent')}
      data-menu-open={open}
    >
      {/* The bar's surface is its own layer: a backdrop blur on the <header>
          itself would make it the containing block of the fixed menu inside
          it, and the menu would be 64px tall. */}
      <div
        aria-hidden
        className={cn('header-surface absolute inset-x-0 top-0 z-[1] h-full', solid && 'is-solid', open && 'is-menu')}
      />

      <div
        className={cn(
          // Three columns from a laptop up, the outer two sharing what is left
          // equally, so the four links sit on the page's centre from 1280px;
          // at 1024 the buttons' column takes the room it needs and the links
          // move a little left rather than the button breaking in two lines.
          // On a phone, the wordmark and the buttons only.
          'container-page relative z-10 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 transition-[height] duration-300 lg:grid-cols-[1fr_auto_1fr] lg:gap-8 xl:gap-10',
          // 80px at the top of a page, 64 once reading (56 and 64 on a phone).
          solid ? 'h-14 md:h-16' : 'h-16 md:h-20',
        )}
      >
        {/* The wordmark alone. The descriptor used to sit under it, and every
            page then said "Bartender per feste private · Roma" twice in the
            first screen: the page's own eyebrow (or the home headline) says it
            once, where it is read. */}
        <Link href={props.homeHref} className="group flex min-h-11 items-center justify-self-start" aria-label={props.brandName}>
          <span className="font-[family-name:var(--font-display)] text-[1.75rem] font-medium leading-none tracking-[-0.01em] text-ink transition-colors duration-300 group-hover:text-accent-strong md:text-[2rem]">
            {props.brandName}
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex xl:gap-8">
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

        {/* Language, theme, button: one gap between each, the same to the eye.
            The language links carry their own tap padding, which used to add
            to the gap on their right (20px there, 12 after the circle); the
            switcher gives it back with a negative margin, so the three marks
            stand at equal distances. */}
        <div className="flex items-center justify-self-end gap-2.5 sm:gap-3 lg:gap-4 xl:gap-5">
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
              'btn btn-sm hidden whitespace-nowrap lg:inline-flex',
              overImage ? 'btn-ghost' : 'btn-primary',
            )}
            data-track="quote"
            data-track-location="header"
          >
            {props.ctaLabel}
          </Link>

          {/* A word and two lines: the lines alone are a convention, the word
              says it. The lines turn into a cross as the menu opens. */}
          <button
            ref={toggleRef}
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? props.closeLabel : props.menuLabel}
            className="menu-toggle flex h-11 items-center gap-2.5 rounded-full border border-[var(--hairline-strong)] pl-4 pr-3.5 text-ink transition-colors hover:border-ink lg:hidden"
          >
            <span aria-hidden className="menu-toggle-word text-[0.8125rem] font-medium tracking-[0.02em]">
              <span className="word-open">{props.menuCopy.open}</span>
              <span className="word-close">{props.menuCopy.close}</span>
            </span>
            <span aria-hidden className="menu-toggle-lines">
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>

      {/* ============ Phone menu ============
          Always in the page and animated both ways rather than mounted on
          demand (globals.css, "Phone menu"). Closed, it is visibility: hidden,
          so it is out of the tab order and the accessibility tree exactly as
          `hidden` would make it — and only once the closing has played. */}
      <div
        ref={menuRef}
        id="site-menu"
        data-open={open}
        className="site-menu tone-night grain lg:hidden"
        onClick={closeOnLink}
      >
        <div aria-hidden className="site-menu-glow" />

        <div className="site-menu-scroll">
          <div className="flex min-h-full flex-col">
            <nav aria-label="Mobile" className="container-page pb-4 pt-20">
              <p className="menu-fade eyebrow eyebrow-ruled" style={{ '--i': 0 } as CSSProperties}>
                {props.menuCopy.pages}
              </p>
              <ul className="mt-5 border-t border-[var(--hairline)]">
                {props.links.map((link, index) => {
                  const current = isCurrent(link.href);
                  return (
                    <li key={link.href} className="border-b border-[var(--hairline)]">
                      <Link
                        href={link.href}
                        aria-current={current ? 'page' : undefined}
                        className="menu-link group grid grid-cols-[2.4rem_1fr_auto] items-center gap-x-3 py-4"
                      >
                        <span aria-hidden className="menu-fade bar-no self-start pt-2" style={{ '--i': index } as CSSProperties}>
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="min-w-0">
                          <span className="menu-line">
                            <span
                              className="menu-rise font-[family-name:var(--font-display)] text-[clamp(2.05rem,1.55rem+2.4vw,2.8rem)] leading-[1.02] text-ink"
                              style={{ '--i': index } as CSSProperties}
                            >
                              {link.label}
                              {current && <span className="sr-only"> ({props.menuCopy.current})</span>}
                            </span>
                          </span>
                          {link.note && (
                            <span
                              className="menu-fade mt-1.5 block text-[0.875rem] leading-snug text-ink-3"
                              style={{ '--i': index + 1 } as CSSProperties}
                            >
                              {link.note}
                            </span>
                          )}
                        </span>
                        <span aria-hidden className="menu-arrow menu-fade text-lg text-accent" style={{ '--i': index + 1 } as CSSProperties}>
                          →
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {props.occasionLinks.length > 0 && (
                <div className="menu-fade mt-10" style={{ '--i': props.links.length + 1 } as CSSProperties}>
                  <p className="eyebrow">{props.menuCopy.occasions}</p>
                  <ul className="mt-4 flex flex-wrap gap-2.5">
                    {props.occasionLinks.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          aria-current={isCurrent(link.href) ? 'page' : undefined}
                          className="menu-chip"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* The small things, under one rule: the pages that are not
                  for every visitor, then the language. One divider instead of
                  a row of links floating between the chips and a second rule. */}
              <div
                className="menu-fade mt-10 border-t border-[var(--hairline)] pt-3"
                style={{ '--i': props.links.length + 2 } as CSSProperties}
              >
                {props.moreLinks.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-7 gap-y-1">
                    <p className="sr-only">{props.menuCopy.more}</p>
                    {props.moreLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        aria-current={isCurrent(link.href) ? 'page' : undefined}
                        className="tap-target link-line text-[0.9375rem] text-ink-2 transition-colors hover:text-ink aria-[current=page]:text-accent"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                )}
                <div className={cn('flex items-center justify-between gap-4', props.moreLinks.length > 0 ? 'mt-4' : 'mt-1')}>
                  <p className="text-[0.8125rem] text-ink-3">{props.menuCopy.language}</p>
                  <LanguageSwitcher locale={props.locale} slugPairs={props.slugPairs} variant="full" />
                </div>
              </div>
            </nav>

            {/* The way out of the menu that matters, pinned to the bottom of
                the screen while the links scroll under it: whatever the phone,
                the request is never below the fold. */}
            <div className="menu-dock menu-fade mt-auto pt-8" style={{ '--i': props.links.length + 3 } as CSSProperties}>
              <div className="container-page btn-stack">
                <Link
                  href={props.ctaHref}
                  className="btn btn-primary w-full"
                  data-track="quote"
                  data-track-location="menu"
                >
                  {props.ctaLongLabel}
                  <span aria-hidden className="arrow">
                    →
                  </span>
                </Link>
                {props.whatsappHref && (
                  <a
                    href={props.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp w-full"
                    data-track="whatsapp"
                    data-track-location="menu"
                  >
                    <WhatsAppIcon />
                    {props.whatsappLabel}
                  </a>
                )}
              </div>
              {props.availability && (
                <p className="container-page mt-3 text-center text-[0.8125rem] leading-snug text-ink-3">{props.availability}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
