import { FinalCta } from '@/components/blocks/FinalCta';
import { PageHero } from '@/components/blocks/PageHero';
import { d } from '@/lib/dictionary';
import { t, type Locale } from '@/lib/i18n';
import { getCocktails } from '@/lib/queries';
import { getSettings } from '@/lib/settings';

const order = ['signature', 'classics', 'fresh', 'zero'] as const;
const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

/**
 * The cocktail list, set like a printed menu: name, ingredients, one line on
 * what it is like. It used to be a grid of photo cards, and with photographs
 * for five drinks out of fifteen most of the grid was placeholders — a list
 * reads as finished with no pictures at all, and is quicker to scan.
 *
 * The photographs still appear where there is one per drink: the three on the
 * home page, and the page builder's cocktail block (CocktailCard).
 */
export async function CocktailsPage({ locale }: { locale: Locale }) {
  const [settings, cocktails] = await Promise.all([getSettings(), getCocktails()]);
  const copy = d(locale);

  const grouped = order
    .map((category) => ({ category, items: cocktails.filter((c) => c.category === category) }))
    .filter((group) => group.items.length > 0);

  return (
    <>
      <PageHero
        eyebrow={t(settings.brand.descriptor, locale)}
        title={t(settings.home.cocktailsTitle, locale)}
        intro={t(settings.home.cocktailsIntro, locale)}
      >
        {grouped.length > 1 && (
          <nav aria-label={copy.nav.cocktails} className="mt-8 flex flex-wrap gap-2">
            {grouped.map((group) => (
              <a
                key={group.category}
                href={`#${group.category}`}
                className="menu-chip"
              >
                {copy.cocktails[group.category]}
              </a>
            ))}
          </nav>
        )}
      </PageHero>

      {/* Each family of drinks a chapter of the card: its numeral and name
          on the left, the drinks as on a printed bar list on the right —
          number, name, a dotted leader, the ingredients, then one line. */}
      <section className="section">
        <div className="container-page grid gap-16 md:gap-24">
          {grouped.map((group, groupIndex) => (
            <div key={group.category} id={group.category} className="grid scroll-mt-28 gap-6 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-3">
                <div className="lg:sticky lg:top-28">
                  <p aria-hidden className="numeral text-[1.1rem] italic">
                    {ROMAN[groupIndex] ?? groupIndex + 1}
                  </p>
                  <h2 className="display-3 mt-2">{copy.cocktails[group.category]}</h2>
                  <p className="mt-2 text-sm text-ink-3">
                    {group.items.length} {locale === 'en' ? 'drinks' : 'drink'}
                  </p>
                </div>
              </div>
              <ol className="bar-list border-t border-[var(--hairline-strong)] lg:col-span-9">
                {group.items.map((cocktail, index) => (
                  <li key={cocktail.id} className="py-1">
                    <div className="bar-row !pb-1">
                      <h3 className="flex items-baseline gap-3 font-[family-name:var(--font-display)] text-[1.7rem] leading-tight">
                        <span aria-hidden className="bar-no">
                          N° {String(index + 1).padStart(2, '0')}
                        </span>
                        {cocktail.name}
                      </h3>
                      <span aria-hidden className="bar-leader" />
                      <p className="text-sm text-accent max-sm:pl-[3.1rem]">{t(cocktail.ingredients, locale)}</p>
                    </div>
                    <p className="max-w-2xl pb-4 pl-[3.1rem] text-[0.95rem] leading-relaxed text-ink-2">
                      {t(cocktail.description, locale)}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      <FinalCta locale={locale} />
    </>
  );
}
