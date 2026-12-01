import Link from 'next/link';
import { FinalCta } from '@/components/blocks/FinalCta';
import { PageHero } from '@/components/blocks/PageHero';
import { JsonLd } from '@/components/JsonLd';
import { Media, mediaExists } from '@/components/Media';
import type { Post } from '@/db/schema';
import { d } from '@/lib/dictionary';
import { formatDate, t, type Locale } from '@/lib/i18n';
import { markdownHeadings, markdownToPlainText, renderMarkdown } from '@/lib/markdown';
import { getMediaAlt, getPosts } from '@/lib/queries';
import { journalPath, path } from '@/lib/routes';
import { absoluteUrl, articleJsonLd, breadcrumbJsonLd, socialCard } from '@/lib/seo';
import { getSettings } from '@/lib/settings';

function readingMinutes(body: string): number {
  return Math.max(2, Math.round(body.split(/\s+/).length / 210));
}

export async function JournalIndexPage({ locale }: { locale: Locale }) {
  const [settings, posts] = await Promise.all([getSettings(), getPosts()]);
  const copy = d(locale);
  // A cover is described with the words written for it in the media library
  // (not with the article's title, which the link already says): empty only
  // until somebody writes them.
  const coverAlts = await Promise.all(
    posts.map((post) => (mediaExists(post.coverImagePath) ? getMediaAlt(post.coverImagePath, locale) : Promise.resolve(''))),
  );

  return (
    <>
      <PageHero
        eyebrow={t(settings.brand.descriptor, locale)}
        title="Journal"
        intro={
          locale === 'en'
            ? 'Practical notes on organising the bar for a party: what a private bartender costs, how many drinks you need, what actually goes wrong. I write them myself, from what I’ve learnt behind the bar.'
            : 'Note pratiche su come si organizza il bar di una festa: quanto costa un barman, quanto bere serve, quello che va storto davvero. Le scrivo io, con quello che ho imparato dietro al bancone.'
        }
        compact
      />

      <section className="section">
        <div className="container-page">
          {posts.length === 0 ? (
            <p className="text-sm text-ink-3">
              {locale === 'en' ? 'Nothing published yet.' : 'Non c’è ancora niente di pubblicato.'}
            </p>
          ) : (
            // An index of articles, not a grid of cards: the covers are not
            // shot yet, and a title with two lines of summary is what someone
            // choosing what to read actually needs. A cover appears beside its
            // article as soon as the file exists.
            <ul className="max-w-4xl border-t border-[var(--hairline-strong)]">
              {posts.map((post, index) => {
                const slug = locale === 'en' ? post.slugEn : post.slugIt;
                const hasCover = mediaExists(post.coverImagePath);
                return (
                  <li key={post.id} className="border-b border-[var(--hairline)]">
                    <Link
                      href={journalPath(slug, locale)}
                      className={`group grid gap-5 py-7 ${hasCover ? 'sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-8' : ''}`}
                    >
                      {hasCover && (
                        <div className="frame aspect-[16/10]">
                          <Media src={post.coverImagePath} alt={coverAlts[index]} sizes="(max-width: 640px) 100vw, 12rem" />
                        </div>
                      )}
                      <div>
                        <p className="flex items-baseline gap-3 text-xs text-ink-3">
                          <span aria-hidden className="bar-no text-[0.95rem]">
                            N° {String(posts.length - index).padStart(2, '0')}
                          </span>
                          <span>
                            {formatDate(post.publishedAt, locale)} · {readingMinutes(t(post.body, locale))}{' '}
                            {copy.misc.readingTime}
                          </span>
                        </p>
                        <h2 className="display-3 mt-2 transition-colors group-hover:text-accent-strong">{t(post.title, locale)}</h2>
                        <p className="mt-3 max-w-xl leading-relaxed text-ink-2">{t(post.excerpt, locale)}</p>
                        <p className="link-more mt-3">
                          <span className="label">{copy.cta.readMore}</span> <span aria-hidden className="arrow">→</span>
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <FinalCta locale={locale} />
    </>
  );
}

export async function JournalPostPage({ locale, post }: { locale: Locale; post: Post }) {
  const [settings, posts] = await Promise.all([getSettings(), getPosts()]);
  const copy = d(locale);
  const slug = locale === 'en' ? post.slugEn : post.slugIt;
  const body = t(post.body, locale);
  const others = posts.filter((item) => item.id !== post.id).slice(0, 2);
  const published = new Date(post.publishedAt);
  // The last real change: saved from the panel or by a content update. Never
  // before the publication date, which the panel lets the owner move.
  const modified = new Date(Math.max(published.getTime(), new Date(post.updatedAt).getTime()));
  // Shown only when the article really changed after the day it came out.
  const updated = formatDate(modified, locale) !== formatDate(published, locale);
  const headings = markdownHeadings(body);
  const authorName = settings.about.personName.trim() || 'Samuele';

  return (
    <>
      {/* On the same left edge as every other page (the header, the menu, the
          footer), with the measure kept by the inner width: a centred column
          was the one page off the site's vertical line. */}
      <article>
        <header className="page-glow border-b border-[var(--hairline)]">
          <div className="container-page pb-block pt-block">
            <div className="max-w-3xl">
              <Link href={path('journal', locale)} className="tap-target text-sm text-ink-3 transition-colors hover:text-ink">
                ← Journal
              </Link>
              <h1 className="display-2 hero-rise mt-eyebrow">{t(post.title, locale)}</h1>
              {/* Who wrote it and when, in the open: the same facts the
                  structured data gives Google (author, published, modified). */}
              <p className="mt-title flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-3">
                <span className="text-ink">{authorName}</span>
                <span aria-hidden>·</span>
                <span>
                  {copy.misc.published}{' '}
                  <time dateTime={published.toISOString()}>{formatDate(published, locale)}</time>
                </span>
                {updated && (
                  <>
                    <span aria-hidden>·</span>
                    <span>
                      {copy.misc.updated} <time dateTime={modified.toISOString()}>{formatDate(modified, locale)}</time>
                    </span>
                  </>
                )}
                <span aria-hidden>·</span>
                <span>
                  {readingMinutes(body)} {copy.misc.readingTime}
                </span>
              </p>
              <p className="lede mt-title max-w-2xl">{t(post.excerpt, locale)}</p>
            </div>
          </div>
        </header>

        {mediaExists(post.coverImagePath) && (
          <div className="container-page pt-block">
            <div className="frame aspect-[16/9] max-w-4xl">
              <Media
                src={post.coverImagePath}
                alt={t(post.title, locale)}
                priority
                sizes="(max-width: 1024px) 100vw, 60rem"
                placeholderLabel={t(post.title, locale)}
              />
            </div>
          </div>
        )}

        <div className="container-page grid gap-y-block pb-section pt-block lg:grid-cols-12 lg:gap-x-gutter">
          <div className="prose-cordiale lg:col-span-7">{renderMarkdown(body, undefined, { headingIds: true })}</div>

          {/* The article's parts beside it, travelling with the reading, and
              the one way on once the question is answered. Desktop only. */}
          {headings.length > 2 && (
            <aside className="hidden lg:col-span-5 lg:col-start-8 lg:block xl:col-span-4 xl:col-start-9">
              <div className="sticky top-28 space-y-8">
                <nav aria-label={copy.misc.onThisPage} className="toc">
                  <p className="eyebrow">{copy.misc.onThisPage}</p>
                  <ol className="mt-4 border-t border-[var(--hairline-strong)]">
                    {headings.map((heading, index) => (
                      <li key={heading.id}>
                        <a href={`#${heading.id}`}>
                          <span aria-hidden className="bar-no">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span>{heading.text}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
                <Link
                  href={path('request', locale)}
                  className="btn btn-primary w-full"
                  data-track="quote"
                  data-track-location="article-aside"
                >
                  {copy.cta.quoteLong}
                  <span aria-hidden className="arrow">
                    →
                  </span>
                </Link>
              </div>
            </aside>
          )}
        </div>
      </article>

      {others.length > 0 && (
        <section className="border-t border-[var(--hairline)] py-block">
          <div className="container-page">
            <h2 className="display-3">
              {locale === 'en' ? 'Keep reading' : 'Continua a leggere'}
            </h2>
            <ul className="mt-title grid max-w-4xl gap-x-10 sm:grid-cols-2">
              {others.map((item) => {
                const otherSlug = locale === 'en' ? item.slugEn : item.slugIt;
                return (
                  <li key={item.id} className="border-t border-[var(--hairline-strong)]">
                    <Link href={journalPath(otherSlug, locale)} className="group block py-5">
                      <h3 className="font-[family-name:var(--font-display)] text-2xl leading-snug transition-colors group-hover:text-accent-strong">
                        {t(item.title, locale)}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-2">{t(item.excerpt, locale)}</p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      <FinalCta locale={locale} brief />

      <JsonLd
        data={articleJsonLd({
          headline: t(post.title, locale),
          description: markdownToPlainText(t(post.excerpt, locale), 200),
          url: absoluteUrl(journalPath(slug, locale)),
          // Never a cover that is not there yet: the structured data would
          // name a 404 as the article's image.
          imagePath: mediaExists(post.coverImagePath) ? post.coverImagePath : socialCard(settings, locale),
          publishedTime: published.toISOString(),
          modifiedTime: modified.toISOString(),
          locale,
          // He writes them: the author is the person, not the brand.
          authorName,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: settings.brand.name, path: path('home', locale) },
          { name: 'Journal', path: path('journal', locale) },
          { name: t(post.title, locale), path: journalPath(slug, locale) },
        ])}
      />
    </>
  );
}
