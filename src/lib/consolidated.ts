/**
 * Landing pages folded into another page, and where their old addresses go.
 *
 * `/it/barman-a-domicilio-roma` answered the same search as the home page with
 * less to say, and the two split the signals for the site's main query; the
 * same for its English twin. They now redirect permanently, in one hop, to the
 * home of their language (docs/15-seo-audit-e-report.md, A7).
 *
 * Plain constants and no imports: next.config.ts reads this file to build its
 * redirects, and the config is compiled on its own, outside the app's aliases.
 * The sitemap and the language switcher read it too, so a landing listed here
 * is never advertised even if its row is switched back on in the panel.
 */
export const consolidatedLandings = [
  {
    /** `landing_pages.key` of the retired page. */
    key: 'barman-a-domicilio',
    it: { from: 'barman-a-domicilio-roma', to: '/it' },
    en: { from: 'private-bartender-rome', to: '/en' },
  },
] as const;

/**
 * Coded pages removed from the site, and where their addresses go: the gallery
 * (removed on 30 November 2026) showed temporary stock photographs only, and
 * the same mood is on the home page. Permanent, one hop, like the landings.
 */
export const retiredPages = [
  {
    key: 'gallery',
    it: { from: 'galleria', to: '/it' },
    en: { from: 'gallery', to: '/en' },
  },
] as const;

/** The landing slugs that only redirect now, both languages. */
export const consolidatedSlugs: ReadonlySet<string> = new Set(
  consolidatedLandings.flatMap((entry) => [entry.it.from, entry.en.from]),
);
