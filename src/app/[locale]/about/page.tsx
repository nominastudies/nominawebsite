import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Photo } from "@/components/Photo";
import { PageHero, SectionHead } from "@/components/Sections";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.about.pageTitle,
    description: dict.about.lead,
    alternates: { canonical: `/${locale}/about`, languages: { en: "/en/about", id: "/id/about" } },
  };
}

export default async function AboutPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const a = dict.about;

  return (
    <div className="about-page">
      <PageHero
        title={a.pageTitle}
        lead={a.lead}
      />

      <section className="section about-background" aria-labelledby="background-title">
        <div className="container">
          <div className="about-background__content">
            <h2 className="h2" id="background-title">{a.backgroundHeading}</h2>
            <div className="prose about-background__copy">
              <div>
                {a.backgroundBody.map((p) => <p key={p}>{p}</p>)}
              </div>
              <Photo
                className="about-background__image"
                src="/images/about-nomina-3.webp"
                alt="Nomina community gathering in a library"
                position="center"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section section--navy about-purpose" aria-label={`${a.visionHeading} and ${a.missionHeading}`}>
        <div className="container about-purpose__grid">
          <div className="about-purpose__vision">
            <p className="about-eyebrow">{a.visionHeading}</p>
            <p className="about-purpose__statement">{a.vision}</p>
          </div>
          <div className="about-purpose__mission">
            <h2 className="about-eyebrow">{a.missionHeading}</h2>
            <ol>
              {a.mission.map((item, index) => (
                <li key={item.title}>
                  <span className="about-purpose__number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="section about-researchers" aria-labelledby="researchers-title">
        <div className="container">
          <SectionHead
            title={a.researchersHeading}
            id="researchers-title"
          />
          <ul className="about-researchers__grid" aria-hidden="true">
            {Array.from({ length: 4 }, (_, index) => (
              <li className="about-profile__slot" key={index} />
            ))}
          </ul>
        </div>
      </section>

      <section className="section about-staff" aria-labelledby="staff-title">
        <div className="container">
          <SectionHead title={a.staffHeading} id="staff-title" />
          <ul className="about-staff__grid" aria-hidden="true">
            {Array.from({ length: 4 }, (_, index) => (
              <li className="about-profile__slot" key={index} />
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
