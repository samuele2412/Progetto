'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { Spark } from '@/components/blocks/Ornaments';

export type OccasionSlide = { label: string; href: string };

/**
 * The parties, as a slider at the top of the home's occasions band — the
 * ribbon it replaces had the same names in the same large italic, but ran
 * them off the edges of the screen and could not be held still.
 *
 * Every name is whole on screen: a slide is a whole share of the width (one
 * on a phone, two from 640px, three from 1024px), a long name goes on two
 * lines inside its slide, and the strip always comes to rest on a slide's
 * edge (`scroll-snap`). Moving it is the platform's own scrolling — a swipe on
 * a phone, a trackpad, the arrow buttons, Tab through the links — so it needs
 * no gesture code and works before JavaScript arrives; the script only drives
 * the arrows and the thin line that shows where the strip is. It never moves
 * on its own. Each name opens its party page.
 */
export function OccasionSlider({
  slides,
  label,
  previousLabel,
  nextLabel,
  className,
}: {
  slides: OccasionSlide[];
  /** Names the navigation landmark, e.g. "Le occasioni". */
  label: string;
  previousLabel: string;
  nextLabel: string;
  className?: string;
}) {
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

  // One slide at a time: the distance from one slide's edge to the next.
  const go = useCallback((direction: 1 | -1) => {
    const element = viewport.current;
    if (!element) return;
    const items = element.querySelectorAll<HTMLElement>('[data-slide]');
    const step = items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : element.clientWidth;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollBy({ left: direction * step, behavior: reduce ? 'auto' : 'smooth' });
  }, []);

  if (!slides.length) return null;

  return (
    <nav
      aria-label={label}
      className={className}
      data-scrollable={position ? position.scrollable : undefined}
      style={{ '--count': slides.length } as CSSProperties}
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
