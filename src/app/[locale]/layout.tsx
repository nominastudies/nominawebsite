import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { site } from "@/content/site";
import { getMenus, getSearchIndex } from "@/content/search";
import { SiteChrome } from "@/components/SiteChrome";

type Params = Promise<{ locale: string }>;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#03263a",
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    metadataBase: new URL(site.url),
    title: {
      default: `Nomina — ${site.tagline}`,
      template: "%s — Nomina",
    },
    description: dict.meta.description,
    alternates: {
      canonical: `/${locale}`,
      languages: { en: "/en", id: "/id" },
    },
    openGraph: {
      title: `Nomina — ${site.tagline}`,
      description: dict.meta.description,
      siteName: "Nomina",
      locale: locale === "id" ? "id_ID" : "en_US",
      type: "website",
      images: ["/brand/nomina-logo-navy.png"],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Params;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <html lang={locale} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <SiteChrome
          locale={locale}
          dict={dict}
          menus={getMenus(locale)}
          searchIndex={getSearchIndex(locale)}
        >
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
