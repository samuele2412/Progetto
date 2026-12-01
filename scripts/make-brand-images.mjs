/**
 * Renders the brand images that cannot be written by hand: the Open Graph
 * cards (1200x630, one per language) and the Apple touch icon (180x180).
 *
 * All are committed to the repository, so this script is a one-off tool rather
 * than part of the build — run it only when the wordmark, the claim or the hero
 * photograph change:
 *
 *   npm i -D playwright && npx playwright install chromium   (once)
 *   npm run dev                                              (serves the fonts)
 *   node scripts/make-brand-images.mjs http://127.0.0.1:3000 [og-it] [og-en] [icon]
 *
 * With no names after the address it renders all three; with names, only
 * those (an English card added later need not re-render the Italian one).
 *
 * Any server of the site will do (`npm run dev`, `next start`). Each image is
 * rendered from a page of that server, so the site's fonts load from the same
 * origin: rendered from about:blank, a font from another origin needed CORS
 * headers, and without them it silently fell back to Times — the image looked
 * finished and was wrong.
 *
 * Playwright is deliberately not a project dependency: it is only used here,
 * and it would pull a browser download into every `npm install`.
 *
 * It uses the site's own font files and colour tokens so the card is the same
 * typography as the header, not an approximation of it. The photograph behind
 * the card is whatever public/images/stock/hero-bancone.webp currently is — a
 * temporary CC0 image; see docs/photo-sources.md.
 */
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const BASE = process.argv[2] || 'http://127.0.0.1:3000';
const PUBLIC = path.join(ROOT, 'public');

const BRAND = 'Cordiale';
/**
 * The words of each card: the descriptor, the hero headline — so a shared link
 * says what the home page says — and the line at the foot. The English card is
 * the one the English pages share (src/lib/seo.ts, socialCard): before it, a
 * link shared in English opened on Italian words (docs/20, I1).
 */
const COPY = {
  it: {
    descriptor: 'Bartender privato · Roma e provincia',
    claim: 'Il cocktail bar, a casa tua.',
    foot: 'Cocktail su misura, preparati sul momento · <b>preventivo gratuito</b>',
  },
  en: {
    descriptor: 'Private bartender · Rome and province',
    claim: 'The cocktail bar, at your place.',
    foot: 'Made-to-measure cocktails, mixed on the spot · <b>free quote</b>',
  },
};
// Broken where the page breaks it: at each sentence, or at the comma of a
// headline that is one sentence. The last line in italic, as on the page.
function claimLines(claim) {
  const sentences = claim.split(/(?<=[.!?])\s+/);
  return (sentences.length > 1 ? sentences : claim.split(/(?<=,)\s+/))
    .map((line, index, lines) => (index === lines.length - 1 && lines.length > 1 ? `<i>${line}</i>` : line))
    .join('<br>');
}

// Charcoal, ivory and champagne (#151411, #f3eee4, #c8b58f), the site's own
// palette, like its default theme and its home page:
// the photograph under the whole card, darkened on the left where the words
// are, the last sentence of the claim in italic as on the page — so a shared
// link looks like the page it opens.
const card = (lang) => /* html */ `
<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8">
<style>
  @font-face { font-family: 'Cormorant Garamond'; src: url('${BASE}/fonts/cormorant-latin.woff2') format('woff2'); font-weight: 300 700; }
  @font-face { font-family: 'Cormorant Garamond'; font-style: italic; src: url('${BASE}/fonts/cormorant-italic-latin.woff2') format('woff2'); font-weight: 300 700; }
  @font-face { font-family: 'DM Sans'; src: url('${BASE}/fonts/dmsans-latin.woff2') format('woff2'); font-weight: 100 1000; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; overflow: hidden; background: #151411; }
  .card { position: relative; width: 1200px; height: 630px; }
  .photo { position: absolute; inset: 0; }
  .photo img { width: 100%; height: 100%; object-fit: cover; object-position: 62% 50%; display: block; }
  .veil { position: absolute; inset: 0; background:
    linear-gradient(100deg, rgba(21,20,17,0.95) 0%, rgba(21,20,17,0.84) 42%, rgba(21,20,17,0.34) 74%, rgba(21,20,17,0.14) 100%),
    linear-gradient(to top, rgba(21,20,17,0.55) 0%, rgba(21,20,17,0) 45%); }
  .copy { position: absolute; top: 0; bottom: 0; left: 0; width: 760px; padding: 64px 72px;
    display: flex; flex-direction: column; justify-content: space-between; }
  .word { font-family: 'Cormorant Garamond', serif; font-size: 56px; font-weight: 500; line-height: 1; color: #f3eee4; letter-spacing: -0.01em; }
  .desc { font-family: 'DM Sans', sans-serif; font-size: 16px; letter-spacing: 0.14em;
    text-transform: uppercase; color: #dccba6; margin-top: 12px; font-weight: 500; }
  .claim { font-family: 'Cormorant Garamond', serif; font-size: 84px; font-weight: 500; line-height: 0.98; color: #f3eee4;
    letter-spacing: -0.02em; max-width: 640px; }
  .claim i { font-weight: 400; }
  .rule { width: 64px; height: 1px; background: #c8b58f; margin-bottom: 30px; }
  .foot { font-family: 'DM Sans', sans-serif; font-size: 20px; color: rgba(243,238,228,0.82); }
  .foot b { color: #dccba6; font-weight: 600; }
</style></head>
<body><div class="card">
  <div class="photo"><img src="${BASE}/images/stock/hero-bancone.webp" alt=""></div>
  <div class="veil"></div>
  <div class="copy">
    <div><div class="word">${BRAND}</div><div class="desc">${COPY[lang].descriptor}</div></div>
    <div><div class="rule"></div><div class="claim">${claimLines(COPY[lang].claim)}</div></div>
    <div class="foot">${COPY[lang].foot}</div>
  </div>
</div></body></html>`;

const icon = /* html */ `
<!doctype html><html><head><meta charset="utf-8">
<style>*{margin:0;padding:0}body{width:180px;height:180px;background:#151411}svg{display:block}</style>
</head><body>
<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#151411"/>
  <path d="M17 18h30L36 33.5V45h7v3H21v-3h7V33.5z" fill="none" stroke="#c8b58f" stroke-width="3"
        stroke-linejoin="round" stroke-linecap="round"/>
  <circle cx="32" cy="25" r="2.6" fill="#c8b58f"/>
</svg></body></html>`;

// PLAYWRIGHT_CHROMIUM_PATH lets a machine that already has a browser (CI
// images, sandboxes) point at it instead of downloading a second copy.
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined });

async function shoot(html, width, height, target, options) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  // A page of the site first, so the card's fonts come from the same origin.
  await page.goto(`${BASE}/robots.txt`);
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? null : i.decode().catch(() => {})))));
  await page.waitForTimeout(300);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await page.screenshot({ path: target, ...options });
  await page.close();
  const { size } = await fs.stat(target);
  console.log(`${path.relative(ROOT, target)} — ${width}x${height}, ${(size / 1024).toFixed(0)} KB`);
}

// JPEG, not WebP: an OG card is read by scrapers (X, LinkedIn, older clients)
// that still do not all handle WebP, and this is the one image whose job is to
// render somewhere we do not control.
const jobs = {
  'og-it': () => shoot(card('it'), 1200, 630, path.join(PUBLIC, 'images/og/og-default.jpg'), { type: 'jpeg', quality: 86 }),
  'og-en': () => shoot(card('en'), 1200, 630, path.join(PUBLIC, 'images/og/og-default-en.jpg'), { type: 'jpeg', quality: 86 }),
  icon: () => shoot(icon, 180, 180, path.join(ROOT, 'src/app/apple-icon.png'), { type: 'png' }),
};
const wanted = process.argv.slice(3);
for (const name of wanted.length ? wanted : Object.keys(jobs)) {
  if (!jobs[name]) throw new Error(`unknown image "${name}" — one of: ${Object.keys(jobs).join(', ')}`);
  await jobs[name]();
}

await browser.close();
