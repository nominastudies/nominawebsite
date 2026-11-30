import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { isLocale, locales } from "@/i18n/config";
import { eventTypes, getEventType, legacyEventTypeSlugs } from "@/content/events";
import { EventsListing } from "@/components/Listings";

type Params = Promise<{ locale: string; type: string }>;

export const dynamicParams = false;

// Rebuild once a day so finished events move from "Upcoming" to "Past".
export const revalidate = 86400;

export function generateStaticParams() {
  return locales.flatMap((locale) => [
    ...eventTypes.map((t) => ({ locale, type: t.slug })),
    ...legacyEventTypeSlugs.map((type) => ({ locale, type })),
  ]);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, type } = await params;
  const info = getEventType(type);
  if (!isLocale(locale) || !info) return {};
  return {
    title: info.label[locale],
    description: info.description[locale],
    alternates: {
      canonical: `/${locale}/events/${info.slug}`,
      languages: { en: `/en/events/${info.slug}`, id: `/id/events/${info.slug}` },
    },
  };
}

export default async function EventTypePage({ params }: { params: Params }) {
  const { locale, type } = await params;
  const info = getEventType(type);
  if (!isLocale(locale) || !info) notFound();
  if (type !== info.slug) permanentRedirect(`/${locale}/events/${info.slug}`);
  return <EventsListing locale={locale} type={info} />;
}
