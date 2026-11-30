import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { site, socialProfiles } from "@/content/site";
import { themes } from "@/content/themes";
import { ContactForm } from "@/components/ContactForm";
import { PageHero } from "@/components/Sections";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.contact.pageTitle,
    description: dict.contact.lead,
    alternates: { canonical: `/${locale}/contact`, languages: { en: "/en/contact", id: "/id/contact" } },
  };
}

export default async function ContactPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const c = dict.contact;

  return (
    <>
      <PageHero title={c.pageTitle} lead={c.lead} />
      <section className="section">
        <div className="container contact">
          <ContactForm labels={c} topics={themes.map((t) => t.title[locale])} email={site.email} />

          <dl className="contact__details">
            <div>
              <dt>{c.emailLabel}</dt>
              <dd><a href={`mailto:${site.email}`}>{site.email}</a></dd>
            </div>
            <div>
              <dt>{c.locationLabel}</dt>
              <dd>{site.city}</dd>
            </div>
            <div>
              <dt>{c.followLabel}</dt>
              <dd>
                <ul>
                  {socialProfiles.map((s) => (
                    <li key={s.label}>
                      <a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
