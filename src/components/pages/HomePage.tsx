import { Fragment, type CSSProperties, type ReactNode } from 'react';
import Link from 'next/link';
import { Media, mediaExists } from '@/components/Media';
import { FaqList } from '@/components/blocks/FaqList';
import { FinalCta } from '@/components/blocks/FinalCta';
import { Ribbon, Seal } from '@/components/blocks/Ornaments';
import { JsonLd } from '@/components/JsonLd';
import { d } from '@/lib/dictionary';
import { t, tList, type Locale } from '@/lib/i18n';
import { getFaqs, getFeaturedCocktails, getNavigationLandings } from '@/lib/queries';
import { landingNavLabel, landingPath, path } from '@/lib/routes';
import { absoluteUrl, serviceJsonLd, serviceName } from '@/lib/seo';
import { getSettings } from '@/lib/settings';
import { cn, typeset } from '@/lib/utils';

/** A stagger for `data-reveal` siblings, in seconds. */
const delay = (seconds: number) => ({ '--reveal-delay': `${seconds}s` }) as CSSProperties;

/**
 * The three occasions, in the order of `home.occasions`, and the party page
 * each one opens. A page switched off in the panel leaves its card without a
 * link rather than pointing nowhere.
 */
const OCCASION_PAGES = ['feste-private', 'matrimonio', 'aziendale'];

/** How many questions the home answers before pointing to the rest. */
const HOME_QUESTIONS = 5;

/**
 * A section's chapter mark: a Roman numeral and a rule for the eye, then the
 * label. The numeral only orders the page visually, so it is hidden from
 * screen readers, which already have the headings.
 */
function SectionMark({ numeral, children }: { numeral: string; children: ReactNode }) {
  return (
    <p className="eyebrow section-mark">
      <span aria-hidden className="numeral">
        {numeral}
      </span>
      <span>{children}</span>
    </p>
  );
}

/**
 * A heading of two sentences set one under the other, each balanced on its
 * own line or lines: "Tu pensi agli ospiti. / Al cocktail bar penso io." —
 * never a break inside the first sentence that leaves the second hanging.
 */
function Sentences({ text }: { text: string }) {
  return (
    <>
      {text.split(/(?<=[.!?])\s+/).map((sentence, index) => (
        <Fragment key={index}>
          {index > 0 && ' '}
          <span className="block">{typeset(sentence)}</span>
        </Fragment>
      ))}
    </>
  );
}

/** "Vedi la carta →": the quieter way on, under a section. */
function MoreLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn('link-more', className)}>
      <span className="label">{children}</span>{' '}
      <span aria-hidden className="arrow">
        →
      </span>
    </Link>
  );
}

/**
 * The home page, one argument from top to bottom, each part answering the
 * question the one before it raises:
 *
 *   opening  what it is, where, the button                       (hero)
 *   I        why have a bartender at all                         (service)
 *   II       for which party — three pictures, three pages       (occasions)
 *   III      the drinks, and the one thing that is his           (dark band)
 *   IV       who he is, with the facts                           (about)
 *   V        the doubts left before writing                      (questions)
 *   —        the first questions of the request itself           (FinalCta)
 *
 * Every other path leads to the same place: the request form. The service
 * page, the six party pages, the drinks list and the gallery are a link away
 * for whoever wants more, and not repeated here. Light and dark bands
 * alternate in either theme (.tone-night). Every photograph is a setting
 * (Home · Fotografie, or the hero and portrait), so the temporary stock
 * pictures are replaced from the panel, not here. See docs/04-design-system.md
 * and docs/13-brand-voice.md.
 */
export async function HomePage({ locale }: { locale: Locale }) {
  const [settings, cocktails, landings, faqs] = await Promise.all([
    getSettings(),
    getFeaturedCocktails(),
    getNavigationLandings(),
    getFaqs('general'),
  ]);
  const copy = d(locale);
  // A missing file would put the light placeholder under light type.
  const heroImage = mediaExists(settings.hero.imagePath) ? settings.hero.imagePath : '';
  // One sentence per line; a headline that is one sentence breaks at its
  // comma ("Il cocktail bar, / a casa tua."). Left to the width, a balanced
  // break fell inside a phrase.
  const heroTitle = t(settings.hero.title, locale);
  const sentences = heroTitle.split(/(?<=[.!?])\s+/);
  const heroLines = sentences.length > 1 ? sentences : heroTitle.split(/(?<=,)\s+/);
  const eyebrowParts = t(settings.hero.eyebrow, locale).split(' · ');
  const heroFacts = tList(settings.hero.facts, locale);

  const photos = settings.homePhotos;
  const pick = <T,>(value: { it: T[]; en: T[] }) => (value[locale]?.length ? value[locale] : value.it);
  const serviceItems = pick(settings.service.homeItems).slice(0, 3);
  const occasionPhotos = [
    { src: photos.occasion1, alt: t(photos.occasion1Alt, locale) },
    { src: photos.occasion2, alt: t(photos.occasion2Alt, locale) },
    { src: photos.occasion3, alt: t(photos.occasion3Alt, locale) },
  ];
  const occasions = pick(settings.home.occasions)
    .slice(0, 3)
    .map((item, index) => {
      const landing = landings.find((entry) => entry.key === OCCASION_PAGES[index]);
      return {
        ...item,
        photo: occasionPhotos[index],
        href: landing ? landingPath(locale === 'en' ? landing.slugEn : landing.slugIt, locale) : undefined,
      };
    });
  // The party pages not shown as a picture, in one line under the three.
  const otherOccasions = landings
    .filter((landing) => !OCCASION_PAGES.includes(landing.key ?? ''))
    .map((landing) => ({
      label: landingNavLabel(t(landing.heroTitle, locale), locale),
      href: landingPath(locale === 'en' ? landing.slugEn : landing.slugIt, locale),
    }));

  // The ribbon names every party page linked from the site, in menu order.
  const ribbonWords = landings.map((landing) => landingNavLabel(t(landing.heroTitle, locale), locale));

  const facts = settings.about.facts[locale]?.length ? settings.about.facts[locale] : settings.about.facts.it;
  const featured = cocktails.slice(0, 3);
  const questions = faqs.slice(0, HOME_QUESTIONS);

  return (
    <>
      {/* The headline's last line is in italic: fetch it with the other fonts
          rather than after the first paint. The layout preloads only the two
          faces every page needs; React moves this link into the <head>. */}
      <link rel="preload" href="/fonts/cormorant-italic-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />

      {/* ================= OPENING ================= */}
      {/* The photograph under the whole first screen, the header floating over
          it (-mt pulls the section up under the fixed bar). The band is night
          whatever the theme, so the copy is always light on dark — and with no
          photograph yet it is still a finished, dark opening. The entrance is
          CSS only (globals.css, "The hero's opening") and ends on the page as
          it would be without it. */}
      <section className="hero on-image relative isolate -mt-16 flex flex-col justify-end overflow-hidden bg-night md:-mt-20">
        {/* Background only: nothing in it should catch a click or a tap.
            On a phone it stops short of the foot of the screen (the copy's
            own night covers that part anyway): a picture that fills the whole
            viewport is taken by Chrome for a background and left out of the
            page's largest paint, which then waited for a font instead. */}
        <div className="pointer-events-none absolute inset-0 -z-10 max-lg:bottom-auto max-lg:h-[min(100%,84svh)]">
          {settings.hero.videoPath ? (
            <video
              className="absolute inset-0 h-full w-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              // Without a hint the browser downloads the whole file before
              // it knows whether the poster alone would have done.
              preload="metadata"
              poster={settings.hero.imagePath || undefined}
            >
              <source src={settings.hero.videoPath} type="video/mp4" />
            </video>
          ) : (
            heroImage && (
              <div className="hero-photo absolute inset-0">
                <Media
                  src={heroImage}
                  alt=""
                  priority
                  sizes="100vw"
                  variant="background"
                  // The glass sits right of centre: keep it in view on a phone.
                  imageClassName="object-[62%_50%]"
                />
              </div>
            )
          )}
          <div aria-hidden className="hero-veil absolute inset-0" />
          <div aria-hidden className="hero-scrim absolute inset-0" />
          <div aria-hidden className="grain absolute inset-0" />
        </div>

        {/* The stamp, over the glass in the photograph: from a laptop up,
            where there is room beside the copy. It turns with the scroll. */}
        <Seal
          id="hero"
          text={`${settings.brand.name} · ${t(settings.brand.descriptor, locale)} · `}
          className="hero-in absolute bottom-[clamp(7rem,12vh,9rem)] right-[max(4rem,env(safe-area-inset-right))] hidden w-[10.5rem] text-cream/90 xl:grid"
        />

        <div className="hero-content container-page w-full pt-[max(9rem,30svh)] lg:pt-36">
          <div className="max-w-[62rem]">
            {/* The kicker sits inside the h1 on purpose: what he does and where
                is read as part of the heading, with the promise. */}
            <h1>
              <span className="eyebrow eyebrow-ruled hero-in block" style={{ '--d': '0.1s' } as CSSProperties}>
                {/* On a phone the line breaks at the dot whatever the font:
                    left to the width, the fallback face (wider in capitals)
                    wrapped where the real one did not, and the whole opening
                    jumped when the font arrived. */}
                {eyebrowParts.map((part, index) => (
                  <Fragment key={index}>
                    {index > 0 && <span className="eyebrow-sep"> · </span>}
                    {part}
                  </Fragment>
                ))}
              </span>
              {/* Invisible between two blocks, but without it the heading's
                  text reads "…Roma e provinciaIl cocktail bar" to a crawler. */}{' '}
              <span className="display-hero hero-title mt-5 block md:mt-8">
                {heroLines.map((line, index) => (
                  <Fragment key={index}>
                    {index > 0 && ' '}
                    <span
                      className={cn('line', heroLines.length > 1 && index === heroLines.length - 1 && 'line-last')}
                      style={{ '--i': index } as CSSProperties}
                    >
                      <span className="line-inner">{typeset(line)}</span>
                    </span>
                  </Fragment>
                ))}
              </span>
            </h1>
            <p className="lede hero-lede hero-in mt-5 max-w-[34rem] md:mt-9" style={{ '--d': '0.6s' } as CSSProperties}>
              {typeset(t(settings.hero.subtitle, locale))}
            </p>

            <div
              className="hero-actions hero-in mt-7 flex flex-wrap items-center gap-x-8 gap-y-5 md:mt-11"
              style={{ '--d': '0.7s' } as CSSProperties}
              data-cta-zone
            >
              <Link
                href={path('request', locale)}
                className="btn btn-primary"
                data-track="quote"
                data-track-location="hero"
              >
                {t(settings.hero.primaryCta, locale)}
                <span aria-hidden className="arrow">
                  →
                </span>
              </Link>
              {/* Down to the next section, not away to another page: the
                  first screen leads into the second. */}
              <a href="#servizio" className="link-more max-sm:hidden">
                <span className="label">{t(settings.hero.secondaryCta, locale)}</span>
              </a>
            </div>
          </div>

          {/* The reasons to trust a stranger with the party, at the foot of
              the picture before anything else is read. */}
          {heroFacts.length > 0 && (
            <ul
              className="hero-foot hero-in mt-12 flex flex-col gap-x-10 gap-y-2.5 border-t border-[var(--hairline)] py-5 sm:flex-row sm:flex-wrap md:mt-14"
              style={{ '--d': '0.85s' } as CSSProperties}
            >
              {heroFacts.map((fact) => (
                <li key={fact} className="flex items-center gap-3 text-sm text-ink-2">
                  <span aria-hidden className="h-px w-5 shrink-0 bg-brass" />
                  {typeset(fact)}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* ================= I. IL SERVIZIO ================= */}
      {/* Why a private bartender, in one sentence and three points, beside
          two pictures of the work. On a phone the pictures come between the
          sentence and the points (grid placement, not source order). */}
      <section id="servizio" className="section">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-x-16 lg:gap-y-0">
          <div className="lg:col-span-6 lg:row-start-1" data-reveal>
            <SectionMark numeral="I">{t(settings.service.homeEyebrow, locale)}</SectionMark>
            <h2 className="display-2 mt-6">
              <Sentences text={t(settings.service.homeTitle, locale)} />
            </h2>
            <p className="lede mt-7 max-w-xl">{typeset(t(settings.service.homeBody, locale))}</p>
          </div>

          <div className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:self-center">
            {/* The large picture and a smaller one laid over its corner, as two
                photographs on a table: the work, then the tools. Only beside
                the text: in one column (phone, tablet) the pair stood taller
                than a screen, so there the large one is enough, landscape. */}
            <div className="relative lg:pb-20">
              <div className="frame aspect-[4/3] lg:ml-auto lg:aspect-[4/5] lg:w-[88%]" data-reveal="image">
                <Media
                  src={photos.service1}
                  alt={t(photos.service1Alt, locale)}
                  sizes="(min-width: 1024px) 36vw, 100vw"
                  placeholderLabel={locale === 'en' ? 'Photo' : 'Foto'}
                />
              </div>
              <div
                className="frame stacked-photo absolute bottom-0 -left-6 hidden aspect-[4/3] w-[48%] lg:block"
                data-reveal="image"
                style={delay(0.2)}
              >
                <Media
                  src={photos.service2}
                  alt={t(photos.service2Alt, locale)}
                  sizes="18vw"
                  placeholderLabel={locale === 'en' ? 'Photo' : 'Foto'}
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 lg:row-start-2 lg:pt-14" data-reveal style={delay(0.1)}>
            <ol className="border-t border-[var(--hairline-strong)]">
              {serviceItems.map((item, index) => (
                <li
                  key={`${index}-${item.title}`}
                  className="grid grid-cols-[2.75rem_1fr] gap-x-4 border-b border-[var(--hairline)] py-6 md:grid-cols-[3.5rem_1fr]"
                >
                  <span aria-hidden className="numeral pt-0.5 text-[1.9rem] leading-none md:text-[2.3rem]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="display-3">{typeset(item.title)}</h3>
                    <p className="mt-2 max-w-md text-[0.9375rem] leading-relaxed text-ink-2">{typeset(item.body)}</p>
                  </div>
                </li>
              ))}
            </ol>
            <MoreLink href={path('packages', locale)} className="mt-8">
              {t(settings.service.homeLinkLabel, locale)}
            </MoreLink>
          </div>
        </div>
      </section>

      {/* ================= II. LE OCCASIONI ================= */}
      {/* Three kinds of party, three pictures, three pages. Each card is one
          link — picture, title and line — so the whole of it can be tapped. */}
      {/* A band of paper in either theme (.tone-day): by night it is the one
          light spread between the dark cover and the dark bands below. */}
      <section className="tone-day section overflow-hidden bg-paper-2 !pt-8 md:!pt-12">
        <Ribbon words={ribbonWords} className="mb-14 border-y border-[var(--hairline)] py-5 md:mb-20 md:py-7" />
        <div className="container-page">
          <div className="max-w-3xl" data-reveal>
            <SectionMark numeral="II">{t(settings.home.occasionsEyebrow, locale)}</SectionMark>
            <h2 className="display-2 mt-6">{typeset(t(settings.home.occasionsTitle, locale))}</h2>
          </div>

          {/* Three columns from a laptop up; on a tablet, three rows with the
              picture beside the words (three narrow columns broke every
              title over three lines); on a phone, picture over words. */}
          <ul className="mt-12 grid gap-12 md:mt-16 md:gap-10 lg:grid-cols-3">
            {occasions.map((item, index) => {
              const body = (
                <div className="md:max-lg:grid md:max-lg:grid-cols-[2fr_3fr] md:max-lg:items-center md:max-lg:gap-10">
                  <div className="frame aspect-[4/3] lg:aspect-[4/5]" data-reveal="image" style={delay(index * 0.12)}>
                    <Media
                      src={item.photo?.src ?? ''}
                      alt={item.photo?.alt ?? ''}
                      sizes="(min-width: 1024px) 30vw, (min-width: 768px) 40vw, 100vw"
                      placeholderLabel={locale === 'en' ? 'Photo' : 'Foto'}
                    />
                  </div>
                  <div data-reveal style={delay(0.12 + index * 0.12)}>
                    {/* The arrow beside the heading, not in it: the heading's
                        text is the occasion's name alone. */}
                    <div className="mt-6 flex items-baseline justify-between gap-4 md:max-lg:mt-0">
                      <h3 className="display-3">{typeset(item.title)}</h3>
                      {item.href && (
                        <span aria-hidden className="arrow shrink-0 text-base text-accent">
                          →
                        </span>
                      )}
                    </div>
                    <p className="mt-2.5 max-w-sm text-[0.9375rem] leading-relaxed text-ink-2">{typeset(item.body)}</p>
                  </div>
                </div>
              );
              return (
                <li key={`${index}-${item.title}`} className={cn(index === 1 && 'lg:mt-16')}>
                  {item.href ? (
                    <Link href={item.href} className="occasion group block">
                      {body}
                    </Link>
                  ) : (
                    body
                  )}
                </li>
              );
            })}
          </ul>

          {otherOccasions.length > 0 && (
            <p className="mt-14 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-[var(--hairline)] pt-6 text-sm text-ink-3 md:mt-20" data-reveal>
              <span>{copy.nav.otherOccasions}</span>
              {otherOccasions.map((link) => (
                <Link key={link.href} href={link.href} className="tap-target link-line text-ink-2 transition-colors hover:text-ink">
                  {link.label}
                </Link>
              ))}
            </p>
          )}
        </div>
      </section>

      {/* ================= III. LA CARTA ================= */}
      {/* The drinks: his own sentence about how he chooses them, three names
          from the list and three pictures of the light they are made in. A
          taste, not the catalogue: the list and the gallery are a link away. */}
      <section className="section render-lazy tone-night grain bg-paper">
        <div className="container-page grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5" data-reveal>
            <SectionMark numeral="III">{t(settings.home.cocktailsTitle, locale)}</SectionMark>
            {/* His own sentence, set as what it is: something he says. The
                quotation marks are drawn in the gold and hidden from screen
                readers, so the heading is read as the sentence alone. The
                opening one hangs in the margin, as a compositor would set it:
                the words, not the mark, line up with the label and the text
                below. */}
            <h2 className="display-aside relative mt-8 font-normal italic">
              <span aria-hidden className="absolute right-full top-0 pr-[0.06em] text-brass">
                “
              </span>
              {typeset(t(settings.method.title, locale))}
              <span aria-hidden className="ml-[0.08em] text-brass">
                ”
              </span>
            </h2>
            <p className="copy mt-7 max-w-xl">{typeset(t(settings.method.body, locale))}</p>

            {featured.length > 0 && (
              <ul className="bar-list mt-10 border-t border-[var(--hairline-strong)]" aria-label={t(settings.home.cocktailsTitle, locale)}>
                {featured.map((cocktail, index) => (
                  <li key={cocktail.id} className="bar-row">
                    <h3 className="flex items-baseline gap-3 text-[1.6rem] leading-tight">
                      <span aria-hidden className="bar-no">
                        N° {String(index + 1).padStart(2, '0')}
                      </span>
                      {cocktail.name}
                    </h3>
                    <span aria-hidden className="bar-leader" />
                    <p className="text-sm text-ink-3 max-sm:pl-[3.1rem]">{t(cocktail.ingredients, locale)}</p>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
              <MoreLink href={path('cocktails', locale)}>{t(settings.method.linkLabel, locale)}</MoreLink>
              <MoreLink href={path('gallery', locale)}>{copy.cta.seeGallery}</MoreLink>
            </div>
          </div>

          {/* One tall picture against two small ones, the small pair set
              lower so the edges do not line up like a grid. */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-6 lg:col-start-7 lg:grid-cols-[1.25fr_1fr] lg:gap-5">
            <div className="col-span-2 lg:col-span-1 lg:row-span-2">
              <div className="frame aspect-[4/3] lg:aspect-auto lg:h-full" data-reveal="image">
                <Media src={photos.mood1} alt={t(photos.mood1Alt, locale)} sizes="(min-width: 1024px) 28vw, 100vw" />
              </div>
            </div>
            <div className="lg:mt-16">
              <div className="frame aspect-square" data-reveal="image" style={delay(0.12)}>
                <Media src={photos.mood2} alt={t(photos.mood2Alt, locale)} sizes="(min-width: 1024px) 22vw, 50vw" />
              </div>
            </div>
            <div>
              <div className="frame aspect-square" data-reveal="image" style={delay(0.2)}>
                <Media src={photos.mood3} alt={t(photos.mood3Alt, locale)} sizes="(min-width: 1024px) 22vw, 50vw" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= IV. CHI SONO ================= */}
      <section className="section">
        <div className="container-page grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            {/* Landscape until the two columns sit side by side: a portrait
                frame filled a phone's screen, mostly with the dark top of the
                picture. Cropped from the centre, which also keeps the face of
                the portrait that will replace this stock photograph. */}
            <div className="frame aspect-[4/3] sm:aspect-[16/11] lg:aspect-[4/5]" data-reveal="image">
              <Media
                src={settings.about.imagePath}
                alt={t(settings.about.imageAlt, locale)}
                sizes="(min-width: 1024px) 38vw, 100vw"
                placeholderLabel={locale === 'en' ? 'Photo' : 'Foto'}
              />
            </div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <div data-reveal>
              <SectionMark numeral="IV">{t(settings.intro.eyebrow, locale)}</SectionMark>
              <h2 className="display-2 mt-6">{typeset(t(settings.intro.title, locale))}</h2>
              <p className="copy mt-7 max-w-xl">{typeset(t(settings.intro.body, locale))}</p>
            </div>
            {facts.length > 0 && (
              <div className="mt-10 max-w-xl" data-reveal style={delay(0.1)}>
                <p className="text-sm font-medium text-ink">{t(settings.about.factsTitle, locale)}</p>
                <ul className="mt-3 border-t border-[var(--hairline-strong)]">
                  {facts.map((fact) => (
                    <li
                      key={fact}
                      className="flex items-baseline gap-4 border-b border-[var(--hairline)] py-3.5 text-[0.9375rem] text-ink-2"
                    >
                      <span aria-hidden className="h-px w-4 shrink-0 translate-y-[-0.3em] bg-brass" />
                      {fact}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <MoreLink href={path('about', locale)} className="mt-8">
              {t(settings.intro.linkLabel, locale)}
            </MoreLink>
          </div>
        </div>
      </section>

      {/* ================= V. DOMANDE FREQUENTI ================= */}
      {/* The doubts that keep a visitor from writing — price, what he
          brings, what he needs, when he is free — answered just before the
          request, not on a page of their own. The rest are a link away. */}
      {questions.length > 0 && (
        <section className="section render-lazy bg-paper-2">
          <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5" data-reveal>
              <SectionMark numeral="V">{t(settings.home.faqTitle, locale)}</SectionMark>
              <h2 className="display-aside mt-6">{typeset(t(settings.home.faqIntro, locale))}</h2>
              <MoreLink href={path('faq', locale)} className="mt-8">
                {copy.cta.allQuestions}
              </MoreLink>
            </div>
            <div className="lg:col-span-6 lg:col-start-7" data-reveal style={delay(0.1)}>
              <FaqList faqs={questions} locale={locale} />
            </div>
          </div>
        </section>
      )}

      {/* ================= CONTATTO ================= */}
      <FinalCta locale={locale} quickStart />

      <JsonLd
        data={serviceJsonLd({
          name: serviceName[locale],
          description: t(settings.seo.defaultDescription, locale),
          url: absoluteUrl(path('home', locale)),
          locale,
        })}
      />
    </>
  );
}
