import type { RouteKey } from './routes';

/**
 * The day the content of a coded page last changed in the code — a section
 * added or taken away, a new photograph, new links to other pages — as opposed
 * to the panel, whose saves the sitemap already reads from the settings'
 * timestamps. The sitemap's `lastmod` is the later of the two.
 *
 * Without it, the home page redrawn on 1 December 2026 (slider, sections taken
 * away, a new photograph) still said 29 November in the sitemap, the date of
 * the last save in the panel: a `lastmod` that does not follow the changes
 * teaches Google to ignore it for the whole site (docs/20, I2).
 *
 * Move a page's date when a deploy changes what the page says or shows, not
 * for markup a reader would not notice. Only pages that already have a
 * `lastmod` from the panel are listed: the cocktail list and the questions are
 * edited in tables without a timestamp, and a code date alone would go stale
 * at their first edit (see src/app/sitemap.ts).
 */
export const codeRevisions: Partial<Record<RouteKey, string>> = {
  // The slider of the parties, the sections taken away, the service photograph.
  home: '2026-12-01',
  // The new photograph at the opening, the new title (docs/20, I6).
  packages: '2026-12-01',
  // «Le feste che seguo», the links to the five parties.
  about: '2026-12-01',
  // The links to the service and the parties, the address as a link.
  partners: '2026-12-01',
};

/** The revision date of a coded page, as a Date (midnight UTC), if it has one. */
export function codeRevision(key: RouteKey): Date | undefined {
  const day = codeRevisions[key];
  return day ? new Date(`${day}T00:00:00.000Z`) : undefined;
}
