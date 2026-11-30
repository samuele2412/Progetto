import { Fragment } from 'react';
import { cn } from '@/lib/utils';

/**
 * The few drawn marks that are the brand's own, as inline SVG in
 * currentColor: no image, no request, and they follow the theme.
 * Their motion lives in globals.css ("Ribbon", "Seal") and is tied to the
 * reader's scroll, never to a timer.
 */

/** A four-pointed star, the separator of the ribbon. */
export function Spark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" />
    </svg>
  );
}

/**
 * The parties, set large in the italic and drifting with the scroll.
 * Decorative only (aria-hidden): the same pages are real links next to it.
 * The list is written twice so the line still runs to the edge once it has
 * drifted a quarter of its length.
 */
export function Ribbon({ words, className }: { words: string[]; className?: string }) {
  if (!words.length) return null;
  const run = [...words, ...words];
  return (
    <div aria-hidden className={cn('ribbon select-none', className)}>
      <div className="ribbon-track">
        {run.map((word, index) => (
          <Fragment key={index}>
            <span className="ribbon-word">{word}</span>
            <Spark className="ribbon-star" />
          </Fragment>
        ))}
      </div>
    </div>
  );
}

/**
 * A round stamp: a coupe drawn in one line, a ring of text round it.
 * `id` keeps the text path unique when two seals share a page.
 */
export function Seal({ text, id, className }: { text: string; id: string; className?: string }) {
  const pathId = `seal-path-${id}`;
  // The circumference of the text circle (r = 80): the line is stretched to
  // close the ring exactly, whatever the language.
  const circumference = Math.round(2 * Math.PI * 80);
  return (
    <div aria-hidden className={cn('seal', className)}>
      <svg viewBox="0 0 200 200" className="seal-ring overflow-visible">
        <defs>
          <path id={pathId} d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
        </defs>
        <circle cx="100" cy="100" r="97" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.55" />
        <text className="seal-text">
          <textPath href={`#${pathId}`} textLength={circumference} lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <svg viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeLinecap="round">
        <circle cx="100" cy="100" r="64" strokeWidth="0.6" opacity="0.55" />
        {/* The coupe: rim, bowl, a line of liquid, stem and foot. */}
        <g strokeWidth="1.1">
          <path d="M72 82h56" />
          <path d="M72 82c2 13 13 20 28 20s26-7 28-20" />
          <path d="M79 89c5 5 12 8 21 8" opacity="0.7" />
          <path d="M100 102v30" />
          <path d="M100 132c-8 0-15 2-17 5h34c-2-3-9-5-17-5Z" />
          <circle cx="114" cy="75" r="4.5" />
        </g>
      </svg>
    </div>
  );
}
