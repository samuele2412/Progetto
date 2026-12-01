/**
 * Brings the copy already in the database in line with the brand-voice rewrite
 * (docs/13-brand-voice.md) — without touching anything changed from the panel.
 *
 * The seed only ever inserts, so an install that was running before the rewrite
 * still holds the old formats, cocktails, FAQs, landing pages and articles, and
 * a settings group saved from the panel still holds the old copy word for word.
 * For every field this script compares three values: what the database holds,
 * what the previous version shipped (scripts/content/legacy-v1.json) and what
 * this version ships. Only a field still equal to the old default is moved to
 * the new one. Anything else was written by the owner: it is left alone, and
 * listed at the end so it can be reviewed by hand.
 *
 * Nothing is deleted. Retired formats, extras, cocktails and questions are
 * switched off, and every change — value before, value after — is written to
 * one row of the settings table, which also makes the script a no-op from the
 * second run onwards. `--restore` puts back the old value of every field that
 * still holds what this script wrote; a field edited since is kept.
 *
 * A second, smaller pass (revision 3) follows the home redesign of October
 * 2026: settings only. A group saved from the panel keeps every field as it
 * was then, so a headline the owner never touched would stay the old one
 * under the new layout. A stored field equal to any default shipped since the
 * rewrite (scripts/content/settings-history.json) is removed, and the new
 * default shows through; anything else is the owner's and stays. It has its
 * own log row, so it runs once even where the first pass ran long ago.
 *
 * A third pass (revision 4) follows the SEO work of November 2026
 * (docs/15-seo-audit-e-report.md): new titles and descriptions, the party
 * pages and the articles rewritten with their own questions and links, the
 * social card put back, the gallery kept out of the index until it holds real
 * photographs, and the landing page folded into the home switched off. The
 * values it starts from are frozen in scripts/content/seo-v4-baseline.json:
 * the same three-way rule, a field moves only if it still holds one of them.
 *
 * A fourth pass (revision 5, 1 December 2026, docs/19) replaces the first
 * photograph of the home's «Il servizio» (the lemon squeezer, now a bar spoon
 * in a mixing glass): the revision-3 rule, applied to those two fields only.
 * A group «Home · Fotografie» saved from the panel still holding the old stock
 * photograph and its description moves to the new ones; a photograph of the
 * owner's own stays where it is.
 *
 *   npm run content:update              apply once (does nothing if already applied)
 *   npm run content:update -- --dry     list what would change, write nothing
 *   npm run content:restore             undo the latest pass (fields edited since are kept)
 *   npm run content:update -- --force   apply again after a restore
 */
import 'dotenv/config';
import { Pool, type PoolClient } from 'pg';
// Imported rather than read at runtime: esbuild inlines it into the bundle, so
// the script works inside the container without scripts/ having to be shipped.
import legacy from './content/legacy-v1.json';
import seoBaseline from './content/seo-v4-baseline.json';
import settingsHistory from './content/settings-history.json';
import { cocktailSeeds, eventTypeSeeds } from '../src/content/catalog';
import { faqSeeds, landingPageSeeds, postSeeds } from '../src/content/editorial';
import { defaultSettings } from '../src/content/settings';
import { consolidatedLandings } from '../src/lib/consolidated';

/** The settings rows that hold the logs. Not settings groups: the site ignores them. */
const LOG_KEY = 'content.update.v2';
const LOG_KEY_V3 = 'content.update.v3';
const LOG_KEY_V4 = 'content.update.v4';
const LOG_KEY_V5 = 'content.update.v5';
/** Serialises two containers starting at once; any constant will do. */
const LOCK_ID = 7_420_002;

type Row = Record<string, unknown> & { id: number };

type Change =
  | {
      kind: 'field';
      table: string;
      /** Row id, or the group key for `settings`. */
      id: number | string;
      field: string;
      before: unknown;
      after: unknown;
      /** Settings only: the field was removed so the code default shows through. */
      afterAbsent?: boolean;
    }
  | { kind: 'insert'; table: string; id: number; after: Record<string, unknown> };

type Log = {
  revision: 2 | 3 | 4 | 5;
  appliedAt: string;
  restoredAt?: string;
  changes: Change[];
  /** Fields left alone because they no longer match the old default. */
  kept: string[];
};

/** Deep equality that ignores key order: jsonb does not keep it. */
function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => same(v, b[i]));
  const ka = Object.keys(a as object);
  const kb = Object.keys(b as object);
  return (
    ka.length === kb.length &&
    ka.every((k) => same((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
  );
}

/** camelCase field name → snake_case column. Every name comes from this file, never from input. */
const column = (field: string) => field.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

/** The jsonb columns among those the script writes; the rest are plain scalars. */
const jsonColumns: Record<string, Set<string>> = {
  packages: new Set(['name', 'kicker', 'description', 'priceNote', 'includes', 'excludes']),
  addons: new Set(['name', 'description', 'price']),
  cocktails: new Set(['ingredients', 'description']),
  event_types: new Set(['name', 'blurb']),
  faqs: new Set(['question', 'answer']),
  landing_pages: new Set(['heroTitle', 'heroSubtitle', 'body', 'highlights', 'seoTitle', 'seoDescription']),
  posts: new Set(['title', 'excerpt', 'body', 'seoTitle', 'seoDescription']),
  pages: new Set(['title', 'publishedContent']),
  page_sections: new Set(['config']),
};

/**
 * Tables whose rows carry an updated_at the site reads (the sitemap's lastmod,
 * an article's dateModified). The script writes with plain SQL, so Drizzle's
 * $onUpdate never runs here: every write sets it explicitly.
 */
const timestamped = new Set(['landing_pages', 'posts', 'pages', 'page_sections']);

function placeholder(table: string, field: string): string {
  if (table === 'cocktails' && field === 'category') return '$1::cocktail_category';
  return jsonColumns[table]?.has(field) ? '$1::jsonb' : '$1';
}

async function rows(client: PoolClient, table: string): Promise<Row[]> {
  const result = await client.query(`select * from ${table} order by id`);
  return result.rows.map((row) => camelise(row) as Row);
}

function camelise(row: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(row).map(([k, v]) => [k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase()), v]));
}

async function setField(client: PoolClient, table: string, id: number, field: string, value: unknown) {
  // pg would send a bare array as a Postgres array, so jsonb goes as text.
  const json = jsonColumns[table]?.has(field);
  const touch = timestamped.has(table) ? ', updated_at = now()' : '';
  await client.query(`update ${table} set ${column(field)} = ${placeholder(table, field)}${touch} where id = $2`, [
    json ? JSON.stringify(value) : value,
    id,
  ]);
}

async function readLog(client: PoolClient, key = LOG_KEY): Promise<Log | null> {
  const result = await client.query('select value from settings where key = $1', [key]);
  return (result.rows[0]?.value as Log | undefined) ?? null;
}

async function writeLog(client: PoolClient, log: Log, key = LOG_KEY) {
  await client.query(
    `insert into settings (key, value, updated_at) values ($1, $2::jsonb, now())
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [key, JSON.stringify(log)],
  );
}

/* -------------------------------------------------------------------------- */
/* Update                                                                     */
/* -------------------------------------------------------------------------- */

async function update(client: PoolClient): Promise<Log> {
  const changes: Change[] = [];
  const kept: string[] = [];

  /**
   * The three-way rule for one field: move it only if it still holds exactly
   * what the previous version shipped, and only if this version ships
   * something different.
   */
  const threeWay = async (table: string, row: Row, field: string, oldValue: unknown, newValue: unknown, label: string) => {
    if (oldValue === undefined || same(oldValue, newValue)) return;
    const current = row[field];
    if (same(current, newValue)) return;
    if (!same(current, oldValue)) {
      kept.push(`${label} · ${field}`);
      return;
    }
    await setField(client, table, row.id, field, newValue);
    changes.push({ kind: 'field', table, id: row.id, field, before: current, after: newValue });
  };

  /** Switches a retired row off, but only if its copy is still the shipped one. */
  const retire = async (table: string, row: Row, original: Record<string, unknown>, fields: string[], label: string) => {
    if (!row.active) return;
    const untouched = fields.every((field) => same(row[field], original[field]));
    if (!untouched) {
      kept.push(`${label} (modificato da te: lasciato attivo)`);
      return;
    }
    await setField(client, table, row.id, 'active', false);
    changes.push({ kind: 'field', table, id: row.id, field: 'active', before: true, after: false });
  };

  /* ---- settings ---------------------------------------------------------- */
  // A group is stored only once it has been saved from the panel (or touched
  // by the stock-photo seed). A stored field still equal to the old default is
  // removed, so the new default in src/content/settings.ts shows through.
  const settingsResult = await client.query('select key, value from settings');
  const defaults = defaultSettings as unknown as Record<string, Record<string, unknown>>;
  const oldDefaults = legacy.settings as unknown as Record<string, Record<string, unknown>>;
  for (const { key, value } of settingsResult.rows as { key: string; value: Record<string, unknown> }[]) {
    if (!(key in defaults) || !oldDefaults[key] || !value || typeof value !== 'object') continue;
    const next = { ...value };
    let touched = false;
    for (const field of Object.keys(defaults[key])) {
      if (!(field in value)) continue;
      const oldValue = oldDefaults[key][field];
      const newValue = defaults[key][field];
      if (oldValue === undefined || same(oldValue, newValue) || same(value[field], newValue)) continue;
      if (!same(value[field], oldValue)) {
        // Image paths are pointed at the stock photos by their own seed; they
        // are not copy, and listing them would bury the fields that matter.
        if (!/(image|video)Path$/i.test(field)) kept.push(`Testi e contatti · ${key}.${field}`);
        continue;
      }
      delete next[field];
      touched = true;
      changes.push({ kind: 'field', table: 'settings', id: key, field, before: value[field], after: null, afterAbsent: true });
    }
    if (touched) {
      await client.query('update settings set value = $1::jsonb, updated_at = now() where key = $2', [JSON.stringify(next), key]);
    }
  }

  /* ---- formats and extras: switched off ---------------------------------- */
  const packageRows = await rows(client, 'packages');
  for (const original of legacy.packages) {
    const row = packageRows.find((r) => r.slug === original.slug);
    if (!row) continue;
    await retire(
      'packages',
      row,
      original,
      ['name', 'kicker', 'description', 'guestsMin', 'guestsMax', 'pricePerGuestFrom', 'minimumTotal', 'priceNote', 'includes', 'excludes'],
      `Formula «${original.name.it}»`,
    );
  }
  const addonRows = await rows(client, 'addons');
  for (const original of legacy.addons) {
    const row = addonRows.find((r) => r.slug === original.slug);
    if (!row) continue;
    await retire('addons', row, original, ['name', 'description', 'price'], `Extra «${original.name.it}»`);
  }

  /* ---- cocktails ---------------------------------------------------------- */
  // Never re-inserted: a cocktail missing from the table was deleted from the
  // panel, and the seed's whole design is that deleted content stays deleted.
  const cocktailRows = await rows(client, 'cocktails');
  const oldPosition = new Map(legacy.cocktails.map((c, index) => [c.slug, index + 1]));
  for (const [index, seed] of cocktailSeeds.entries()) {
    const row = cocktailRows.find((r) => r.slug === seed.slug);
    const original = legacy.cocktails.find((c) => c.slug === seed.slug) as Record<string, unknown> | undefined;
    if (!row || !original) continue;
    const label = `Cocktail «${seed.name}»`;
    for (const field of ['name', 'category', 'featured', 'ingredients', 'description']) {
      await threeWay('cocktails', row, field, original[field], (seed as Record<string, unknown>)[field], label);
    }
    await threeWay('cocktails', row, 'position', oldPosition.get(seed.slug), index + 1, label);
  }
  for (const original of legacy.cocktails) {
    if (cocktailSeeds.some((seed) => seed.slug === original.slug)) continue;
    const row = cocktailRows.find((r) => r.slug === original.slug);
    if (!row) continue;
    await retire('cocktails', row, original, ['name', 'ingredients', 'description'], `Cocktail «${original.name}»`);
  }

  /* ---- event types --------------------------------------------------------- */
  const eventRows = await rows(client, 'event_types');
  for (const seed of eventTypeSeeds) {
    const row = eventRows.find((r) => r.slug === seed.slug);
    const original = legacy.eventTypes.find((e) => e.slug === seed.slug);
    if (!row || !original) continue;
    const label = `Tipo di evento «${seed.name.it}»`;
    await threeWay('event_types', row, 'name', original.name, seed.name, label);
    await threeWay('event_types', row, 'blurb', original.blurb, seed.blurb, label);
  }

  /* ---- FAQ ------------------------------------------------------------------ */
  // No natural key: the Italian question is the identity, as in the seed. The
  // old questions are switched off and the new ones added, because the set was
  // rewritten rather than reworded one by one.
  const faqRows = await rows(client, 'faqs');
  for (const original of legacy.faqs) {
    const matches = faqRows.filter((r) => (r.question as { it: string }).it === original.question.it);
    const label = `Domanda «${original.question.it}»`;
    // A question asked in the same words by both versions is updated in place.
    const kept = faqSeeds.find((seed) => seed.question.it === original.question.it) as Record<string, unknown> | undefined;
    for (const row of matches) {
      if (!kept) {
        await retire('faqs', row, original, ['question', 'answer', 'topic'], label);
        continue;
      }
      for (const field of ['question', 'answer', 'topic', 'position']) {
        await threeWay('faqs', row, field, (original as Record<string, unknown>)[field], kept[field], label);
      }
    }
  }
  const existingQuestions = new Set(faqRows.map((r) => (r.question as { it: string }).it));
  for (const seed of faqSeeds) {
    if (existingQuestions.has(seed.question.it)) continue;
    const result = await client.query(
      'insert into faqs (position, active, topic, question, answer) values ($1, true, $2, $3::jsonb, $4::jsonb) returning id',
      [seed.position, seed.topic, JSON.stringify(seed.question), JSON.stringify(seed.answer)],
    );
    changes.push({
      kind: 'insert',
      table: 'faqs',
      id: result.rows[0].id as number,
      after: { question: seed.question, answer: seed.answer },
    });
  }

  /* ---- landing pages ---------------------------------------------------------- */
  const landingRows = await rows(client, 'landing_pages');
  for (const seed of landingPageSeeds) {
    const row = landingRows.find((r) => r.key === seed.key);
    const original = legacy.landingPages.find((l) => l.key === seed.key) as Record<string, unknown> | undefined;
    if (!row || !original) continue;
    const label = `Pagina evento «${seed.key}»`;
    for (const field of ['heroTitle', 'heroSubtitle', 'body', 'highlights', 'seoTitle', 'seoDescription', 'recommendedPackage', 'faqTopic']) {
      await threeWay('landing_pages', row, field, original[field], (seed as Record<string, unknown>)[field], label);
    }
  }

  /* ---- journal ------------------------------------------------------------------ */
  const postRows = await rows(client, 'posts');
  for (const seed of postSeeds) {
    const row = postRows.find((r) => r.slugIt === seed.slugIt);
    const original = legacy.posts.find((p) => p.slugIt === seed.slugIt) as Record<string, unknown> | undefined;
    if (!row || !original) continue;
    const label = `Articolo «${seed.title.it}»`;
    for (const field of ['title', 'excerpt', 'body', 'seoTitle', 'seoDescription']) {
      await threeWay('posts', row, field, original[field], (seed as Record<string, unknown>)[field], label);
    }
  }

  /* ---- the panel's names for two built-in pages --------------------------------- */
  const pageRows = await rows(client, 'pages');
  const renamed: Record<string, [unknown, unknown]> = {
    packages: [{ it: 'Pacchetti', en: 'Packages' }, { it: 'Il servizio', en: 'The service' }],
    about: [{ it: 'Chi siamo', en: 'About' }, { it: 'Chi sono', en: 'About me' }],
  };
  for (const [routeKey, [oldTitle, newTitle]] of Object.entries(renamed)) {
    const row = pageRows.find((r) => r.routeKey === routeKey);
    if (row) await threeWay('pages', row, 'title', oldTitle, newTitle, `Pagina «${routeKey}»`);
  }

  return { revision: 2, appliedAt: new Date().toISOString(), changes, kept };
}

/* -------------------------------------------------------------------------- */
/* Revision 3: the settings after the home redesign                           */
/* -------------------------------------------------------------------------- */

async function updateSettings(
  client: PoolClient,
  revision: 3 | 5 = 3,
  /** Only these fields of these groups; every field of every group when absent. */
  scope?: Record<string, string[]>,
): Promise<Log> {
  const changes: Change[] = [];
  const kept: string[] = [];
  const defaults = defaultSettings as unknown as Record<string, Record<string, unknown>>;
  // Every value a field has shipped with since the rewrite, where it differs
  // from today's default.
  const shipped = settingsHistory as unknown as Record<string, Record<string, unknown[]>>;

  const result = await client.query('select key, value from settings');
  for (const { key, value } of result.rows as { key: string; value: Record<string, unknown> }[]) {
    if (!(key in defaults) || !value || typeof value !== 'object') continue;
    if (scope && !(key in scope)) continue;
    const next = { ...value };
    let touched = false;
    for (const field of Object.keys(defaults[key])) {
      if (scope && !scope[key].includes(field)) continue;
      if (!(field in value) || same(value[field], defaults[key][field])) continue;
      const previous = shipped[key]?.[field] ?? [];
      if (!previous.some((old) => same(old, value[field]))) {
        // Listed only where the default changed: the owner's own numbers and
        // texts in the other fields are none of this pass's business.
        if (previous.length && !/(image|video)Path$/i.test(field)) kept.push(`Testi e contatti · ${key}.${field}`);
        continue;
      }
      delete next[field];
      touched = true;
      changes.push({ kind: 'field', table: 'settings', id: key, field, before: value[field], after: null, afterAbsent: true });
    }
    if (touched) {
      await client.query('update settings set value = $1::jsonb, updated_at = now() where key = $2', [JSON.stringify(next), key]);
    }
  }
  return { revision, appliedAt: new Date().toISOString(), changes, kept };
}

/* -------------------------------------------------------------------------- */
/* Revision 4: SEO (docs/15-seo-audit-e-report.md)                            */
/* -------------------------------------------------------------------------- */

type SeoBaseline = {
  /** Every value each settings field shipped with before this pass. */
  settings: Record<string, Record<string, unknown[]>>;
  /** The party pages and the articles as the previous version shipped them. */
  landingPages: Record<string, Record<string, unknown>>;
  posts: Record<string, Record<string, unknown>>;
};

/** A photographed gallery is worth indexing: this many real, captioned pictures. */
const GALLERY_REAL_PHOTOS = 8;

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Old address → new one, for each retired landing page, both languages. */
const retiredLinks = consolidatedLandings.flatMap((entry) =>
  (['it', 'en'] as const).map((locale) => ({
    pattern: new RegExp(`${escapeRegExp(`/${locale}/${entry[locale].from}`)}(?=[)"'\\s?#]|$)`, 'g'),
    to: entry[locale].to,
  })),
);

/** Rewrites links to retired addresses anywhere inside a value (text, list, block config). */
function relink(value: unknown): unknown {
  if (typeof value === 'string') return retiredLinks.reduce((text, link) => text.replace(link.pattern, link.to), value);
  if (Array.isArray(value)) return value.map(relink);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, relink(v)]));
  }
  return value;
}

async function updateSeo(client: PoolClient): Promise<Log> {
  const changes: Change[] = [];
  const kept: string[] = [];
  const baseline = seoBaseline as unknown as SeoBaseline;

  /** The same three-way rule as revision 2. */
  const threeWay = async (table: string, row: Row, field: string, oldValue: unknown, newValue: unknown, label: string) => {
    if (oldValue === undefined || newValue === undefined || same(oldValue, newValue)) return;
    const current = row[field];
    if (same(current, newValue)) return;
    if (!same(current, oldValue)) {
      kept.push(`${label} · ${field}`);
      return;
    }
    await setField(client, table, row.id, field, newValue);
    changes.push({ kind: 'field', table, id: row.id, field, before: current, after: newValue });
  };

  /* ---- settings: titles, descriptions, the home's first paragraph, the
     social card. A stored field still equal to any value shipped before is
     removed, so the new default shows through; anything else is the owner's. */
  const defaults = defaultSettings as unknown as Record<string, Record<string, unknown>>;
  const settingsResult = await client.query('select key, value from settings');
  for (const { key, value } of settingsResult.rows as { key: string; value: Record<string, unknown> }[]) {
    const shippedGroup = baseline.settings[key];
    if (!shippedGroup || !(key in defaults) || !value || typeof value !== 'object') continue;
    const next = { ...value };
    let touched = false;
    for (const [field, shipped] of Object.entries(shippedGroup)) {
      if (!(field in value) || !(field in defaults[key])) continue;
      if (same(value[field], defaults[key][field])) continue;
      if (!shipped.some((old) => same(old, value[field]))) {
        kept.push(`Testi e contatti · ${key}.${field}`);
        continue;
      }
      delete next[field];
      touched = true;
      changes.push({ kind: 'field', table: 'settings', id: key, field, before: value[field], after: null, afterAbsent: true });
    }
    if (touched) {
      await client.query('update settings set value = $1::jsonb, updated_at = now() where key = $2', [JSON.stringify(next), key]);
    }
  }

  /* ---- party pages: titles, descriptions, bodies, their own questions ----- */
  const landingRows = await rows(client, 'landing_pages');
  for (const seed of landingPageSeeds) {
    const old = baseline.landingPages[seed.key];
    const row = landingRows.find((r) => r.key === seed.key);
    if (!old || !row) continue;
    for (const field of Object.keys(old)) {
      await threeWay('landing_pages', row, field, old[field], (seed as Record<string, unknown>)[field], `Pagina evento «${seed.key}»`);
    }
  }

  /* ---- the landing folded into the home: switched off, whatever its copy.
     Its address redirects now (next.config.ts), so leaving it on would only
     list a redirect in the footer. `--restore` switches it back on. */
  for (const entry of consolidatedLandings) {
    const row = landingRows.find((r) => r.key === entry.key);
    if (!row) continue;
    for (const field of ['active', 'inNavigation']) {
      if (row[field] === false) continue;
      await setField(client, 'landing_pages', row.id, field, false);
      changes.push({ kind: 'field', table: 'landing_pages', id: row.id, field, before: row[field], after: false });
    }
  }

  /* ---- articles ------------------------------------------------------------ */
  const postRows = await rows(client, 'posts');
  for (const seed of postSeeds) {
    const old = baseline.posts[seed.slugIt];
    const row = postRows.find((r) => r.slugIt === seed.slugIt);
    if (!old || !row) continue;
    for (const field of Object.keys(old)) {
      await threeWay('posts', row, field, old[field], (seed as Record<string, unknown>)[field], `Articolo «${seed.title.it}»`);
    }
  }

  /* ---- the parties' own questions: added, never overwritten ---------------- */
  // A question this pass inserted and a `--restore` switched off comes back on
  // with `--force`, as long as it still reads as inserted: re-inserting it was
  // impossible (the question exists) and leaving it off left the party pages
  // without their questions. One switched off by the owner is left alone.
  const previous = await readLog(client, LOG_KEY_V4);
  const insertedBefore = new Set(
    previous?.restoredAt
      ? previous.changes.filter((change) => change.kind === 'insert' && change.table === 'faqs').map((change) => change.id)
      : [],
  );
  const faqRows = await rows(client, 'faqs');
  const existingQuestions = new Set(faqRows.map((r) => (r.question as { it: string }).it));
  for (const seed of faqSeeds) {
    const row = faqRows.find((r) => (r.question as { it: string }).it === seed.question.it);
    if (row && !row.active && insertedBefore.has(row.id) && same(row.answer, seed.answer) && same(row.question, seed.question)) {
      await setField(client, 'faqs', row.id, 'active', true);
      // Logged as an insert, like the first time: a later --restore switches
      // it off again and a later --force finds it here again.
      changes.push({ kind: 'insert', table: 'faqs', id: row.id, after: { question: seed.question, answer: seed.answer } });
      continue;
    }
    if (existingQuestions.has(seed.question.it)) continue;
    const result = await client.query(
      'insert into faqs (position, active, topic, question, answer) values ($1, true, $2, $3::jsonb, $4::jsonb) returning id',
      [seed.position, seed.topic, JSON.stringify(seed.question), JSON.stringify(seed.answer)],
    );
    changes.push({
      kind: 'insert',
      table: 'faqs',
      id: result.rows[0].id as number,
      after: { question: seed.question, answer: seed.answer },
    });
  }

  /* ---- the gallery: out of the index until it holds real photographs ------- */
  // Real = an upload not marked temporary in the media library, with a caption.
  // The owner turns indexing back on from Pagine → Galleria → SEO.
  const pageRows = await rows(client, 'pages');
  const gallery = pageRows.find((r) => r.routeKey === 'gallery');
  if (gallery && gallery.noIndex === false) {
    const real = await client.query(
      `select count(*)::int as n from gallery_items g
         join media_assets m on m.path = g.image_path
        where g.active and not m.is_temporary and g.image_path like '/uploads/%'
          and coalesce(g.caption->>'it', '') <> ''`,
    );
    const photographs = (real.rows[0]?.n as number) ?? 0;
    if (photographs >= GALLERY_REAL_PHOTOS) {
      kept.push(`Galleria: ${photographs} foto vere con didascalia, resta indicizzabile`);
    } else {
      await setField(client, 'pages', gallery.id, 'noIndex', true);
      changes.push({ kind: 'field', table: 'pages', id: gallery.id, field: 'noIndex', before: false, after: true });
    }
  }

  /* ---- links to the retired addresses, in every text that can hold one ---- */
  const linkFields: [string, string[]][] = [
    ['landing_pages', ['body']],
    ['posts', ['body']],
    ['faqs', ['answer']],
    ['pages', ['publishedContent']],
    ['page_sections', ['config']],
  ];
  for (const [table, fields] of linkFields) {
    for (const row of await rows(client, table)) {
      for (const field of fields) {
        const before = row[field];
        if (before === null || before === undefined) continue;
        const after = relink(before);
        if (same(before, after)) continue;
        await setField(client, table, row.id, field, after);
        changes.push({ kind: 'field', table, id: row.id, field, before, after });
      }
    }
  }

  return { revision: 4, appliedAt: new Date().toISOString(), changes, kept };
}

/* -------------------------------------------------------------------------- */
/* Restore                                                                    */
/* -------------------------------------------------------------------------- */

async function restore(client: PoolClient, log: Log, key = LOG_KEY) {
  let restored = 0;
  const skipped: string[] = [];

  for (const change of [...log.changes].reverse()) {
    if (change.kind === 'insert') {
      // A question this script added is switched off again — unless it has
      // been edited since, in which case it is the owner's now.
      const result = await client.query(`select * from ${change.table} where id = $1`, [change.id]);
      const row = result.rows[0] ? camelise(result.rows[0]) : null;
      if (!row) continue;
      const untouched = Object.entries(change.after).every(([field, value]) => same(row[field], value));
      if (!untouched) {
        skipped.push(`${change.table} #${change.id}`);
        continue;
      }
      await setField(client, change.table, change.id, 'active', false);
      restored += 1;
      continue;
    }

    if (change.table === 'settings') {
      const result = await client.query('select value from settings where key = $1', [change.id]);
      const value = (result.rows[0]?.value ?? {}) as Record<string, unknown>;
      // The update removed the field; if it is back, it was saved from the panel since.
      if (change.field in value) {
        skipped.push(`settings ${change.id}.${change.field}`);
        continue;
      }
      value[change.field] = change.before;
      await client.query(
        `insert into settings (key, value, updated_at) values ($1, $2::jsonb, now())
         on conflict (key) do update set value = excluded.value, updated_at = now()`,
        [change.id, JSON.stringify(value)],
      );
      restored += 1;
      continue;
    }

    const result = await client.query(`select * from ${change.table} where id = $1`, [change.id]);
    const row = result.rows[0] ? camelise(result.rows[0]) : null;
    if (!row) continue;
    if (!same(row[change.field], change.after)) {
      skipped.push(`${change.table} #${change.id} · ${change.field}`);
      continue;
    }
    await setField(client, change.table, change.id as number, change.field, change.before);
    restored += 1;
  }

  await writeLog(client, { ...log, restoredAt: new Date().toISOString() }, key);
  console.log(`[content] ripristinati ${restored} campi${skipped.length ? `; ${skipped.length} lasciati perché modificati dopo l'aggiornamento:` : ''}`);
  for (const line of skipped) console.log(`[content]   - ${line}`);
}

/* -------------------------------------------------------------------------- */

/**
 * The passes, in the order they shipped. Each keeps its own log row, so each
 * runs once; `--restore` undoes the latest one applied, `--force` applies
 * again one that was undone.
 */
const passes = [
  { key: LOG_KEY, label: 'testi', run: update },
  { key: LOG_KEY_V3, label: 'testi della nuova home', run: updateSettings },
  { key: LOG_KEY_V4, label: 'SEO: titoli, pagine evento, articoli e domande', run: updateSeo },
  {
    key: LOG_KEY_V5,
    label: 'foto del servizio in home',
    run: (client: PoolClient) => updateSettings(client, 5, { homePhotos: ['service1', 'service1Alt'] }),
  },
];

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is not set');
  const dry = process.argv.includes('--dry');
  const force = process.argv.includes('--force');
  const restoring = process.argv.includes('--restore');

  const pool = new Pool({ connectionString, max: 1 });
  const client = await pool.connect();
  try {
    await client.query('begin');
    await client.query('select pg_advisory_xact_lock($1)', [LOCK_ID]);

    if (restoring) {
      for (const pass of [...passes].reverse()) {
        const log = await readLog(client, pass.key);
        if (!log || log.restoredAt) continue;
        console.log(`[content] annullo l'aggiornamento: ${pass.label}`);
        await restore(client, log, pass.key);
        await client.query(dry ? 'rollback' : 'commit');
        return;
      }
      console.log('[content] niente da ripristinare');
      await client.query('rollback');
      return;
    }

    for (const pass of passes) {
      const log = await readLog(client, pass.key);
      // Applied, or undone and not asked for again: nothing to do.
      if (log && (!log.restoredAt || !force)) {
        console.log(
          log.restoredAt
            ? `[content] ${pass.label}: aggiornamento annullato in precedenza — usa --force per riapplicarlo`
            : `[content] ${pass.label}: già aggiornati — niente da fare`,
        );
        continue;
      }

      const result = await pass.run(client);
      if (!dry) await writeLog(client, result, pass.key);

      const counts = new Map<string, number>();
      for (const change of result.changes) counts.set(change.table, (counts.get(change.table) ?? 0) + 1);
      const summary = [...counts].map(([table, n]) => `${table} ${n}`).join(', ') || 'nessuna modifica';
      console.log(`[content] ${dry ? '(prova, nulla scritto) ' : ''}${pass.label} aggiornati: ${summary}`);
      // One line per change, so the log of a deploy (or a --dry run) says
      // exactly what moved. Values before and after are in the log row.
      for (const change of result.changes) {
        console.log(
          change.kind === 'insert'
            ? `[content]   + ${change.table} #${change.id}`
            : `[content]   ~ ${change.table} ${typeof change.id === 'number' ? `#${change.id}` : change.id} · ${change.field}`,
        );
      }
      if (result.kept.length) {
        console.log(`[content] lasciati come sono, perché modificati da te (${result.kept.length}):`);
        for (const line of result.kept) console.log(`[content]   - ${line}`);
      }
    }
    await client.query(dry ? 'rollback' : 'commit');
  } catch (error) {
    await client.query('rollback').catch(() => undefined);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error('[content] fallito:', error);
  process.exit(1);
});
