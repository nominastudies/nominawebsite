import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getTheme, themes } from "@/content/themes";
import { splitEvents } from "@/content/events";
import { getEditorialEvents } from "@/lib/editorial-content";
import { EventRows } from "@/components/EventRows";
import { PageHero, SectionHead } from "@/components/Sections";

type Params = Promise<{ locale: string; slug: string }>;

export const dynamicParams = false;

// Rebuild once a day so the upcoming events list stays current.
export const revalidate = 86400;

export function generateStaticParams() {
  return locales.flatMap((locale) => themes.map((t) => ({ locale, slug: t.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const theme = getTheme(slug);
  if (!isLocale(locale) || !theme) return {};
  return {
    title: theme.title[locale],
    description: theme.summary[locale],
    alternates: {
      canonical: `/${locale}/themes/${slug}`,
      languages: { en: `/en/themes/${slug}`, id: `/id/themes/${slug}` },
    },
  };
}

export default async function ThemePage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  const theme = getTheme(slug);
  if (!isLocale(locale) || !theme) notFound();
  const dict = getDictionary(locale);

  const { items: editorialEvents } = await getEditorialEvents();
  const themeEvents = splitEvents(editorialEvents.filter((e) => e.theme === theme.number)).upcoming;

  return (
    <div className="theme-detail">
      <PageHero
        title={theme.title[locale]}
        lead={theme.teaser[locale]}
      >
        <p className="crumb">
          <Link href={`/${locale}#themes`} className="btn btn--brass">
            {dict.themes.allThemes}
          </Link>
        </p>
      </PageHero>

      <section className="section theme-detail__explore" aria-labelledby="scope-content-title">
        <div className="container">
          <SectionHead title={dict.themes.scopeContentHeading} id="scope-content-title" />
          <div className="split theme-detail__explore-content">
            <div className="theme-detail__narrative">
              <p>{theme.summary[locale]}</p>
              <p>{theme.intro[locale]}</p>
              <p>{theme.commitment[locale]}</p>
            </div>
            <div className="theme-detail__focus">
              <p className="label" id="focus-areas-title">{dict.themes.focusAreas}</p>
              <ul className="tx tx--focus" aria-labelledby="focus-areas-title">
                {theme.areas[locale].map((area) => (
                  <li key={area.title} className="tx__item">
                    <details className="tx__details">
                      <summary className="tx__trigger">
                        <span className="tx__title">{area.title}</span>
                        <span className="tx__icon" aria-hidden="true" />
                      </summary>
                      <div className="tx__panel">
                        <p className="tx__description">{area.description}</p>
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {themeEvents.length > 0 ? (
        <section className="section" aria-labelledby="events-title">
          <div className="container">
            <div className="section-head">
              <h2 className="h2" id="events-title">{dict.themes.relatedEvents}</h2>
              <div className="section-head__aside">
                <Link href={`/${locale}/events`} className="text-link">{dict.themes.browseEvents}</Link>
              </div>
            </div>
            <EventRows items={themeEvents} locale={locale} labels={dict.events} />
          </div>
        </section>
      ) : null}

      <section className="section section--brass" aria-labelledby="questions-title">
        <div className="container split">
          <h2 className="h2" id="questions-title">{dict.themes.keyQuestions}</h2>
          <ul className="questions">
            {theme.questions[locale].map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </div>
      </section>

    </div>
  );
}
