import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { publicationTypes, sortByDateDesc, type PublicationTypeInfo } from "@/content/publications";
import { eventTypes, splitEvents, type EventTypeInfo } from "@/content/events";
import {
  getEditorialEvents,
  getEditorialPublicationAuthor,
  getEditorialPublications,
} from "@/lib/editorial-content";
import { PublicationsFeature } from "./PublicationsFeature";
import { EventRows } from "./EventRows";
import { Tabs } from "./Tabs";
import { PageHero } from "./Sections";

/** /publications and /publications/[type] share this layout. */
export async function PublicationsListing({ locale, type }: { locale: Locale; type?: PublicationTypeInfo }) {
  const d = getDictionary(locale);
  const base = `/${locale}/publications`;
  const { items: publications } = await getEditorialPublications();
  const items = await Promise.all(
    sortByDateDesc(type ? publications.filter((p) => p.type === type.type) : publications).map(
      async (publication) => {
        const author = await getEditorialPublicationAuthor(
          publication.slug ?? publication.id,
          7 * 24 * 60 * 60,
        );
        return {
          ...publication,
          ...author,
          author: author.author ?? publication.author,
          authorTitle: author.authorTitle ?? publication.authorTitle,
          authorPhoto: author.authorPhoto ?? publication.authorPhoto,
        };
      },
    ),
  );

  const tabs = [
    { label: d.publications.all, href: base, count: publications.length },
    ...publicationTypes.map((t) => ({
      label: t.label[locale],
      href: `${base}/${t.slug}`,
      count: publications.filter((p) => p.type === t.type).length,
    })),
  ];

  return (
    <>
      <PageHero
        title={type ? type.label[locale] : d.publications.pageTitle}
        lead={type ? type.description[locale] : d.publications.pageLead}
      />
      <section className="section section--publication-listing">
        <div className="container">
          <Tabs tabs={tabs} current={type ? `${base}/${type.slug}` : base} label={d.publications.tabsLabel} />
          {items.length > 0 ? (
            <>
              <PublicationsFeature
                items={items}
                locale={locale}
                layout={type ? "grid" : "news"}
              />
            </>
          ) : (
            <p className="empty">{d.publications.empty}</p>
          )}
        </div>
      </section>
    </>
  );
}

/** /events and /events/[type] share this layout. */
export async function EventsListing({ locale, type }: { locale: Locale; type?: EventTypeInfo }) {
  const d = getDictionary(locale);
  const base = `/${locale}/events`;
  const { items: events } = await getEditorialEvents();
  const { upcoming, past } = splitEvents(type ? events.filter((e) => e.type === type.type) : events);

  const tabs = [
    { label: d.events.all, href: base },
    ...eventTypes.map((t) => ({ label: t.label[locale], href: `${base}/${t.slug}` })),
  ];

  return (
    <>
      <PageHero
        title={type ? type.label[locale] : d.events.pageTitle}
        lead={type ? type.description[locale] : d.events.pageLead}
      />
      <section className="section">
        <div className="container">
          <Tabs tabs={tabs} current={type ? `${base}/${type.slug}` : base} label={d.events.tabsLabel} />
          <h2 className="list-heading">{d.events.upcoming}</h2>
          {upcoming.length > 0 ? (
            <EventRows items={upcoming} locale={locale} labels={d.events} />
          ) : (
            <p className="empty">{d.events.noUpcoming}</p>
          )}
          {past.length > 0 ? (
            <>
              <h2 className="list-heading list-heading--spaced">{d.events.past}</h2>
              <EventRows items={past} locale={locale} labels={d.events} past />
            </>
          ) : null}
        </div>
      </section>
    </>
  );
}
