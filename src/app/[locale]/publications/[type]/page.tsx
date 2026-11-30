import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n/config";
import { getPublicationType, publicationTypes } from "@/content/publications";
import { PublicationsListing } from "@/components/Listings";

type Params = Promise<{ locale: string; type: string }>;

export const revalidate = 86400;
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => publicationTypes.map((t) => ({ locale, type: t.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, type } = await params;
  const info = getPublicationType(type);
  if (!isLocale(locale) || !info) return {};
  return {
    title: info.label[locale],
    description: info.description[locale],
    alternates: {
      canonical: `/${locale}/publications/${type}`,
      languages: { en: `/en/publications/${type}`, id: `/id/publications/${type}` },
    },
  };
}

export default async function PublicationTypePage({ params }: { params: Params }) {
  const { locale, type } = await params;
  const info = getPublicationType(type);
  if (!isLocale(locale) || !info) notFound();
  return <PublicationsListing locale={locale} type={info} />;
}
