import type { ReactNode } from 'react';
import { analyticsEnabled } from '@/lib/env';
import { d } from '@/lib/dictionary';
import { t, type Locale } from '@/lib/i18n';
import { getPublishedPages } from '@/lib/cms';
import { getLandingPages, getNavigationLandings, getPosts } from '@/lib/queries';
import { landingNavLabel, landingPath, path } from '@/lib/routes';
import { getSettings } from '@/lib/settings';
import type { Theme } from '@/lib/theme';
import { telLink, whatsappLink } from '@/lib/utils';
import { Footer } from './Footer';
import { Header } from './Header';
import { ConversionTracking } from './ConversionTracking';
import { MobileActionBar } from './MobileActionBar';
import { ScrollReveal } from './ScrollReveal';
import { SourceTracker } from '@/components/request/SourceTracker';
import type { SlugPair } from './LanguageSwitcher';

/**
 * Assembles the chrome around every public page: header, footer and the
 * persistent mobile CTA. Doing it here (rather than in the layout) keeps all
 * the settings and navigation reads in one place.
 */
export async function SiteShell({
  locale,
  theme,
  children,
}: {
  locale: Locale;
  /** The theme the page was rendered in, read from the visitor's cookie. */
  theme: Theme;
  children: ReactNode;
}) {
  // Two different lists on purpose: the menu shows only the landings marked for
  // navigation, but the language switcher needs the slug pair of *every* page,
  // otherwise switching language on a PPC-only landing dropped you on the home.
  const [settings, allLandings, navLandings, posts, cmsPages] = await Promise.all([
    getSettings(),
    getLandingPages(),
    getNavigationLandings(),
    getPosts(),
    getPublishedPages(),
  ]);
  const copy = d(locale);

  const slugPairs: SlugPair[] = [
    ...allLandings.map((l) => ({ it: l.slugIt, en: l.slugEn })),
    ...posts.map((p) => ({ it: p.slugIt, en: p.slugEn })),
    // Without these, switching language on a page built in the panel dropped
    // the visitor on the home page instead of the same page in Italian.
    ...cmsPages.map((page) => ({ it: page.slugIt, en: page.slugEn })),
  ];

  // The party pages: in the footer, and on the home as its occasions. Not in
  // the header any more, where a dropdown of them scattered the first visit.
  const eventLinks = navLandings.map((landing) => ({
    label: landingNavLabel(t(landing.heroTitle, locale), locale),
    href: landingPath(locale === 'en' ? landing.slugEn : landing.slugIt, locale),
  }));
  // Pages built in the panel and marked for the menu. They used to join the
  // party pages in that dropdown; with it gone they would have had no link
  // at all, so they go with the other pages in the footer.
  const panelLinks = cmsPages
    .filter((page) => page.inNavigation)
    .map((page) => ({
      label: t(page.title, locale),
      href: `/${locale}/${locale === 'en' ? page.slugEn : page.slugIt}`,
    }));

  const whatsappHref = whatsappLink(settings.contact.whatsapp, t(settings.contact.whatsappMessage, locale));
  const quoteHref = path('request', locale);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-accent focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-paper"
      >
        {locale === 'en' ? 'Skip to content' : 'Vai al contenuto'}
      </a>

      <Header
        locale={locale}
        brandName={settings.brand.name}
        homeHref={path('home', locale)}
        links={[
          { label: copy.nav.packages, href: path('packages', locale), note: copy.menu.packagesNote },
          { label: copy.nav.cocktails, href: path('cocktails', locale), note: copy.menu.cocktailsNote },
          { label: copy.nav.about, href: path('about', locale), note: copy.menu.aboutNote },
          { label: copy.nav.faqShort, href: path('faq', locale), note: copy.menu.faqNote },
        ]}
        occasionLinks={eventLinks}
        moreLinks={[
          { label: copy.nav.gallery, href: path('gallery', locale) },
          { label: copy.nav.partners, href: path('partners', locale) },
          { label: copy.nav.journal, href: path('journal', locale) },
          ...panelLinks,
        ]}
        ctaLabel={copy.cta.quote}
        ctaLongLabel={copy.cta.quoteLong}
        ctaHref={quoteHref}
        whatsappHref={whatsappHref}
        whatsappLabel={copy.cta.whatsappLong}
        availability={t(settings.contact.availability, locale)}
        slugPairs={slugPairs}
        menuLabel={copy.nav.menu}
        closeLabel={copy.nav.close}
        menuCopy={{
          open: copy.menu.open,
          close: copy.menu.close,
          pages: copy.menu.pages,
          occasions: copy.menu.occasions,
          more: copy.menu.more,
          language: copy.menu.language,
          current: copy.menu.current,
        }}
        theme={theme}
        themeLabels={{
          label: copy.nav.darkTheme,
          toLight: copy.nav.toLightTheme,
          toDark: copy.nav.toDarkTheme,
        }}
      />

      {/* tabIndex={-1} is what makes the skip link actually work: without it the
          browser scrolls to the anchor but leaves focus on <body>, so the next
          Tab goes back to the navigation the visitor just asked to skip. */}
      <main id="main" tabIndex={-1} className="flex min-h-screen flex-col pt-16 outline-none md:pt-20">
        {children}
      </main>

      <Footer
        locale={locale}
        brandName={settings.brand.name}
        descriptor={t(settings.brand.descriptor, locale)}
        claim={t(settings.brand.claim, locale)}
        serviceArea={t(settings.contact.serviceArea, locale)}
        availability={t(settings.contact.availability, locale)}
        email={settings.contact.email}
        phone={settings.contact.phone}
        phoneHref={telLink(settings.contact.phone)}
        whatsappHref={whatsappHref}
        instagram={settings.social.instagram}
        tiktok={settings.social.tiktok}
        legalName={settings.brand.legalName}
        vatNumber={settings.brand.vatNumber}
        columns={[
          {
            title: copy.footer.explore,
            links: [
              { label: copy.nav.packages, href: path('packages', locale) },
              { label: copy.nav.cocktails, href: path('cocktails', locale) },
              { label: copy.nav.gallery, href: path('gallery', locale) },
              { label: copy.nav.about, href: path('about', locale) },
              { label: copy.nav.faq, href: path('faq', locale) },
              { label: copy.nav.partners, href: path('partners', locale) },
              // Out of the header since the brand-voice rewrite: three guides
              // are worth keeping for search, not worth a place in the menu.
              { label: copy.nav.journal, href: path('journal', locale) },
              ...panelLinks,
            ],
          },
          { title: copy.footer.events, links: eventLinks },
        ]}
        quoteLabel={copy.cta.quote}
        quoteHref={quoteHref}
        legalLinks={[
          { label: copy.footer.privacy, href: path('privacy', locale) },
          { label: copy.footer.cookies, href: path('cookies', locale) },
        ]}
        labels={{
          contact: copy.footer.contact,
          follow: copy.footer.follow,
          rights: copy.footer.rights,
          backToTop: copy.footer.backToTop,
        }}
      />

      <MobileActionBar
        quoteHref={quoteHref}
        quoteLabel={copy.cta.quote}
        whatsappHref={whatsappHref}
        whatsappLabel={copy.cta.whatsapp}
        regionLabel={copy.nav.quickActions}
        hideOnPaths={[path('request', locale), path('thanks', locale)]}
      />

      <ScrollReveal />

      {/* Where the visit started — UTM, referrer, first page — recorded on the
          first page of the session, whichever it is. It used to run on the
          request page only, so a visitor who arrived on the home from Google
          Business Profile or an Instagram bio link (both tagged with UTM, see
          docs/06 and docs/08) and then opened the form was attributed to the
          form page, with the campaign lost. Same data, sessionStorage only. */}
      <SourceTracker />

      {/* Only shipped when there is somewhere to send the events. */}
      {analyticsEnabled && <ConversionTracking quotePaths={[path('request', 'it'), path('request', 'en')]} />}
    </>
  );
}
