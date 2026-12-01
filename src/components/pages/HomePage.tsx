import { Fragment, type CSSProperties, type ReactNode } from 'react';
import Link from 'next/link';
import { Media, mediaExists } from '@/components/Media';
import { FaqList } from '@/components/blocks/FaqList';
import { OccasionSlider } from '@/components/blocks/OccasionSlider';
import { Seal } from '@/components/blocks/Ornaments';
import { JsonLd } from '@/components/JsonLd';
import { d } from '@/lib/dictionary';
import { t, tList, type Locale } from '@/lib/i18n';
import { getFaqs, getFeaturedCocktails, getMediaAlt, getNavigationLandings } from '@/lib/queries';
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

/** The arrow inside a card's circle: drawn, so it sits on the circle's centre. */
function ArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * The home page, one argument from top to bottom, each part answering the
 * question the one before it raises:
 *
 *   opening  what it is, where, the button                       (hero)
 *   I        why have a bartender at all                         (service)
 *   II       for which party — every party, three pictures       (occasions)
 *   III      the drinks, and the one thing that is his           (dark band)
 *   IV       who he is, with the facts                           (about)
 *   V        the doubts left before writing                      (questions)
 *
 * and then the footer: the closing band with the first questions of the
 * request was taken off the home on 1 December 2026 (docs/19) — the button
 * of the opening, the header, the phone's bar and the footer all lead to the
 * request form. The service page, the party pages and the drinks list are a
 * link away for whoever wants more, and not repeated here. The bands
 * alternate in either theme: night (.tone-night), the page, one band of paper
 * (.tone-day, the occasions), and the questions on the page's second
 * surface, which steps down in tone to the night of the footer. Every
 * section is spaced with the same scale (globals.css, "Vertical rhythm"):
 * 116px above and below on a laptop, 72px on a phone, and the same gaps
 * inside — chapter mark to heading, heading to text, text to content,
 * content to link. Every photograph is a setting (Home · Fotografie, or the
 * hero and portrait), so the temporary stock pictures are replaced from the
 * panel, not here. See docs/04-design-system.md and docs/13-brand-voice.md.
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
  // The opening photograph is the first thing the page shows, not a texture:
  // it is described with the words written for it in the media library
  // (Media → testo alternativo), as the party pages describe theirs. Empty
  // only when nobody has written them yet.
  const heroAlt = heroImage ? await getMediaAlt(heroImage, locale) : '';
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
  // The slider names every party page linked from the site, in menu order,
  // and opens each one: the three with a card below and the two without
  // (18th birthdays, graduations), which have no pills of their own here.
  const slides = landings.map((landing) => ({
    label: landingNavLabel(t(landing.heroTitle, locale), locale),
    href: landingPath(locale === 'en' ? landing.slugEn : landing.slugIt, locale),
  }));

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
        <div className="hero-media pointer-events-none absolute inset-0 -z-10 max-lg:bottom-auto max-lg:h-[min(100%,84svh)]">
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
                  alt={heroAlt}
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
            where there is room beside the copy. A quiet mark — smaller and
            softer than it was, and it turns by a few degrees at most while
            the opening is on screen (globals.css, "Seal") — so the eye goes
            to the headline and the button, not to it. */}
        <Seal
          id="hero"
          text={`${settings.brand.name} · ${t(settings.brand.descriptor, locale)} · `}
          className="hero-in absolute bottom-[clamp(7.5rem,13vh,9.5rem)] right-[max(4rem,env(safe-area-inset-right))] hidden w-[9.5rem] text-cream/70 xl:grid"
        />

        <div className="hero-content container-page w-full pt-[max(9rem,30svh)] lg:pt-28">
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
            <p className="lede hero-lede hero-in mt-5 max-w-[34rem] md:mt-8" style={{ '--d': '0.6s' } as CSSProperties}>
              {typeset(t(settings.hero.subtitle, locale))}
            </p>

            <div
              className="hero-actions hero-in mt-7 flex flex-wrap items-center gap-x-8 gap-y-5 md:mt-10"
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
              className="hero-foot hero-in mt-12 flex flex-col gap-x-10 gap-y-2.5 border-t border-[var(--hairline)] py-5 sm:flex-row sm:flex-wrap md:py-6"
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
      {/* Why a private bartender: a sentence, three points, two pictures of
          the work. Three arrangements of the same three blocks, by grid
          placement rather than source order:
            phone    heading · picture · points
            tablet   heading over a row of the two pictures + points
            laptop   heading and points on the left, the two pictures on
                     the right from the chapter mark down to the link. */}
      <section id="servizio" className="section">
        <div className="container-page grid gap-y-block md:grid-cols-12 md:gap-x-10 lg:gap-x-gutter">
          <div className="md:col-span-12 lg:col-span-7 lg:row-start-1" data-reveal>
            <SectionMark numeral="I">{t(settings.service.homeEyebrow, locale)}</SectionMark>
            <h2 className="display-2 mt-eyebrow">
              <Sentences text={t(settings.service.homeTitle, locale)} />
            </h2>
            <p className="lede mt-title max-w-xl">{typeset(t(settings.service.homeBody, locale))}</p>
          </div>

          {/* Two prints one above the other, the work over the tools, with
              the gap of every mosaic on the site between them — no longer the
              small one laid over the corner of the large one, which read as
              dropped there and ended at a different height at every width.
              From a tablet up the pair fills the height of the words beside
              it (3 : 2), so pictures and text begin and end on the same
              lines; on a phone, the work alone. */}
          <div className="flex flex-col gap-4 md:col-span-5 md:row-start-2 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:gap-6">
            <div className="frame aspect-[4/3] md:aspect-auto md:min-h-[13rem] md:flex-[3]" data-reveal="image">
              <Media
                src={photos.service1}
                alt={t(photos.service1Alt, locale)}
                sizes="(min-width: 1024px) 34vw, (min-width: 768px) 40vw, 100vw"
                placeholderLabel={locale === 'en' ? 'Photo' : 'Foto'}
              />
            </div>
            <div className="frame hidden md:block md:min-h-[8.5rem] md:flex-[2]" data-reveal="image" style={delay(0.15)}>
              <Media
                src={photos.service2}
                alt={t(photos.service2Alt, locale)}
                sizes="(min-width: 1024px) 34vw, 40vw"
                placeholderLabel={locale === 'en' ? 'Photo' : 'Foto'}
              />
            </div>
          </div>

          <div className="md:col-span-7 md:row-start-2 lg:col-span-7 lg:col-start-1 lg:row-start-2" data-reveal style={delay(0.1)}>
            <ol className="item-list">
              {serviceItems.map((item, index) => (
                <li key={`${index}-${item.title}`}>
                  <span aria-hidden className="num-item">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="title-item">{typeset(item.title)}</h3>
                    <p className="item-body">{typeset(item.body)}</p>
                  </div>
                </li>
              ))}
            </ol>
            <MoreLink href={path('packages', locale)} className="mt-cta">
              {t(settings.service.homeLinkLabel, locale)}
            </MoreLink>
          </div>
        </div>
      </section>

      {/* ================= II. LE OCCASIONI ================= */}
      {/* A band of paper in either theme (.tone-day): by night it is the one
          light spread of the page, between the dark bands. The slider of the
          parties opens it; then the heading on its own, and three cards on
          one line — aligned, not staggered, so the three titles read as one
          row, and parted by a hairline. Each card is one link: picture,
          title, line, the circle that fills. */}
      <section className="tone-day overflow-clip bg-paper-2 pb-section pt-band">
        <OccasionSlider
          slides={slides}
          label={copy.nav.occasionsSlider}
          previousLabel={copy.nav.previousOccasion}
          nextLabel={copy.nav.nextOccasion}
          pauseLabel={copy.nav.pauseOccasions}
          playLabel={copy.nav.playOccasions}
          className="occasion-slider border-y border-[var(--hairline)]"
        />

        <div className="container-page mt-block">
          <div data-reveal>
            <SectionMark numeral="II">{t(settings.home.occasionsEyebrow, locale)}</SectionMark>
            <h2 className="display-2 mt-eyebrow">{typeset(t(settings.home.occasionsTitle, locale))}</h2>
          </div>

          {/* Three columns from a laptop up; on a tablet, three rows with the
              picture beside the words (three narrow columns broke every title
              over three lines); on a phone, picture over words. From a laptop
              each card is three rows of one shared grid (subgrid): picture,
              title, line — so a title on two lines pushes the other two lines
              down with it, the three texts start on the same line and the
              three cards end on the same line. Between two occasions a
              hairline (globals.css, "occasion-grid"): a column rule beside
              the words from a laptop up, a rule across between the rows on a
              tablet and a phone. */}
          <ul className="occasion-grid section-body grid lg:grid-cols-3 lg:gap-x-10">
            {occasions.map((item, index) => {
              const body = (
                <div className="md:max-lg:grid md:max-lg:grid-cols-[2fr_3fr] md:max-lg:items-center md:max-lg:gap-10 lg:row-span-3 lg:grid lg:grid-rows-subgrid">
                  <div className="frame aspect-[4/3] lg:aspect-[4/5]" data-reveal="image" style={delay(index * 0.1)}>
                    <Media
                      src={item.photo?.src ?? ''}
                      alt={item.photo?.alt ?? ''}
                      sizes="(min-width: 1024px) 30vw, (min-width: 768px) 38vw, 100vw"
                      placeholderLabel={locale === 'en' ? 'Photo' : 'Foto'}
                    />
                  </div>
                  <div className="mt-6 md:max-lg:mt-0 lg:row-span-2 lg:grid lg:grid-rows-subgrid" data-reveal style={delay(0.1 + index * 0.1)}>
                    {/* The circle beside the heading, not in it: the heading's
                        text is the occasion's name alone. It sits on the
                        middle of the title's first line (globals.css). */}
                    <div className="flex items-start justify-between gap-6">
                      <h3 className="display-3">{typeset(item.title)}</h3>
                      {item.href && (
                        <span aria-hidden className="arrow-circle">
                          <ArrowIcon />
                        </span>
                      )}
                    </div>
                    <p className="mt-3 max-w-sm text-[0.9375rem] leading-relaxed text-ink-2">{typeset(item.body)}</p>
                  </div>
                </div>
              );
              return (
                <li key={`${index}-${item.title}`} className="lg:row-span-3 lg:grid lg:grid-rows-subgrid">
                  {item.href ? (
                    <Link href={item.href} className="occasion group block lg:row-span-3 lg:grid lg:grid-rows-subgrid">
                      {body}
                    </Link>
                  ) : (
                    body
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ================= III. LA CARTA ================= */}
      {/* The drinks. His own sentence about how he chooses them runs across
          the band, set as what it is: something he says. Under it, the way he
          works and three names from the list, set as a bar card. */}
      <section className="section render-lazy tone-night grain bg-paper">
        <div className="container-page">
          <div data-reveal>
            <SectionMark numeral="III">{t(settings.home.cocktailsTitle, locale)}</SectionMark>
            {/* The quotation marks are drawn in the gold and hidden from screen
                readers, so the heading is read as the sentence alone. The
                opening one is set in the line, as the first character of the
                sentence: it used to hang in the margin, and in a 20px phone
                gutter it ended 8px from the edge of the screen. */}
            <h2 className="display-2 mt-eyebrow max-w-[19em] font-normal italic">
              <span aria-hidden className="mr-[0.05em] text-brass">
                “
              </span>
              {typeset(t(settings.method.title, locale))}
              <span aria-hidden className="ml-[0.08em] text-brass">
                ”
              </span>
            </h2>
          </div>

          {/* No pictures (1 December 2026, docs/19): the card is the words.
              From a laptop up the way he works on the left, with the way to
              the whole list under it, and the three drinks on the right as
              on a printed bar card — the link ends on the line of the last
              drink, so both columns finish together. On a phone: the
              sentence, the drinks, the link. */}
          <div className="mt-block grid lg:grid-cols-12 lg:gap-x-gutter">
            <p className="lede max-w-xl lg:col-span-5 lg:row-start-1" data-reveal>
              {typeset(t(settings.method.body, locale))}
            </p>
            {featured.length > 0 && (
              <ul
                className="bar-list mt-block border-t border-[var(--hairline-strong)] lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:mt-0"
                aria-label={t(settings.home.cocktailsTitle, locale)}
                data-reveal
                style={delay(0.1)}
              >
                {featured.map((cocktail, index) => (
                  <li key={cocktail.id} className="bar-row">
                    {/* The number beside the heading, not in it: the heading
                        is the drink's name alone (docs/20, I3). */}
                    <div className="flex items-baseline gap-3">
                      <span aria-hidden className="bar-no">
                        N° {String(index + 1).padStart(2, '0')}
                      </span>
                      <h3 className="text-[1.6rem] leading-tight">{cocktail.name}</h3>
                    </div>
                    <span aria-hidden className="bar-leader" />
                    <p className="bar-ingr text-sm text-ink-3">{t(cocktail.ingredients, locale)}</p>
                  </li>
                ))}
              </ul>
            )}
            <MoreLink
              href={path('cocktails', locale)}
              className="mt-cta justify-self-start lg:col-span-5 lg:row-start-2 lg:self-end"
            >
              {t(settings.method.linkLabel, locale)}
            </MoreLink>
          </div>
        </div>
      </section>

      {/* ================= IV. CHI SONO ================= */}
      {/* Who he is, with the facts. Picture and words side by side from a
          tablet up (one column of 700px pictures was a screen of photograph
          before a word about him), the picture over the words on a phone. */}
      <section className="section">
        <div className="container-page grid gap-y-block md:grid-cols-12 md:items-start md:gap-x-10 lg:gap-x-gutter">
          {/* Beside the words from a tablet up, and travelling with them while
              they are read: centred on a long column it floated in the middle
              of an empty band at 1024px. */}
          <div className="md:sticky md:top-28 md:col-span-5">
            {/* Landscape on a phone: a portrait frame filled the screen, mostly
                with the dark top of the picture. Cropped from the centre,
                which also keeps the face of the portrait that will replace
                this stock photograph. */}
            {/* A taller print beside the longer column of a tablet (3:4), the
                laptop's 4:5 from 1024px. */}
            <div className="frame aspect-[4/3] md:aspect-[3/4] lg:aspect-[4/5]" data-reveal="image">
              <Media
                src={settings.about.imagePath}
                alt={t(settings.about.imageAlt, locale)}
                sizes="(min-width: 1024px) 36vw, (min-width: 768px) 40vw, 100vw"
                placeholderLabel={locale === 'en' ? 'Photo' : 'Foto'}
              />
            </div>
          </div>
          <div className="md:col-span-7 lg:col-span-6 lg:col-start-7">
            <div data-reveal>
              <SectionMark numeral="IV">{t(settings.intro.eyebrow, locale)}</SectionMark>
              <h2 className="display-2 mt-eyebrow">{typeset(t(settings.intro.title, locale))}</h2>
              <p className="lede mt-title max-w-xl">{typeset(t(settings.intro.body, locale))}</p>
            </div>
            {/* The training as a short card of facts: the same rule, number
                and spacing as the about page. */}
            {facts.length > 0 && (
              <div className="mt-block max-w-xl" data-reveal style={delay(0.1)}>
                <p className="eyebrow">{t(settings.about.factsTitle, locale)}</p>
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
            <MoreLink href={path('about', locale)} className="mt-cta">
              {t(settings.intro.linkLabel, locale)}
            </MoreLink>
          </div>
        </div>
      </section>

      {/* ================= V. DOMANDE FREQUENTI ================= */}
      {/* The doubts that keep a visitor from writing — price, what he
          brings, what he needs, when he is free — answered just before the
          request. On the page's second surface (paper-2) in the visitor's
          own theme, not on a band of ivory: by night the end of the page now
          steps down — charcoal, espresso, the deepest night of the close —
          where an ivory band between two dark ones flashed on and off right
          before the request. The occasions remain the one light spread. By
          day nothing changes: ivory, beige, night. The rest are a link away. */}
      {questions.length > 0 && (
        <section className="section render-lazy bg-paper-2">
          <div className="container-page grid gap-y-block lg:grid-cols-12 lg:gap-x-gutter">
            <div className="lg:col-span-5" data-reveal>
              <SectionMark numeral="V">{t(settings.home.faqTitle, locale)}</SectionMark>
              <h2 className="display-2 mt-eyebrow">{typeset(t(settings.home.faqIntro, locale))}</h2>
              <MoreLink href={path('faq', locale)} className="mt-cta">
                {copy.cta.allQuestions}
              </MoreLink>
            </div>
            <div className="lg:col-span-7" data-reveal style={delay(0.1)}>
              <FaqList faqs={questions} locale={locale} />
            </div>
          </div>
        </section>
      )}

      {/* The service, made of the parties the slider opens: each one is the
          Service of its own page, under the same @id (docs/20, I5). */}
      <JsonLd
        data={serviceJsonLd({
          name: serviceName[locale],
          description: t(settings.seo.defaultDescription, locale),
          url: absoluteUrl(path('home', locale)),
          locale,
          occasions: landings.map((landing) => ({
            name: t(landing.heroTitle, locale),
            url: absoluteUrl(landingPath(locale === 'en' ? landing.slugEn : landing.slugIt, locale)),
          })),
        })}
      />
    </>
  );
}
