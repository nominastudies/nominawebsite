import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { themes } from "./themes";
import { publications, publicationTypeInfo, publicationTypes } from "./publications";
import { events, eventTypeInfo, eventTypes } from "./events";

export type SearchItem = {
  kind: "page" | "theme" | "event" | "publication";
  title: string;
  /** Extra text that is searched but not shown. */
  text: string;
  /** Short line shown under the title. */
  meta: string;
  href: string;
  number?: number;
};

export type MenuItem = {
  title: string;
  summary: string;
  mobileSummary: string;
  href: string;
};

export type MenuGroup = {
  key: "themes" | "events" | "publications";
  label: string;
  href: string;
  intro: string;
  allLabel: string;
  items: MenuItem[];
};

/** The three dropdown menus in the header, in one language. */
export function getMenus(locale: Locale): MenuGroup[] {
  const d = getDictionary(locale);
  return [
    {
      key: "themes",
      label: d.nav.themes,
      href: `/${locale}#themes`,
      intro: d.nav.themesIntro,
      allLabel: d.nav.allThemes,
      items: themes.map((t) => ({
        title: t.title[locale],
        summary: t.teaser[locale],
        mobileSummary: t.teaser[locale],
        href: `/${locale}/themes/${t.slug}`,
      })),
    },
    {
      key: "events",
      label: d.nav.events,
      href: `/${locale}/events`,
      intro: d.nav.eventsIntro,
      allLabel: d.nav.allEvents,
      items: eventTypes.map((t) => ({
        title: t.label[locale],
        summary: t.description[locale],
        mobileSummary: t.menuSummary[locale],
        href: `/${locale}/events/${t.slug}`,
      })),
    },
    {
      key: "publications",
      label: d.nav.publications,
      href: `/${locale}/publications`,
      intro: d.nav.publicationsIntro,
      allLabel: d.nav.allPublications,
      items: publicationTypes.map((t) => ({
        title: t.label[locale],
        summary: t.description[locale],
        mobileSummary: t.menuSummary[locale],
        href: `/${locale}/publications/${t.slug}`,
      })),
    },
  ];
}

/** Everything the header search can find, in one language. */
export function getSearchIndex(locale: Locale): SearchItem[] {
  const d = getDictionary(locale);
  const themeOf = (n: number) => themes.find((t) => t.number === n);

  const pages: SearchItem[] = [
    { title: d.nav.home, text: `${d.hero.lead} ${d.statement}`, href: `/${locale}` },
    {
      title: d.nav.about,
      text: [
        d.about.lead,
        ...d.about.backgroundBody,
        d.about.vision,
        ...d.about.mission.flatMap((item) => [item.title, item.body]),
        ...d.about.initiatives.flatMap((item) => [item.title, item.body]),
      ].join(" "),
      href: `/${locale}/about`,
    },
    { title: d.nav.themes, text: d.themes.pageLead, href: `/${locale}#themes` },
    { title: d.nav.events, text: d.events.pageLead, href: `/${locale}/events` },
    ...eventTypes.map((t) => ({ title: t.label[locale], text: t.description[locale], href: `/${locale}/events/${t.slug}` })),
    { title: d.nav.publications, text: d.publications.pageLead, href: `/${locale}/publications` },
    ...publicationTypes.map((t) => ({
      title: t.label[locale],
      text: t.description[locale],
      href: `/${locale}/publications/${t.slug}`,
    })),
    { title: d.nav.contact, text: d.contact.lead, href: `/${locale}/contact` },
  ].map((p) => ({ ...p, kind: "page" as const, meta: p.text.length > 90 ? `${p.text.slice(0, 90)}…` : p.text }));

  const themeItems: SearchItem[] = themes.map((t) => ({
    kind: "theme",
    number: t.number,
    title: t.title[locale],
    meta: t.teaser[locale],
    text: [
      t.intro[locale],
      ...t.areas[locale].flatMap((area) => [area.title, area.description]),
      ...t.questions[locale],
    ].join(" "),
    href: `/${locale}/themes/${t.slug}`,
  }));

  const eventItems: SearchItem[] = events.map((e) => {
    const type = eventTypeInfo(e.type);
    return {
      kind: "event",
      number: e.theme,
      title: e.title[locale],
      meta: `${type.singular[locale]}, ${e.location[locale]}`,
      text: `${e.summary[locale]} ${themeOf(e.theme)?.title[locale] ?? ""}`,
      href: e.href ?? `/${locale}/events/${type.slug}#${e.id}`,
    };
  });

  const publicationItems: SearchItem[] = publications.map((p) => {
    const type = publicationTypeInfo(p.type);
    return {
      kind: "publication",
      number: p.theme,
      title: p.title[locale],
      meta: type.singular[locale],
      text: `${p.author ?? ""} ${themeOf(p.theme)?.title[locale] ?? ""}`,
      href: p.href ?? `/${locale}/publications/${type.slug}#${p.id}`,
    };
  });

  return [...themeItems, ...eventItems, ...publicationItems, ...pages];
}
