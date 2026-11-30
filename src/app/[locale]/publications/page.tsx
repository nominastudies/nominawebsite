import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { PublicationsListing } from "@/components/Listings";

type Params = Promise<{ locale: string }>;

export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDictionary(locale);
  return {
    title: d.publications.pageTitle,
    description: d.publications.pageLead,
    alternates: { canonical: `/${locale}/publications`, languages: { en: "/en/publications", id: "/id/publications" } },
  };
}

export default async function PublicationsPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <PublicationsListing locale={locale} />;
}
