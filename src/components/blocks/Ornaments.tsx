import { cn } from '@/lib/utils';

/**
 * The few drawn marks that are the brand's own, as inline SVG in
 * currentColor: no image, no request, and they follow the theme. The seal's
 * motion lives in globals.css ("Seal") and is tied to the reader's scroll,
 * never to a timer. (The ribbon of party names that used to live here is now
 * a real slider: OccasionSlider.)
 */

/** A four-pointed star: the mark beside each party in the occasions slider. */
export function Spark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" />
    </svg>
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
