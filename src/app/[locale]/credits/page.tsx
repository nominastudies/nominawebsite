import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { photos, photoUrl } from "@/content/photos";
import { Photo } from "@/components/Photo";
import { PageHero } from "@/components/Sections";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.credits.pageTitle,
    alternates: { canonical: `/${locale}/credits`, languages: { en: "/en/credits", id: "/id/credits" } },
  };
}

export default async function CreditsPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <>
      <PageHero title={dict.credits.pageTitle} lead={dict.credits.lead} />
      <section className="section">
        <div className="container">
          <ul className="credits">
            {Object.entries(photos).map(([key, p]) => (
              <li key={key} className="credits__item">
                <Photo className="credits__photo" src={photoUrl(p, 480)} alt="" position={p.position} />
                <div>
                  <p className="credits__alt">{p.alt[locale]}</p>
                  <p className="credits__by">{p.credit}</p>
                  {p.page ? (
                    <a className="text-link" href={p.page} target="_blank" rel="noopener noreferrer">
                      {dict.credits.source}
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
