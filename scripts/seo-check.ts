/**
 * Permanent SEO check for the public site — read-only, GET requests only.
 *
 *   BASE_URL=http://localhost:3000 npm run seo:check
 *   BASE_URL=https://cordiale.susyy.org npm run seo:check
 *
 * It reads the sitemap and, for every URL in it, fetches the page as Googlebot
 * smartphone and checks what docs/15-seo-audit-e-report.md asks of an
 * indexable page:
 *
 *   - status 200, no noindex (meta robots or X-Robots-Tag);
 *   - exactly one H1;
 *   - title and description present, in the <head>, unique across the site and
 *     within length (title ≤ 60 characters, description 120–155);
 *   - a canonical that is absolute and points to the URL itself;
 *   - hreflang it / en / x-default, reciprocal, the same as in the sitemap;
 *   - JSON-LD that parses, with the types expected for that kind of page,
 *     every @id reference resolved in the page, no placeholder value, no
 *     rating or review markup, and no FAQ question marked twice on the site;
 *   - no visible placeholder (…_HERE) in the page;
 *   - clean UTF-8: the charset declared in the Content-Type header and in a
 *     <meta charset> within the first 1024 bytes, no replacement character,
 *     and none of the sequences UTF-8 leaves when it is read as Windows-1252
 *     («Ã¨» for «è», «â€™» for «’», «Â·» for «·», «â†’» for «→») — the trace of
 *     a text pasted or saved from a program that got the encoding wrong;
 *   - no address rewritten by Cloudflare's Email Address Obfuscation, whose
 *     decoding script the CSP blocks (every address the site prints sits in
 *     <EmailOff>, which Cloudflare skips — one found rewritten is a new one
 *     printed without it);
 *   - internal links that answer 200 (no redirect, no 404);
 *   - images with an alt attribute (empty is fine for decoration).
 *
 * And, once for the site: the retired addresses redirect in one hop (301/308)
 * to a page that answers 200; an address that does not exist answers 404 with
 * noindex and no canonical; robots.txt names the right sitemap.
 *
 * The page URLs in the sitemap carry the public origin (SITE_URL of the
 * server); they are fetched through BASE_URL, so a local server started with
 * SITE_URL=https://cordiale.susyy.org can be checked as production would be.
 * Exit code 1 if anything fails. Set SEO_CHECK_UA to use another user agent
 * (for instance if a firewall challenges a non-Google "Googlebot").
 */
import { consolidatedLandings, retiredPages } from '../src/lib/consolidated';
import { routeSlugs } from '../src/lib/routes';

const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const UA =
  process.env.SEO_CHECK_UA ||
  'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const CONCURRENCY = 4;
const TITLE_MAX = 60;
const DESCRIPTION_MIN = 120;
const DESCRIPTION_MAX = 155;

type Json = Record<string, unknown>;
type Problem = { url: string; message: string };

const errors: Problem[] = [];
const notes: Problem[] = [];
const fail = (url: string, message: string) => errors.push({ url, message });
const note = (url: string, message: string) => notes.push({ url, message });

/* -------------------------------------------------------------------------- */
/* Fetching                                                                   */
/* -------------------------------------------------------------------------- */

async function get(url: string): Promise<{ status: number; headers: Headers; body: string }> {
  const response = await fetch(url, { headers: { 'user-agent': UA, accept: 'text/html,*/*' }, redirect: 'manual' });
  const body = await response.text();
  return { status: response.status, headers: response.headers, body };
}

/** Runs `task` over `items`, a few at a time: polite to a small production server. */
async function pool<T>(items: T[], task: (item: T) => Promise<void>) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (queue.length) await task(queue.shift() as T);
    }),
  );
}

/* -------------------------------------------------------------------------- */
/* HTML, by hand: the markup is ours and regular, and no dependency is needed */
/* -------------------------------------------------------------------------- */

function decode(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;| /g, ' ');
}

function attr(tag: string, name: string): string | undefined {
  const match = tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'));
  return match ? decode(match[1]) : undefined;
}

function textOf(html: string): string {
  return decode(html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

type Page = {
  head: string;
  body: string;
  tags: { meta: string[]; link: string[]; a: string[]; img: string[] };
};

function parse(html: string): Page {
  const end = html.indexOf('</head>');
  const head = end > 0 ? html.slice(0, end) : '';
  const body = end > 0 ? html.slice(end) : html;
  const all = (name: string) => [...html.matchAll(new RegExp(`<${name}\\s[^>]*>`, 'gi'))].map((m) => m[0]);
  return { head, body, tags: { meta: all('meta'), link: all('link'), a: all('a'), img: all('img') } };
}

/* -------------------------------------------------------------------------- */
/* Sitemap                                                                    */
/* -------------------------------------------------------------------------- */

type Entry = { loc: string; languages: Record<string, string> };

function readSitemap(xml: string): Entry[] {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => {
    const block = match[1];
    const loc = decode((block.match(/<loc>([^<]+)<\/loc>/) ?? [])[1] ?? '');
    const languages: Record<string, string> = {};
    for (const link of block.matchAll(/<xhtml:link[^>]*hreflang="([^"]+)"[^>]*href="([^"]+)"/g)) {
      languages[link[1]] = decode(link[2]);
    }
    return { loc, languages };
  });
}

/* -------------------------------------------------------------------------- */
/* Page kinds and the structured data each one should carry                   */
/* -------------------------------------------------------------------------- */

const SITE_WIDE = ['WebSite', 'LocalBusiness', 'Person'];

function expectedTypes(pathname: string): string[] {
  const [locale, first, second] = pathname.split('/').filter(Boolean) as [('it' | 'en')?, string?, string?];
  if (!locale) return SITE_WIDE;
  if (!first) return [...SITE_WIDE, 'Service'];
  if (second && first === routeSlugs.journal[locale]) return [...SITE_WIDE, 'BlogPosting', 'BreadcrumbList'];
  const route = (Object.keys(routeSlugs) as (keyof typeof routeSlugs)[]).find((key) => routeSlugs[key][locale] === first);
  if (route === 'packages') return [...SITE_WIDE, 'Service', 'BreadcrumbList'];
  if (route === 'about') return [...SITE_WIDE, 'AboutPage', 'BreadcrumbList'];
  if (route === 'faq') return [...SITE_WIDE, 'FAQPage', 'BreadcrumbList'];
  if (route) return [...SITE_WIDE, 'BreadcrumbList'];
  // A landing page or a page built in the panel; landings also carry a Service.
  return [...SITE_WIDE, 'BreadcrumbList'];
}

function walk(node: unknown, visit: (object: Json) => void) {
  if (Array.isArray(node)) return node.forEach((item) => walk(item, visit));
  if (node && typeof node === 'object') {
    visit(node as Json);
    for (const value of Object.values(node as Json)) walk(value, visit);
  }
}

const faqOwners = new Map<string, string[]>();

function checkJsonLd(url: string, html: string) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  const types = new Set<string>();
  const defined = new Set<string>();
  const referenced = new Set<string>();
  for (const raw of blocks) {
    let data: unknown;
    try {
      data = JSON.parse(raw);
    } catch (error) {
      fail(url, `JSON-LD non valido: ${error instanceof Error ? error.message : error}`);
      continue;
    }
    if (/_HERE\b/.test(raw)) fail(url, 'JSON-LD con un valore segnaposto (…_HERE)');
    walk(data, (object) => {
      const type = object['@type'];
      for (const value of Array.isArray(type) ? type : type ? [type] : []) types.add(String(value));
      const id = object['@id'];
      if (typeof id === 'string') (Object.keys(object).length > 1 ? defined : referenced).add(id);
      if (object['@type'] === 'FAQPage') {
        for (const question of (object.mainEntity as Json[] | undefined) ?? []) {
          const name = String(question.name ?? '');
          faqOwners.set(name, [...(faqOwners.get(name) ?? []), url]);
        }
      }
    });
  }
  const pathname = new URL(url).pathname;
  for (const type of expectedTypes(pathname)) if (!types.has(type)) fail(url, `JSON-LD: manca ${type}`);
  for (const forbidden of ['AggregateRating', 'Review', 'BarOrPub']) {
    if (types.has(forbidden)) fail(url, `JSON-LD: ${forbidden} non va usato`);
  }
  for (const id of referenced) if (!defined.has(id)) fail(url, `JSON-LD: @id ${id} non definito nella pagina`);
}

/* -------------------------------------------------------------------------- */
/* One page                                                                   */
/* -------------------------------------------------------------------------- */

const titles = new Map<string, string[]>();
const descriptions = new Map<string, string[]>();
const internalLinks = new Map<string, Set<string>>();
/** Pages whose e-mail address Cloudflare has rewritten (Scrape Shield). */
const obfuscatedEmail: string[] = [];

/**
 * What UTF-8 turns into when something reads it as Windows-1252: the lead
 * byte of «à è é ì ò ù · ° « »» becomes «Ã» or «Â» followed by a symbol, and the
 * three bytes of «’ “ ” — … €» and of the arrows start «â€», «â‚» or «â†».
 * None of these pairs occurs in Italian or English as written.
 */
const MOJIBAKE = /[ÃÂ][ -¿]|â€|â‚¬|â†/;

/** `fetch` decodes the body as UTF-8: bytes that are not UTF-8 come back as U+FFFD. */
function checkEncoding(url: string, contentType: string, html: string, text: string) {
  if (!/charset=utf-8/i.test(contentType)) fail(url, `Content-Type senza charset=utf-8: «${contentType}»`);
  const sniffed = html.slice(0, 1024);
  if (!/<meta\s+charset=["']?utf-8/i.test(sniffed)) fail(url, '<meta charset="utf-8"> assente dai primi 1024 byte');
  if (html.includes('�')) fail(url, 'byte non UTF-8 nella risposta (carattere di sostituzione U+FFFD)');
  const broken = text.match(new RegExp(`.{0,24}(?:${MOJIBAKE.source}).{0,24}`));
  if (broken) fail(url, `caratteri corrotti (UTF-8 letto come Windows-1252): «…${broken[0].trim()}…»`);
}

async function checkPage(entry: Entry, siteOrigin: string) {
  const url = entry.loc;
  const fetchUrl = url.replace(siteOrigin, BASE_URL);
  let response: Awaited<ReturnType<typeof get>>;
  try {
    response = await get(fetchUrl);
  } catch (error) {
    fail(url, `richiesta fallita: ${error instanceof Error ? error.message : error}`);
    return;
  }
  if (response.status !== 200) {
    fail(url, `stato ${response.status}${response.headers.get('location') ? ` → ${response.headers.get('location')}` : ''}`);
    return;
  }
  const html = response.body;
  const page = parse(html);
  const metaBy = (key: string, value: string) =>
    page.tags.meta.filter((tag) => (attr(tag, key) ?? '').toLowerCase() === value).map((tag) => attr(tag, 'content') ?? '');

  // Robots
  const robots = [...metaBy('name', 'robots'), response.headers.get('x-robots-tag') ?? ''].join(' ');
  if (/noindex/i.test(robots)) fail(url, 'in sitemap ma noindex');

  // H1
  const h1 = (html.match(/<h1[\s>]/gi) ?? []).length;
  if (h1 !== 1) fail(url, `${h1} H1 (ne serve uno)`);

  // Title and description, in the head
  const title = textOf((page.head.match(/<title[^>]*>([\s\S]*?)<\/title>/i) ?? [])[1] ?? '');
  const description = (page.head.match(/<meta name="description" content="([^"]*)"/i) ?? [])[1];
  if (!title) fail(url, 'title assente dal <head>');
  else {
    if (title.length > TITLE_MAX) fail(url, `title di ${title.length} caratteri (massimo ${TITLE_MAX}): «${title}»`);
    titles.set(title, [...(titles.get(title) ?? []), url]);
  }
  if (description === undefined) fail(url, 'meta description assente dal <head>');
  else {
    const text = decode(description);
    if (text.length < DESCRIPTION_MIN || text.length > DESCRIPTION_MAX) {
      fail(url, `description di ${text.length} caratteri (${DESCRIPTION_MIN}–${DESCRIPTION_MAX})`);
    }
    descriptions.set(text, [...(descriptions.get(text) ?? []), url]);
  }

  // Canonical
  const canonicals = page.tags.link.filter((tag) => /rel="canonical"/i.test(tag)).map((tag) => attr(tag, 'href') ?? '');
  if (canonicals.length !== 1) fail(url, `${canonicals.length} canonical (ne serve uno)`);
  else if (canonicals[0] !== url) fail(url, `canonical ${canonicals[0]} invece di sé stessa`);
  if (!page.head.includes('rel="canonical"')) fail(url, 'canonical fuori dal <head>');

  // hreflang: it, en, x-default, as in the sitemap, and reciprocal (checked below)
  const alternates: Record<string, string> = {};
  for (const tag of page.tags.link.filter((t) => /rel="alternate"/i.test(t) && /hreflang=/i.test(t))) {
    alternates[(attr(tag, 'hreflang') ?? attr(tag, 'hrefLang') ?? '').toLowerCase()] = attr(tag, 'href') ?? '';
  }
  const expected = ['it', 'en', 'x-default'];
  const found = Object.keys(alternates).sort();
  if (found.join() !== [...expected].sort().join()) fail(url, `hreflang ${found.join(', ') || 'assenti'} (servono it, en, x-default)`);
  for (const code of expected) {
    if (alternates[code] && entry.languages[code] && alternates[code] !== entry.languages[code]) {
      fail(url, `hreflang ${code}: HTML ${alternates[code]}, sitemap ${entry.languages[code]}`);
    }
    if (!entry.languages[code]) fail(url, `sitemap: manca hreflang ${code}`);
  }
  const ownCode = new URL(url).pathname.split('/')[1];
  if (alternates[ownCode] !== url) fail(url, `hreflang ${ownCode} non punta alla pagina stessa`);
  pageAlternates.set(url, alternates);

  // Structured data
  checkJsonLd(url, html);

  // Placeholders on screen
  const visible = textOf(page.body);
  const placeholder = visible.match(/\b[A-Z][A-Z_]+_HERE\b/);
  if (placeholder) fail(url, `segnaposto visibile: ${placeholder[0]}`);

  // Encoding
  checkEncoding(url, response.headers.get('content-type') ?? '', html, `${title} ${description ?? ''} ${visible}`);

  // Cloudflare's Email Address Obfuscation rewrites every address in the HTML
  // and injects a script to put it back (reported once for the site, below).
  if (html.includes('data-cfemail')) obfuscatedEmail.push(url);

  // Images
  for (const tag of page.tags.img) if (attr(tag, 'alt') === undefined) fail(url, `immagine senza alt: ${attr(tag, 'src')}`);

  // Internal links, checked once each at the end
  for (const tag of page.tags.a) {
    const href = attr(tag, 'href');
    if (!href) continue;
    let target: URL;
    try {
      target = new URL(href, url);
    } catch {
      continue;
    }
    if (target.origin !== siteOrigin && target.origin !== BASE_URL) continue;
    // Cloudflare's own paths, not the site's: reported once, below, by name.
    if (target.pathname.startsWith('/cdn-cgi/')) continue;
    target.hash = '';
    const key = target.pathname + target.search;
    if (!internalLinks.has(key)) internalLinks.set(key, new Set());
    internalLinks.get(key)!.add(url);
  }
}

const pageAlternates = new Map<string, Record<string, string>>();

/* -------------------------------------------------------------------------- */
/* Site-wide                                                                  */
/* -------------------------------------------------------------------------- */

async function checkSite(siteOrigin: string) {
  // robots.txt
  const robots = await get(`${BASE_URL}/robots.txt`);
  if (robots.status !== 200) fail('/robots.txt', `stato ${robots.status}`);
  else {
    if (!robots.body.includes(`Sitemap: ${siteOrigin}/sitemap.xml`)) {
      fail('/robots.txt', `non indica ${siteOrigin}/sitemap.xml`);
    }
    if (/^Disallow:\s*\/\s*$/m.test(robots.body)) {
      if (siteOrigin.includes('localhost')) note('/robots.txt', 'blocca tutto: normale con SITE_URL locale');
      else fail('/robots.txt', 'Disallow: / su un sito pubblico');
    }
    if (/^Host:/im.test(robots.body)) fail('/robots.txt', 'contiene ancora Host:');
  }

  // Retired addresses (folded landings, removed pages): one hop, to a page
  // that answers 200
  for (const entry of [...consolidatedLandings, ...retiredPages]) {
    for (const locale of ['it', 'en'] as const) {
      const from = `/${locale}/${entry[locale].from}`;
      const first = await get(`${BASE_URL}${from}`);
      const location = first.headers.get('location');
      if (![301, 308].includes(first.status) || !location) {
        fail(from, `atteso 301/308, ricevuto ${first.status}`);
        continue;
      }
      const target = new URL(location, BASE_URL);
      if (target.pathname !== entry[locale].to) fail(from, `reindirizza a ${target.pathname} invece di ${entry[locale].to}`);
      const second = await get(`${BASE_URL}${target.pathname}${target.search}`);
      if (second.status !== 200) fail(from, `la destinazione risponde ${second.status}: più di un salto o errore`);
    }
  }

  // A page that does not exist
  const missing = `/it/seo-check-pagina-inesistente-${Date.now()}`;
  const notFound = await get(`${BASE_URL}${missing}`);
  if (notFound.status !== 404) fail(missing, `atteso 404, ricevuto ${notFound.status}`);
  if (!/<meta name="robots" content="[^"]*noindex/i.test(notFound.body)) fail(missing, 'la 404 non ha noindex');
  if (/<link rel="canonical"/i.test(notFound.body)) fail(missing, 'la 404 dichiara un canonical');
  if (/hrefLang="|hreflang="/i.test(notFound.body)) fail(missing, 'la 404 dichiara hreflang');
}

/* -------------------------------------------------------------------------- */

async function main() {
  const started = Date.now();
  console.log(`[seo] ${BASE_URL} — solo richieste GET`);
  const sitemap = await get(`${BASE_URL}/sitemap.xml`);
  if (sitemap.status !== 200) {
    console.error(`[seo] sitemap: stato ${sitemap.status}`);
    process.exit(1);
  }
  const entries = readSitemap(sitemap.body);
  if (!entries.length) {
    console.error('[seo] sitemap vuota');
    process.exit(1);
  }
  const siteOrigin = new URL(entries[0].loc).origin;
  const locs = new Set<string>();
  for (const entry of entries) {
    if (locs.has(entry.loc)) fail(entry.loc, 'URL ripetuto nella sitemap');
    locs.add(entry.loc);
  }

  await pool(entries, (entry) => checkPage(entry, siteOrigin));

  // Reciprocity: every alternate is itself in the sitemap and points back.
  for (const [url, alternates] of pageAlternates) {
    for (const [code, target] of Object.entries(alternates)) {
      if (code === 'x-default') continue;
      const back = pageAlternates.get(target);
      if (!back) fail(url, `hreflang ${code}: ${target} non è nella sitemap`);
      else if (!Object.values(back).includes(url)) fail(url, `hreflang ${code}: ${target} non punta indietro`);
    }
  }

  for (const [title, urls] of titles) if (urls.length > 1) fail(urls.join(', '), `title duplicato «${title}»`);
  for (const [text, urls] of descriptions) if (urls.length > 1) fail(urls.join(', '), `description duplicata «${text.slice(0, 60)}…»`);
  for (const [question, urls] of faqOwners) if (urls.length > 1) fail(urls.join(', '), `FAQ marcata ${urls.length} volte: «${question}»`);

  await pool([...internalLinks.keys()], async (key) => {
    const response = await get(`${BASE_URL}${key}`).catch(() => null);
    const status = response?.status ?? 0;
    if (status !== 200) {
      const where = [...(internalLinks.get(key) ?? [])].slice(0, 3).join(', ');
      fail(key, `link interno risponde ${status}${response?.headers.get('location') ? ` → ${response.headers.get('location')}` : ''} (da ${where})`);
    }
  });

  await checkSite(siteOrigin);

  // The site's CSP (nonce + strict-dynamic) blocks the script Cloudflare
  // injects to decode the addresses it obfuscated: a crawler or a visitor
  // without JavaScript reads «[email protected]», and React finds HTML that
  // differs from what the server rendered (error #418) and renders the page
  // again on the client. The site keeps its addresses out of reach with
  // <EmailOff> (docs/20, C1); switching the feature off in the Cloudflare
  // dashboard fixes it for good.
  if (obfuscatedEmail.length) {
    fail(
      'Cloudflare',
      `email offuscata da Scrape Shield → Email Address Obfuscation su ${obfuscatedEmail.length} pagine (lo script che la decodifica è bloccato dalla CSP e la pagina va in errore React #418): un indirizzo stampato fuori da <EmailOff> (src/components/EmailOff.tsx), oppure l'opzione da disattivare su Cloudflare`,
    );
  }

  // Summary
  const byUrl = new Map<string, string[]>();
  for (const problem of errors) byUrl.set(problem.url, [...(byUrl.get(problem.url) ?? []), problem.message]);
  console.log(`[seo] pagine in sitemap: ${entries.length} · link interni controllati: ${internalLinks.size}`);
  for (const problem of notes) console.log(`[seo] nota  ${problem.url}: ${problem.message}`);
  if (!errors.length) {
    console.log(`[seo] ✓ tutto in ordine (${((Date.now() - started) / 1000).toFixed(1)} s)`);
    return;
  }
  for (const [url, messages] of byUrl) {
    console.log(`[seo] ✗ ${url.replace(siteOrigin, '')}`);
    for (const message of messages) console.log(`        - ${message}`);
  }
  console.log(`[seo] ${errors.length} problemi`);
  process.exit(1);
}

main().catch((error) => {
  console.error('[seo] fallito:', error);
  process.exit(1);
});
