import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { EventsListing } from "@/components/Listings";

type Params = Promise<{ locale: string }>;

// Rebuild once a day so finished events move from "Upcoming" to "Past".
export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDictionary(locale);
  return {
    title: d.events.pageTitle,
    description: d.events.pageLead,
    alternates: { canonical: `/${locale}/events`, languages: { en: "/en/events", id: "/id/events" } },
  };
}

export default async function EventsPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <EventsListing locale={locale} />;
}
