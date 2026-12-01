'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { Spark } from '@/components/blocks/Ornaments';

export type OccasionSlide = { label: string; href: string };

/**
 * How long the strip rests on each position before it moves on by itself:
 * long enough to read a name and decide. The one number to change for a
 * faster or slower slider.
 */
const AUTOPLAY_MS = 5000;

/**
 * The parties, as a slider at the top of the home's occasions band — the
 * ribbon it replaces had the same names in the same large italic, but ran
 * them off the edges of the screen and could not be held still.
 *
 * Every name is whole on screen: a slide is a whole share of the width (one
 * on a phone, two from 640px), a long name goes on two lines inside its
 * slide, and the strip always comes to rest on a slide's edge (`scroll-snap`).
 * Moving it is the platform's own scrolling — a swipe on a phone, a trackpad,
 * the arrow buttons, Tab through the links — so it needs no gesture code and
 * works before JavaScript arrives. Each name opens its party page.
 *
 * It also moves on by itself (since 1 December 2026, on request): one slide
 * every five seconds, and from the last back to the first. Content that moves
 * by itself must be possible to stop (WCAG 2.2.2) and must not move under the
 * reader, so the strip holds still while the pointer is over it, while a
 * finger is on it, while keyboard focus is in it, while it is off screen or
 * the tab is in the background — and never moves by itself with the system's
 * "reduce motion" on (the stylesheet hides the pause button there too). The
 * pause button stops it until it is pressed again. Any movement — a swipe, an
 * arrow, a link reached with Tab — starts the five seconds again.
 */
export function OccasionSlider({
  slides,
  label,
  previousLabel,
  nextLabel,
  pauseLabel,
  playLabel,
  className,
}: {
  slides: OccasionSlide[];
  /** Names the navigation landmark, e.g. "Le occasioni". */
  label: string;
  previousLabel: string;
  nextLabel: string;
  /** The rotation button's name while the strip moves by itself, and while it is stopped. */
  pauseLabel: string;
  playLabel: string;
  className?: string;
}) {
  const root = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLUListElement>(null);
  // Until measured, the line under the strip takes its width from the CSS
  // (slides on screen ÷ slides): no jump when the script arrives.
  const [position, setPosition] = useState<{
    start: number;
    size: number;
    atStart: boolean;
    atEnd: boolean;
    scrollable: boolean;
  } | null>(null);

  // The visitor's choice, from the button: on until they stop it.
  const [playing, setPlaying] = useState(true);
  // The reasons to hold still for now. `reduced` starts true, so nothing moves
  // before the script has read the system's setting.
  const [reduced, setReduced] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  // Where the strip is, read from the scroller itself after each frame of
  // scrolling (and after a resize): the first visible share and how much of
  // the whole is on screen, for the line under it and the two arrows.
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const max = element.scrollWidth - element.clientWidth;
      const left = Math.max(0, Math.min(element.scrollLeft, max));
      setPosition({
        start: element.scrollWidth ? left / element.scrollWidth : 0,
        size: element.scrollWidth ? element.clientWidth / element.scrollWidth : 1,
        atStart: left <= 2,
        atEnd: left >= max - 2,
        scrollable: max > 2,
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    element.addEventListener('scroll', schedule, { passive: true });
    const resize = new ResizeObserver(schedule);
    resize.observe(element);
    return () => {
      element.removeEventListener('scroll', schedule);
      resize.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // The system's "reduce motion", the strip on screen (at least half of it)
  // and the tab in front: the conditions the browser knows about.
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const readMotion = () => setReduced(media.matches);
    readMotion();
    media.addEventListener('change', readMotion);

    const element = root.current;
    const observer = element
      ? new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.5 })
      : null;
    if (element && observer) observer.observe(element);

    const readVisibility = () => setPageVisible(document.visibilityState === 'visible');
    readVisibility();
    document.addEventListener('visibilitychange', readVisibility);

    return () => {
      media.removeEventListener('change', readMotion);
      observer?.disconnect();
      document.removeEventListener('visibilitychange', readVisibility);
    };
  }, []);

  // One slide at a time: the distance from one slide's edge to the next.
  const go = useCallback((direction: 1 | -1) => {
    const element = viewport.current;
    if (!element) return;
    const items = element.querySelectorAll<HTMLElement>('[data-slide]');
    const step = items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : element.clientWidth;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollBy({ left: direction * step, behavior: reduce ? 'auto' : 'smooth' });
  }, []);

  const moving =
    playing && !reduced && !hovered && !focused && !touched && onScreen && pageVisible && Boolean(position?.scrollable);

  // The next step, five seconds after the strip last came to rest: every
  // frame of a movement (a swipe, an arrow, this timer's own step) changes
  // `position.start` and starts the count again. From the last position it
  // goes back to the first.
  const start = position?.start;
  const atEnd = position?.atEnd;
  useEffect(() => {
    if (!moving) return;
    const timer = window.setTimeout(() => {
      const element = viewport.current;
      if (!element) return;
      if (atEnd) element.scrollTo({ left: 0, behavior: 'smooth' });
      else go(1);
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [moving, start, atEnd, go]);

  if (!slides.length) return null;

  return (
    <nav
      ref={root}
      aria-label={label}
      className={className}
      data-scrollable={position ? position.scrollable : undefined}
      style={{ '--count': slides.length } as CSSProperties}
      // A mouse over the strip holds it; a finger on it too. A touch screen
      // sends pointer events as well, but a "hover" that never ends is not
      // one: only the mouse counts here.
      onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={(event) => event.pointerType === 'mouse' && setHovered(false)}
      onTouchStart={() => setTouched(true)}
      onTouchEnd={() => setTouched(false)}
      onTouchCancel={() => setTouched(false)}
      // Keyboard focus inside holds it (a click on an arrow does not: the
      // button takes focus, but not a visible one).
      onFocus={(event) => setFocused(event.target.matches(':focus-visible'))}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div className="container-page">
        {/* The list is the scroller itself: the room left after the last
            slide (globals.css, --focus-room) then counts in its scroll width
            in every browser, and the last slide comes to rest on the column's
            edge like the others. */}
        <ul ref={viewport} className="slider-viewport">
          {slides.map((slide) => (
            <li key={slide.href} className="slider-slide" data-slide>
              <Link href={slide.href} className="slider-link group">
                {/* The number and the arrow are drawn by the stylesheet
                    (globals.css, "Occasions slider"): written here they were
                    part of the link's text, and every party page was linked
                    from the home as «N° 01→Feste private» (docs/20, I3). */}
                <span aria-hidden className="slider-meta">
                  <Spark className="slider-star" />
                </span>
                <span className="slider-word">{slide.label}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="slider-controls">
          <span aria-hidden className="slider-progress">
            <span
              className="slider-progress-thumb"
              style={position ? ({ '--start': position.start, '--size': position.size } as CSSProperties) : undefined}
            />
          </span>
          {/* Stop and start the movement: the same circle as the arrows, its
              name saying what a press will do (as in the WAI carousel
              pattern). */}
          <button
            type="button"
            className="slider-button slider-autoplay"
            onClick={() => setPlaying((value) => !value)}
            aria-label={playing ? pauseLabel : playLabel}
          >
            {playing ? (
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                <path d="M5.5 3.5v9M10.5 3.5v9" strokeLinecap="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                <path d="M5 3.2v9.6L12.5 8 5 3.2Z" strokeLinejoin="round" />
              </svg>
            )}
          </button>
          <button
            type="button"
            className="slider-button"
            onClick={() => go(-1)}
            disabled={position ? position.atStart : true}
            aria-label={previousLabel}
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M13.5 8h-11M7 3.5 2.5 8 7 12.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            className="slider-button"
            onClick={() => go(1)}
            disabled={position ? position.atEnd : false}
            aria-label={nextLabel}
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
}
