import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { themes } from "@/content/themes";
import { sortByDateDesc } from "@/content/publications";
import { splitEvents } from "@/content/events";
import {
  getEditorialEvents,
  getEditorialPublicationAuthor,
  getEditorialPublications,
} from "@/lib/editorial-content";
import { HeroSlider } from "@/components/HeroSlider";
import { heroSlides, photoUrl } from "@/content/photos";
import { ThemeExplorer } from "@/components/ThemeExplorer";
import { PublicationsCarousel } from "@/components/PublicationsCarousel";
import { EventsCarousel } from "@/components/EventsCarousel";
import { SectionHead } from "@/components/Sections";
import { WelcomePopup } from "@/components/WelcomePopup";

type Params = Promise<{ locale: string }>;

// Rebuild once a day so event statuses stay current.
export const revalidate = 86400;

export default async function HomePage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const [{ items: editorialEvents }, { items: editorialPublications }] =
    await Promise.all([getEditorialEvents(), getEditorialPublications()]);
  const { upcoming, past } = splitEvents(editorialEvents);
  const featuredPublications = sortByDateDesc(editorialPublications.filter((item) => item.featured));
  const regularPublications = sortByDateDesc(editorialPublications.filter((item) => !item.featured));
  const latestPublications = await Promise.all(
    [...featuredPublications, ...regularPublications]
      .slice(0, 8)
      .map(async (publication) => {
        const author = await getEditorialPublicationAuthor(
          publication.slug ?? publication.id,
          7 * 24 * 60 * 60,
        );
        return {
          ...publication,
          ...author,
          author: author.author ?? publication.author,
        };
      }),
  );
  const eventCards = [
    ...upcoming.map((event) => ({
      ...event,
      isUpcoming: true,
    })),
    ...past.map((event) => ({
      ...event,
      isUpcoming: false,
    })),
  ];

  const themeItems = themes.map((t) => ({
    slug: t.slug,
    title: t.title[locale],
    summary: t.summary[locale],
    href: `/${locale}/themes/${t.slug}`,
  }));

  return (
    <div className="home-page">
      <WelcomePopup labels={dict.welcomePopup} />
      {/* Hero: photos only. The page title is kept for screen readers and search engines. */}
      <h1 className="sr-only">Nomina: Knowledge for all</h1>
      <HeroSlider
        slides={heroSlides.map((p) => ({ src: photoUrl(p, 2000), alt: p.alt[locale], position: p.position }))}
        labels={{
          carousel: dict.hero.carousel,
          slide: dict.hero.slide,
        }}
      />

      <section className="statement">
        <div className="container statement__layout">
          <div className="statement__copy">
            <p className="statement__text">{dict.hero.lead}</p>
            <p className="statement__text">{dict.statement}</p>
          </div>
          <div className="statement__video-frame">
            <iframe
              className="statement__embed"
              src="https://www.youtube-nocookie.com/embed/eR81GRET49Q?autoplay=1&mute=1&controls=0&loop=1&playlist=eR81GRET49Q&playsinline=1&disablekb=1&fs=0&modestbranding=1&iv_load_policy=3"
              title={dict.hero.lead}
              allow="autoplay; encrypted-media"
              tabIndex={-1}
              loading="eager"
            />
          </div>
        </div>
      </section>

      {/* All events */}
      {eventCards.length > 0 ? (
        <section className="section" aria-labelledby="events-title">
          <div className="container home-carousel-section">
            <div className="events-section-head">
              <h2 className="h2" id="events-title">{dict.events.heading}</h2>
              <Link
                href={`/${locale}/events`}
                className="publications-section-head__all"
                aria-label={dict.events.viewAll}
              >
                <span className="publications-section-head__all-full">{dict.events.viewAll}</span>
                <span className="publications-section-head__all-short">{dict.events.all}</span>
              </Link>
            </div>
            <EventsCarousel items={eventCards} locale={locale} labels={dict.events} />
          </div>
        </section>
      ) : null}

      {/* The six themes */}
      <section className="section section--themes" id="themes" aria-labelledby="themes-title">
        <div className="container">
          <SectionHead
            title={dict.themes.heading}
            id="themes-title"
            aside={<p>{dict.themes.intro}</p>}
          />
          <ThemeExplorer items={themeItems} readMore={dict.themes.readMore} />
        </div>
      </section>

      {/* Latest publications */}
      <section
        className="section section--publications"
        aria-labelledby="publications-title"
      >
        <div className="container home-carousel-section">
          <div className="publications-section-head">
            <h2 className="h2" id="publications-title">{dict.publications.heading}</h2>
            <Link
              href={`/${locale}/publications`}
              className="publications-section-head__all"
              aria-label={dict.publications.viewAll}
            >
              <span className="publications-section-head__all-full">{dict.publications.viewAll}</span>
              <span className="publications-section-head__all-short">{dict.publications.all}</span>
            </Link>
          </div>
          <PublicationsCarousel
            items={latestPublications}
            locale={locale}
            labels={dict.publications}
            showExcerpts={false}
          />
        </div>
      </section>
    </div>
  );
}
