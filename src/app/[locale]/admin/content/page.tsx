import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { formatDate, isLocale } from "@/i18n/config";
import { getEditorialLabels } from "@/i18n/editorial-content";
import { getEditorialAdminContext } from "@/lib/editorial-admin";
import { getDictionary } from "@/i18n/dictionaries";
import { publicationTypeInfo } from "@/content/publications";
import { eventTypeInfo } from "@/content/events";
import { photoUrl, photos } from "@/content/photos";
import type { EditorialEventStatus } from "@/lib/supabase/database";

type Params = Promise<{ locale: string }>;

function ContentCard({
  href,
  title,
  category,
  status,
  statusKey,
  date,
  dateLabel,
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
  statusKey: EditorialEventStatus;
  date: string;
  dateLabel: string;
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
        <div className="editorial-admin-card__meta">
          <span className="editorial-admin-card__category">{category}</span>
          <span className={`editorial-admin-card__status editorial-admin-card__status--${statusKey}`}>{status}</span>
        </div>
        <h3>{title}</h3>
        {summary ? <p className="editorial-admin-card__summary">{summary}</p> : null}
        <time dateTime={date}>{dateLabel}</time>
      </div>
      <div className="editorial-admin-card__actions">
        {openHref ? (
          <Link className="portal-button portal-button--secondary" href={openHref} aria-label={`${openLabel}: ${title}`}>
            {openLabel}
          </Link>
        ) : null}
        <Link className="portal-button" href={href} aria-label={`${editLabel}: ${title}`}>
          {editLabel}
        </Link>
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
    <section className="portal-page portal-page--admin">
      <div className="container portal-container portal-container--wide editorial-admin__container">
        <div className="portal-topline">
          <Link className="portal-back" href={`/${locale}/admin/submissions`}>{labels.back}</Link>
          <Link className="portal-back" href={`/${locale}/dashboard`}>{dict.nav.dashboard}</Link>
        </div>
        <div className="portal-heading">
          <p className="label">{dict.portal.adminTitle}</p>
          <h1 className="h2">{labels.heading}</h1>
          <p>{labels.lead}</p>
        </div>
        <div className="editorial-admin__actions editorial-admin__actions--submissions">
          <Link className="portal-button" href={`/${locale}/admin/content/publications/new`}>{labels.newPublication}</Link>
          <Link className="portal-button portal-button--secondary" href={`/${locale}/admin/content/events/new`}>{labels.newEvent}</Link>
        </div>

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
                  statusKey={item.status}
                  date={item.published_on}
                  dateLabel={formatDate(item.published_on, locale)}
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
                  statusKey={item.status}
                  date={item.starts_on}
                  dateLabel={formatDate(item.starts_on, locale)}
                  summary={locale === "id" ? item.summary_id : item.summary_en}
                  imageUrl={item.cover_image_url || photoUrl(photos[item.type], 320)}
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
    <section className="portal-page portal-page--admin">
      <div className="container portal-container portal-container--wide editorial-admin__container">
        <div className="portal-card">
          <p className="portal-message portal-message--error">{message}</p>
          {locale && labels ? <Link className="portal-back" href={`/${locale}/admin/content`}>{labels.back}</Link> : null}
        </div>
      </div>
    </section>
  );
}
