import type { MetadataRoute } from 'next';
import { getBuiltInPages, getPublishedPages } from '@/lib/cms';
import { locales, type Locale } from '@/lib/i18n';
import { getLandingPages, getPosts, getSettingsTimestamps } from '@/lib/queries';
import { codeRevision } from '@/lib/revisions';
import { path, routeSlugs, type RouteKey } from '@/lib/routes';
import { absoluteUrl, languageAlternates } from '@/lib/seo';

/** Pages that exist but are never meant for the index. */
const excluded: RouteKey[] = ['thanks', 'privacy', 'cookies'];

/**
 * The settings groups whose copy each coded page shows. The latest save among
 * them is the page's lastmod: a real date, written when the copy changed.
 *
 * Pages fed by tables without a timestamp (cocktails, questions) get
 * no lastmod at all. The previous fallback — the moment the server process
 * started — moved on every container restart while nothing on the page had
 * changed, which is how a crawler learns to ignore the field for the whole site.
 */
const feeds: Partial<Record<RouteKey, string[]>> = {
  home: ['hero', 'service', 'method', 'home', 'intro', 'homePhotos', 'about', 'seo'],
  packages: ['service'],
  about: ['about'],
  partners: ['partners'],
  request: ['requestForm', 'service'],
};

function latest(dates: (Date | null | undefined)[]): Date | undefined {
  const valid = dates.filter((date): date is Date => date instanceof Date && !Number.isNaN(date.getTime()));
  if (!valid.length) return undefined;
  return new Date(Math.max(...valid.map((date) => date.getTime())));
}

/**
 * Only canonical, indexable URLs that answer 200, each with the same language
 * alternates as its own <head> (languageAlternates: it, en, x-default).
 *
 * Left out: the thank-you and legal pages; any page marked "keep out of search
 * engines" or given a canonical elsewhere in the panel — a URL in the sitemap
 * that says noindex, or points away, is a contradictory signal.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [landings, posts, cmsPages, builtIn, settingsDates] = await Promise.all([
    getLandingPages(),
    getPosts(),
    getPublishedPages(),
    getBuiltInPages(),
    getSettingsTimestamps(),
  ]);
  const entries: MetadataRoute.Sitemap = [];

  const add = (pathsByLocale: Record<Locale, string>, lastModified?: Date) => {
    for (const locale of locales) {
      entries.push({
        url: absoluteUrl(pathsByLocale[locale]),
        ...(lastModified ? { lastModified } : {}),
        alternates: { languages: languageAlternates(pathsByLocale) },
      });
    }
  };

  const newestPost = latest(posts.flatMap((post) => [post.updatedAt, post.publishedAt]));

  for (const key of Object.keys(routeSlugs) as RouteKey[]) {
    if (excluded.includes(key)) continue;
    const row = builtIn.get(key);
    if (row?.noIndex || row?.canonicalUrl.trim()) continue;
    // The later of the last save in the panel and the last change made in
    // the code (src/lib/revisions.ts), for the pages that have either.
    const lastModified =
      key === 'journal'
        ? newestPost
        : latest([...(feeds[key] ?? []).map((group) => settingsDates.get(group)), codeRevision(key)]);
    add({ it: path(key, 'it'), en: path(key, 'en') }, lastModified);
  }

  for (const landing of landings) {
    add({ it: `/it/${landing.slugIt}`, en: `/en/${landing.slugEn}` }, landing.updatedAt);
  }

  // A page built in the panel can only be reached at a slug nothing else
  // answers first (the resolver tries the coded routes and the landings
  // before it), so one that collides is skipped rather than listed as a 404.
  const taken = new Set([
    ...Object.values(routeSlugs).flatMap((slugs) => [slugs.it, slugs.en]),
    ...landings.flatMap((landing) => [landing.slugIt, landing.slugEn]),
  ]);
  for (const page of cmsPages) {
    const content = page.publishedContent;
    if (!content || content.noIndex || content.canonicalUrl.trim()) continue;
    if (taken.has(page.slugIt) || taken.has(page.slugEn)) continue;
    add({ it: `/it/${page.slugIt}`, en: `/en/${page.slugEn}` }, page.publishedAt ?? undefined);
  }

  for (const post of posts) {
    add(
      {
        it: `/it/${routeSlugs.journal.it}/${post.slugIt}`,
        en: `/en/${routeSlugs.journal.en}/${post.slugEn}`,
      },
      latest([post.updatedAt, post.publishedAt]),
    );
  }

  return entries;
}

export const dynamic = 'force-dynamic';
