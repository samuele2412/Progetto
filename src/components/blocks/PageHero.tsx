import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { Media, mediaExists } from '@/components/Media';
import { cn, keepParts, typeset } from '@/lib/utils';

/**
 * The opening of every inner page: the eyebrow, the title, a sentence, under
 * a warm light from the top corner (.page-glow) — and, only when the file
 * really exists, a photograph beside the words from a laptop up, under them
 * on a phone.
 *
 * A page whose photo has not been taken yet simply has none: a placeholder in
 * the most visible spot of the page read as unfinished, and its caption
 * became the page's largest paint.
 */
export function PageHero({
  eyebrow,
  title,
  intro,
  imagePath,
  imageAlt = '',
  children,
  compact = false,
  variant = 'page',
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  imagePath?: string;
  /**
   * Empty by default: an opening picture is usually mood. A page that shows
   * a picture with something to say passes the words written for it.
   */
  imageAlt?: string;
  children?: ReactNode;
  compact?: boolean;
  /**
   * 'form': the opening of the request page, where the form is what the
   * visit is for. A smaller title and tighter spacing on a phone bring the
   * first question into the first screen.
   */
  variant?: 'page' | 'form';
}) {
  const form = variant === 'form';
  const hasImage = mediaExists(imagePath);

  return (
    <section className="page-glow border-b border-[var(--hairline)]">
      <div
        className={cn(
          'container-page',
          // The rhythm scale (globals.css): a page opens one block below the
          // header, and closes on a full section's space — the same half of the
          // distance every section on the home page leaves at its edge. The
          // form opens tighter on a phone, so its first question is on screen.
          form ? 'pb-8 pt-8 md:pb-block md:pt-block' : compact ? 'pb-block pt-block' : 'pb-section pt-block',
          hasImage && 'grid gap-y-block lg:grid-cols-12 lg:items-end lg:gap-x-gutter',
        )}
      >
        {/* The same opening as the home page, shorter: the eyebrow, then the
            title, then the intro settle in one after the other (CSS only,
            ending on the page as it would be without it). */}
        <div className={hasImage ? 'lg:col-span-7' : 'max-w-4xl'}>
          {eyebrow && (
            <p className="eyebrow eyebrow-ruled hero-in" style={{ '--d': '0.05s' } as CSSProperties}>
              {/* Broken at the dot on a phone, as on the home page: never
                  left to the width, which differs between the fallback face
                  and the real one (globals.css, "eyebrow-sep"). */}
              {eyebrow.split(' · ').map((part, index) => (
                <Fragment key={index}>
                  {index > 0 && <span className="eyebrow-sep"> · </span>}
                  {keepParts(part)}
                </Fragment>
              ))}
            </p>
          )}
          <h1
            className={cn(form ? 'display-2' : 'display-1', 'hero-rise', eyebrow && (form ? 'mt-4 md:mt-eyebrow' : 'mt-eyebrow'))}
            style={{ '--d': '0.05s' } as CSSProperties}
          >
            {typeset(title)}
          </h1>
          {intro && (
            <p className={cn('lede hero-in max-w-2xl', form ? 'hero-lede mt-4 md:mt-title' : 'mt-title')} style={{ '--d': '0.3s' } as CSSProperties}>
              {typeset(intro)}
            </p>
          )}
          {children}
        </div>
        {hasImage && (
          <div className="lg:col-span-5">
            {/* Landscape on a phone, where a tall picture would push the page
                a screen down; a print's proportions beside the title. */}
            <div className="frame aspect-[4/3] lg:aspect-[5/6]">
              <Media
                src={imagePath!}
                alt={imageAlt}
                priority
                sizes="(min-width: 1280px) 34vw, (min-width: 1024px) 38vw, 100vw"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
