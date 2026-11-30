import 'server-only';
import { cache } from 'react';
import { and, asc, desc, eq, like, notInArray, or } from 'drizzle-orm';
import { db } from '@/db';
import {
  addons,
  cocktails,
  eventTypes,
  faqs,
  galleryItems,
  landingPages,
  mediaAssets,
  packages,
  posts,
  settings,
  testimonials,
} from '@/db/schema';
import { consolidatedLandings } from './consolidated';
import type { Locale } from './i18n';

/**
 * Read helpers for the public site.
 *
 * Every one is wrapped in React's `cache()`, which memoises per request: the
 * layout, the shell and the page component all ask for the settings and the
 * navigation, and without this each ask was its own round trip (27 queries to
 * render the home page). Deduplication happens inside one request only —
 * nothing is shared between visitors, so edits from the panel still appear
 * immediately.
 *
 * Each helper also tolerates an unreachable database by returning an empty
 * list: a partially populated page beats a 500.
 */
async function safe<T>(run: () => Promise<T[]>, label: string): Promise<T[]> {
  try {
    return await run();
  } catch (error) {
    // Deliberately not the driver's message: it embeds the full statement and
    // its bound parameters, which for the admin search means logging whatever
    // was typed — a client's name or email. The label locates it just as well.
    const cause = error instanceof Error ? error.name : 'unknown error';
    console.error(`[queries] ${label} failed: ${cause}`);
    return [];
  }
}

export const getPackages = cache(() =>
  safe(
    () => db.select().from(packages).where(eq(packages.active, true)).orderBy(asc(packages.position)),
    'packages',
  ),
);

export const getAddons = cache(() =>
  safe(() => db.select().from(addons).where(eq(addons.active, true)).orderBy(asc(addons.position)), 'addons'),
);

export const getCocktails = cache(() =>
  safe(
    () =>
      db
        .select()
        .from(cocktails)
        .where(eq(cocktails.active, true))
        .orderBy(asc(cocktails.position), asc(cocktails.name)),
    'cocktails',
  ),
);

export const getFeaturedCocktails = cache(() =>
  safe(
    () =>
      db
        .select()
        .from(cocktails)
        .where(and(eq(cocktails.active, true), eq(cocktails.featured, true)))
        .orderBy(asc(cocktails.position)),
    'featured cocktails',
  ),
);

export const getEventTypes = cache(() =>
  safe(
    () => db.select().from(eventTypes).where(eq(eventTypes.active, true)).orderBy(asc(eventTypes.position)),
    'event types',
  ),
);

/** Every active question, for the FAQ page that groups them by topic. */
export const getAllFaqs = cache(() =>
  safe(
    () => db.select().from(faqs).where(eq(faqs.active, true)).orderBy(asc(faqs.position), asc(faqs.id)),
    'all faqs',
  ),
);

export const getFaqs = cache((topic = 'general') =>
  safe(
    () =>
      db
        .select()
        .from(faqs)
        .where(and(eq(faqs.active, true), eq(faqs.topic, topic)))
        .orderBy(asc(faqs.position)),
    'faqs',
  ),
);

export const getTestimonials = cache(() =>
  safe(
    () => db.select().from(testimonials).where(eq(testimonials.active, true)).orderBy(asc(testimonials.position)),
    'testimonials',
  ),
);

export const getGalleryItems = cache(() =>
  safe(
    () => db.select().from(galleryItems).where(eq(galleryItems.active, true)).orderBy(asc(galleryItems.position)),
    'gallery',
  ),
);

/**
 * Landings folded into another page (src/lib/consolidated.ts) are left out of
 * every list even if their row is switched back on: their address redirects
 * now, and a link or a sitemap entry pointing at a redirect wastes a crawl.
 */
const retiredLandingKeys = consolidatedLandings.map((entry) => entry.key);

export const getLandingPages = cache(() =>
  safe(
    () =>
      db
        .select()
        .from(landingPages)
        .where(and(eq(landingPages.active, true), notInArray(landingPages.key, retiredLandingKeys)))
        .orderBy(asc(landingPages.position)),
    'landing pages',
  ),
);

export const getNavigationLandings = cache(() =>
  safe(
    () =>
      db
        .select()
        .from(landingPages)
        .where(
          and(
            eq(landingPages.active, true),
            eq(landingPages.inNavigation, true),
            notInArray(landingPages.key, retiredLandingKeys),
          ),
        )
        .orderBy(asc(landingPages.position)),
    'navigation landings',
  ),
);

export const getPosts = cache(() =>
  safe(() => db.select().from(posts).where(eq(posts.published, true)).orderBy(desc(posts.publishedAt)), 'posts'),
);

/**
 * Paths of the photographs in the media library that are the owner's own: an
 * upload not marked as a temporary stand-in. The structured data names a
 * picture as the business's or his only from this set, so a stock photo is
 * never presented to Google as one of his events.
 */
export const getRealPhotoPaths = cache(async (): Promise<Set<string>> => {
  const rows = await safe(
    () =>
      db
        .select({ path: mediaAssets.path })
        .from(mediaAssets)
        .where(and(eq(mediaAssets.isTemporary, false), like(mediaAssets.path, '/uploads/%'))),
    'real photos',
  );
  return new Set(rows.map((row) => row.path));
});

/**
 * When each settings group was last written, by key. A group exists in the
 * table only once it has been saved from the panel (or by a content update),
 * which is exactly when the pages it feeds changed.
 */
export const getSettingsTimestamps = cache(async (): Promise<Map<string, Date>> => {
  const rows = await safe(
    () => db.select({ key: settings.key, updatedAt: settings.updatedAt }).from(settings),
    'settings timestamps',
  );
  return new Map(rows.map((row) => [row.key, row.updatedAt]));
});

/** Matched against either locale's slug: the same page answers both addresses. */
export const getLandingBySlug = cache(async (slug: string) => {
  const rows = await safe(
    () =>
      db
        .select()
        .from(landingPages)
        .where(and(eq(landingPages.active, true), or(eq(landingPages.slugIt, slug), eq(landingPages.slugEn, slug))))
        .limit(1),
    'landing by slug',
  );
  return rows[0] ?? null;
});

export const getPostBySlug = cache(async (slug: string) => {
  const rows = await safe(
    () =>
      db
        .select()
        .from(posts)
        .where(and(eq(posts.published, true), or(eq(posts.slugIt, slug), eq(posts.slugEn, slug))))
        .limit(1),
    'post by slug',
  );
  return rows[0] ?? null;
});

/** The slug of a landing page or post in the *other* language, for hreflang. */
export function slugFor(entity: { slugIt: string; slugEn: string }, locale: Locale): string {
  return locale === 'en' ? entity.slugEn : entity.slugIt;
}

/**
 * The alternative text the media library holds for a path, in the reader's
 * language, or '' when the picture is not in the library. Pages that show a
 * picture chosen by another record (a party page borrowing its event type's
 * photo) describe it with the words written for that picture, never with the
 * page's own title, which would claim the photograph shows the party.
 */
export const getMediaAlt = cache(async (src: string, locale: Locale): Promise<string> => {
  if (!src) return '';
  const rows = await safe(
    () => db.select({ alt: mediaAssets.alt }).from(mediaAssets).where(eq(mediaAssets.path, src)).limit(1),
    'media alt',
  );
  const alt = rows[0]?.alt;
  return alt ? alt[locale] || alt.it || '' : '';
});

/** One event type by slug, active or not; null when there is none. */
export const getEventTypeBySlug = cache(async (slug: string) => {
  if (!slug) return null;
  const rows = await safe(() => db.select().from(eventTypes).where(eq(eventTypes.slug, slug)).limit(1), 'event type');
  return rows[0] ?? null;
});
