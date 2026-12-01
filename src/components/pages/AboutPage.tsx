import { FinalCta } from '@/components/blocks/FinalCta';
import { LinkRow } from '@/components/blocks/LinkRow';
import { PageHero } from '@/components/blocks/PageHero';
import { JsonLd } from '@/components/JsonLd';
import { d } from '@/lib/dictionary';
import { t, tList, type Locale } from '@/lib/i18n';
import { getNavigationLandings } from '@/lib/queries';
import { landingNavLabel, landingPath, path } from '@/lib/routes';
import { aboutPageJsonLd, absoluteUrl } from '@/lib/seo';
import { getSettings } from '@/lib/settings';
import { isPlaceholder, typeset } from '@/lib/utils';

/** Paragraphs are separated by a blank line in the panel's text areas. */
function paragraphs(text: string): string[] {
  return text.split('\n\n').filter((paragraph) => paragraph.trim());
}

/**
 * "Chi sono": his story, his training as a plain list, and how he works. Only
 * facts he confirmed — docs/13-brand-voice.md says where each one may appear.
 */
export async function AboutPage({ locale }: { locale: Locale }) {
  const [settings, landings] = await Promise.all([getSettings(), getNavigationLandings()]);
  const about = settings.about;
  // From who he is to what he does: the parties he works, each a link to its
  // page (docs/20, I4). Under «Come lavoro», or under the story without it.
  const parties = (
    <LinkRow
      label={d(locale).nav.partiesIServe}
      links={landings.map((landing) => ({
        label: landingNavLabel(t(landing.heroTitle, locale), locale),
        href: landingPath(locale === 'en' ? landing.slugEn : landing.slugIt, locale),
      }))}
      className="mt-cta"
    />
  );
  const facts = tList(about.facts, locale);
  const approach = paragraphs(t(about.approachBody, locale));

  const story = paragraphs(t(about.body, locale));
  const [opening, ...rest] = story;
  const quote = t(settings.method.title, locale);

  return (
    <>
      {/* The portrait beside the name, and the first lines of the story as
          the opening sentence: who he is is the first thing on the page. */}
      <PageHero
        eyebrow={t(about.eyebrow, locale)}
        title={t(about.title, locale)}
        intro={opening}
        imagePath={about.imagePath}
        imageAlt={t(about.imageAlt, locale)}
      />

      <section className="section">
        <div className="container-page grid gap-y-block lg:grid-cols-12 lg:gap-x-gutter">
          {/* His own sentence on how he chooses the drinks, set as what it
              is: something he says to whoever calls him. In roman here: the
              italic face is the home page's alone (docs/04, § 4.9). */}
          {quote && (
            <figure className="lg:col-span-5" data-reveal>
              {/* The opening mark is set in the line, as on the home page: it
                  used to hang in the margin, a few pixels from the edge of a
                  phone's screen. */}
              <blockquote className="display-aside font-[family-name:var(--font-display)] font-normal text-ink">
                <span aria-hidden className="mr-[0.05em] text-brass">
                  “
                </span>
                {typeset(quote)}
                <span aria-hidden className="ml-[0.08em] text-brass">
                  ”
                </span>
              </blockquote>
            </figure>
          )}
          <div className={quote ? 'lg:col-span-6 lg:col-start-7' : 'max-w-2xl'} data-reveal>
            {rest.length > 0 && (
              <div className="copy space-y-5">
                {rest.map((paragraph, index) => (
                  <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
                ))}
              </div>
            )}
            {facts.length > 0 && (
              <div className={rest.length > 0 ? 'mt-block' : ''}>
                <h2 className="eyebrow">{t(about.factsTitle, locale)}</h2>
                <ol className="fact-list mt-5">
                  {facts.map((fact, index) => (
                    <li key={fact}>
                      <span aria-hidden className="bar-no">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {fact}
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {!isPlaceholder(about.signature) && (
              <p className="mt-cta font-[family-name:var(--font-display)] text-2xl italic text-accent">{about.signature}</p>
            )}
            {approach.length === 0 && parties}
          </div>
        </div>
      </section>

      {approach.length > 0 && (
        <section className="tone-day section bg-paper-2">
          <div className="container-page grid gap-y-title lg:grid-cols-12 lg:gap-x-gutter">
            <h2 className="display-2 lg:col-span-5">{t(about.approachTitle, locale)}</h2>
            <div className="lg:col-span-6 lg:col-start-7 lg:pt-2">
              <div className="copy space-y-5">
                {approach.map((paragraph, index) => (
                  <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
                ))}
              </div>
              {parties}
            </div>
          </div>
        </section>
      )}

      <FinalCta locale={locale} />

      {/* The page is about the person declared in the site graph (layout). */}
      <JsonLd
        data={aboutPageJsonLd({
          url: absoluteUrl(path('about', locale)),
          name: t(about.title, locale),
          description: opening ?? '',
          locale,
        })}
      />
    </>
  );
}
