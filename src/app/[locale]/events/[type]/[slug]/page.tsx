import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { PageHero } from "@/components/Sections";
import { Photo } from "@/components/Photo";
import { ShareButton } from "@/components/ShareButton";
import { eventFormatLabels, getEventType } from "@/content/events";
import { photoUrl, photos } from "@/content/photos";
import { getThemeByNumber } from "@/content/themes";
import { isLocale } from "@/i18n/config";
import { getEditorialLabels } from "@/i18n/editorial-content";
import { getEditorialEvent } from "@/lib/editorial-content";
import { eventDateParts, eventDateRange } from "@/components/eventFormat";

type Params = Promise<{ locale: string; type: string; slug: string }>;

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale: localeParam, type, slug } = await params;
  const info = getEventType(type);
  if (!isLocale(localeParam) || !info) return {};
  const event = await getEditorialEvent(slug);
  if (!event || event.type !== info.type) return {};
  const locale = localeParam;
  return {
    title: event.seoTitle?.[locale] ?? event.title[locale],
    description: event.seoDescription?.[locale] ?? event.summary[locale],
    alternates: {
      canonical: `/${locale}/events/${info.slug}/${slug}`,
      languages: {
        en: `/en/events/${info.slug}/${slug}`,
        id: `/id/events/${info.slug}/${slug}`,
      },
    },
  };
}

export default async function EventDetailPage({ params }: { params: Params }) {
  const { locale: localeParam, type, slug } = await params;
  if (!isLocale(localeParam)) notFound();
  const info = getEventType(type);
  if (!info) notFound();
  const event = await getEditorialEvent(slug);
  if (!event || event.type !== info.type) notFound();
  if (type !== info.slug) permanentRedirect(`/${localeParam}/events/${info.slug}/${slug}`);

  const locale = localeParam;
  const labels = getEditorialLabels(locale);
  const title = event.title[locale];
  const description = event.description?.[locale] ?? event.summary[locale];
  const venue = event.location[locale];
  const theme = getThemeByNumber(event.theme);
  const photo = photos[event.type];
  const image = event.image ?? photoUrl(photo, 1600);
  const { day, month, year } = eventDateParts(event.date, locale);
  const cancelled = event.status === "cancelled";

  return (
    <article className="editorial-detail editorial-detail--event">
      <PageHero title={title}>
        <Link className="editorial-detail__back" href={`/${locale}/events/${info.slug}`}>
          {info.label[locale]}
        </Link>
      </PageHero>
      <div className="container editorial-detail__container">
        {cancelled ? <p className="editorial-event__cancelled" role="status">{labels.cancelledNotice}</p> : null}
        <div className="editorial-event__grid">
          <div className="editorial-event__main">
            <div className="editorial-detail__body">{description}</div>
          </div>
          <div className="editorial-event__sidebar">
            <Photo className="editorial-detail__image" src={image} alt="" position={event.image ? undefined : photo.position} priority />
            <aside className="editorial-event__aside" aria-label={labels.logistics}>
              <p className="editorial-event__date" aria-hidden="true">
                <span>{day}</span>
                <span>{month} {year}</span>
              </p>
              <dl>
                <div>
                  <dt>{labels.eventTime}</dt>
                  <dd>{eventDateRange(event, locale)}{event.time ? ` · ${event.time}` : ""}</dd>
                </div>
                <div>
                  <dt>{labels.eventVenue}</dt>
                  <dd>{venue} ({eventFormatLabels[event.format][locale]})</dd>
                </div>
                {event.address ? <div><dt>{labels.eventAddress}</dt><dd>{event.address}</dd></div> : null}
                {event.speakers ? <div><dt>{labels.eventSpeakers}</dt><dd>{event.speakers}</dd></div> : null}
                {event.capacity ? <div><dt>{labels.eventCapacity}</dt><dd>{event.capacity}</dd></div> : null}
                {theme ? (
                  <div>
                    <dt>{labels.themeLabel}</dt>
                    <dd className="editorial-event__scope-content">
                      <Link href={`/${locale}/themes/${theme.slug}`}>{theme.title[locale]}</Link>
                      {!cancelled && event.type === "discussion" ? (
                        <div className="editorial-event__actions">
                          <a
                            className="btn btn--navy"
                            href="https://bit.ly/nominadiscussion"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {labels.joinEvent}
                          </a>
                          <ShareButton
                            title={title}
                            label={labels.shareEvent}
                            copiedLabel={labels.shareCopied}
                            errorLabel={labels.shareError}
                            buttonClassName="editorial-event__share-button"
                            statusClassName="editorial-event__share-status"
                          />
                        </div>
                      ) : null}
                    </dd>
                  </div>
                ) : null}
              </dl>
              {event.recordingUrl ? (
                <a className="btn btn--outline editorial-event__recording" href={event.recordingUrl} target="_blank" rel="noopener noreferrer">
                  {labels.recording}
                </a>
              ) : null}
            </aside>
          </div>
        </div>
      </div>
    </article>
  );
}
