import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getEditorialLabels } from "@/i18n/editorial-content";
import { getEditorialAdminContext } from "@/lib/editorial-admin";
import { getDictionary } from "@/i18n/dictionaries";
import { publicationTypeInfo } from "@/content/publications";
import { eventTypeInfo } from "@/content/events";

type Params = Promise<{ locale: string }>;

function ContentCard({
  href,
  title,
  category,
  status,
  date,
  summary,
  imageUrl,
  editLabel,
  openHref,
  openLabel,
}: {
  href: string;
  title: string;
  category: string;
  status: string;
  date: string;
  summary?: string;
  imageUrl?: string | null;
  editLabel: string;
  openHref?: string;
  openLabel: string;
}) {
  return (
    <article className={`editorial-admin-card${imageUrl ? " editorial-admin-card--with-image" : ""}`}>
      {imageUrl ? <Image className="editorial-admin-card__image" src={imageUrl} alt="" width={240} height={160} unoptimized /> : null}
      <div className="editorial-admin-card__content">
        <p className="editorial-admin-card__meta">{category} <span>·</span> {status}</p>
        <h3>{title}</h3>
        {summary ? <p className="editorial-admin-card__summary">{summary}</p> : null}
        <time dateTime={date}>{date}</time>
      </div>
      <div className="editorial-admin-card__actions">
        {openHref ? <Link className="portal-button portal-button--secondary" href={openHref}>{openLabel}</Link> : null}
        <Link className="portal-button" href={href}>{editLabel}</Link>
      </div>
    </article>
  );
}

export default async function EditorialContentAdminPage({ params }: { params: Params }) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam;
  const labels = getEditorialLabels(locale);
  const dict = getDictionary(locale);
  const context = await getEditorialAdminContext(locale, `/${locale}/admin/content`);

  if (context.state === "unconfigured") {
    return <AdminMessage message={dict.auth.setupMissing} />;
  }
  if (context.state === "error") return <AdminMessage message={labels.databaseError} />;

  const [{ data: publications, error: publicationsError }, { data: events, error: eventsError }] = await Promise.all([
    context.supabase.from("editorial_publications").select("*").order("updated_at", { ascending: false }),
    context.supabase.from("editorial_events").select("*").order("starts_on", { ascending: false }),
  ]);
  if (publicationsError || eventsError) {
    console.error(`Editorial content list failed: ${publicationsError?.message ?? eventsError?.message}`);
    return <AdminMessage message={labels.databaseError} locale={locale} labels={labels} />;
  }
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());

  return (
    <section className="editorial-admin">
      <div className="container editorial-admin__container">
        <div className="portal-topline">
          <Link className="portal-back" href={`/${locale}/admin`}>{labels.back}</Link>
          <Link className="portal-back" href={`/${locale}/dashboard`}>{dict.nav.dashboard}</Link>
        </div>
        <header className="editorial-admin__header">
          <div>
            <p className="label">{dict.nav.publications}</p>
            <h1>{labels.heading}</h1>
            <p>{labels.lead}</p>
          </div>
          <div className="editorial-admin__actions">
            <Link className="portal-button" href={`/${locale}/admin/content/publications/new`}>{labels.newPublication}</Link>
            <Link className="portal-button portal-button--secondary" href={`/${locale}/admin/content/events/new`}>{labels.newEvent}</Link>
          </div>
        </header>

        <section className="editorial-admin__section" aria-labelledby="editorial-publications-heading">
          <div className="editorial-admin__section-heading">
            <h2 id="editorial-publications-heading">{labels.publications}</h2>
            <span>{publications?.length ?? 0}</span>
          </div>
          {publications?.length ? (
            <div className="editorial-admin__list">
              {publications.map((item) => (
                <ContentCard
                  key={item.id}
                  href={`/${locale}/admin/content/publications/${item.id}`}
                  title={item.content_title ?? (locale === "id" ? item.title_id : item.title_en)}
                  category={publicationTypeInfo(item.type).label[locale]}
                  status={labels[item.status]}
                  date={item.published_on}
                  summary={item.content_excerpt ?? (locale === "id" ? item.excerpt_id : item.excerpt_en)}
                  imageUrl={item.cover_image_url}
                  editLabel={labels.edit}
                  openLabel={labels.open}
                  openHref={item.status === "published" && item.published_on <= today
                    ? `/${locale}/publications/${publicationTypeInfo(item.type).slug}/${item.slug}`
                    : undefined}
                />
              ))}
            </div>
          ) : <p className="editorial-admin__empty">{labels.noPublications}</p>}
        </section>

        <section className="editorial-admin__section" aria-labelledby="editorial-events-heading">
          <div className="editorial-admin__section-heading">
            <h2 id="editorial-events-heading">{labels.events}</h2>
            <span>{events?.length ?? 0}</span>
          </div>
          {events?.length ? (
            <div className="editorial-admin__list">
              {events.map((item) => (
                <ContentCard
                  key={item.id}
                  href={`/${locale}/admin/content/events/${item.id}`}
                  title={locale === "id" ? item.title_id : item.title_en}
                  category={eventTypeInfo(item.type).label[locale]}
                  status={labels[item.status]}
                  date={item.starts_on}
                  editLabel={labels.edit}
                  openLabel={labels.open}
                  openHref={item.status === "published" || item.status === "cancelled"
                    ? `/${locale}/events/${eventTypeInfo(item.type).slug}/${item.slug}`
                    : undefined}
                />
              ))}
            </div>
          ) : <p className="editorial-admin__empty">{labels.noEvents}</p>}
        </section>
      </div>
    </section>
  );
}

function AdminMessage({
  message,
  locale,
  labels,
}: {
  message: string;
  locale?: string;
  labels?: ReturnType<typeof getEditorialLabels>;
}) {
  return (
    <section className="editorial-admin">
      <div className="container editorial-admin__container">
        <div className="portal-card">
          <p className="portal-message portal-message--error">{message}</p>
          {locale && labels ? <Link className="portal-back" href={`/${locale}/admin/content`}>{labels.back}</Link> : null}
        </div>
      </div>
    </section>
  );
}
