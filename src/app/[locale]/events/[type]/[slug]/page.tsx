import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { PageHero } from "@/components/Sections";
import { Photo } from "@/components/Photo";
import { EventLogisticsPopup } from "@/components/EventLogisticsPopup";
import { EditorialContentActions } from "@/components/PublicationActions";
import { ShareEventButton } from "@/components/ShareEventButton";
import { eventFormatLabels, eventTypeInfo, getEventType, splitEvents, todayISO } from "@/content/events";
import { photoUrl, photos } from "@/content/photos";
import { getThemeByNumber } from "@/content/themes";
import { isLocale } from "@/i18n/config";
import { getEditorialLabels } from "@/i18n/editorial-content";
import { createEditorialShareSummary } from "@/lib/editorial-share";
import { site } from "@/content/site";
import { getEditorialEvent, getEditorialEvents } from "@/lib/editorial-content";
import { eventDateRange } from "@/components/eventFormat";

type Params = Promise<{ locale: string; type: string; slug: string }>;

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale: localeParam, type, slug } = await params;
  const info = getEventType(type);
  if (!isLocale(localeParam) || !info) return {};
  const event = await getEditorialEvent(slug);
  if (!event || event.type !== info.type) return {};
  const locale = localeParam;
  const title = event.seoTitle?.[locale] ?? event.title[locale];
  const description = event.seoDescription?.[locale] ?? event.summary[locale];
  const previewDescription = createEditorialShareSummary(event.summary[locale]);
  const photo = photos[event.type];
  const image = event.image ?? photoUrl(photo, 1600);
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/events/${info.slug}/${slug}`,
      languages: {
        en: `/en/events/${info.slug}/${slug}`,
        id: `/id/events/${info.slug}/${slug}`,
      },
    },
    openGraph: {
      type: "article",
      title,
      url: `/${locale}/events/${info.slug}/${slug}`,
      siteName: site.brandName,
      description: previewDescription,
      images: [{ url: image, alt: event.title[locale] }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: previewDescription,
      images: [image],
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
  const { items: allEvents } = await getEditorialEvents();
  const otherEvents = allEvents.filter((item) => item.id !== event.id && item.status !== "cancelled");
  const { upcoming, past } = splitEvents(otherEvents);
  const featuredOtherEvents = [...upcoming, ...past].slice(0, 3);
  const labels = getEditorialLabels(locale);
  const title = event.title[locale];
  const description = event.description?.[locale] ?? event.summary[locale];
  const venue = event.location[locale];
  const theme = getThemeByNumber(event.theme);
  const photo = photos[event.type];
  const image = event.image ?? photoUrl(photo, 1600);
  const cancelled = event.status === "cancelled";
  const hasPassed = (event.endDate ?? event.date) < todayISO();

  return (
    <article className="editorial-detail editorial-detail--event">
      <PageHero
        title={title}
        afterTitle={
          <EditorialContentActions
            entityType="event"
            slug={event.slug ?? event.id}
            title={title}
            content={description}
            locale={locale}
            labels={{
              likeButton: labels.likeButton,
              likedButton: labels.likedButton,
              likeAction: labels.eventLikeAction,
              unlikeAction: labels.eventUnlikeAction,
              likeCount: labels.likeCount,
              likeError: labels.likeError,
              viewCount: labels.viewCount,
              viewLoading: labels.viewLoading,
              viewError: labels.viewError,
              listen: labels.listen,
              pause: labels.pauseReading,
              resume: labels.resumeReading,
              audioUnavailable: labels.audioUnavailable,
              share: labels.shareButton,
              shareCopied: labels.shareCopied,
              shareError: labels.shareError,
            }}
          />
        }
      >
        <Link className="editorial-detail__back editorial-detail__back--event-type" href={`/${locale}/events/${info.slug}`}>
          {info.singular[locale]}
        </Link>
      </PageHero>
      <div className="container editorial-detail__container">
        {cancelled ? <p className="editorial-event__cancelled" role="status">{labels.cancelledNotice}</p> : null}
        <div className="editorial-event__grid">
          <div className="editorial-event__main">
            <div className="editorial-detail__body">{description}</div>
          </div>
          <div className="editorial-event__visual">
            <Photo className="editorial-detail__image" src={image} alt="" position={event.image ? undefined : photo.position} priority />
            {featuredOtherEvents.length > 0 ? (
              <section className="editorial-event__other" aria-labelledby="editorial-event-other-heading">
                <h2 id="editorial-event-other-heading">{labels.otherEvents}</h2>
                <ul>
                  {featuredOtherEvents.map((otherEvent) => {
                    const otherType = eventTypeInfo(otherEvent.type);
                    const otherPhoto = photos[otherEvent.type];
                    return (
                      <li key={otherEvent.id}>
                        <Link
                          className="editorial-event__other-link"
                          href={`/${locale}/events/${otherType.slug}/${otherEvent.slug ?? otherEvent.id}`}
                        >
                          <Photo
                            className="editorial-event__other-photo"
                            src={otherEvent.image ?? photoUrl(otherPhoto, 720)}
                            alt=""
                            position={otherEvent.image ? undefined : otherPhoto.position}
                          />
                          <h3>{otherEvent.title[locale]}</h3>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ) : null}
          </div>
          <EventLogisticsPopup label={labels.logistics}>
            <p className="editorial-event__status-heading">
              {cancelled ? labels.cancelled : hasPassed ? labels.latestEvent : labels.upcomingEvent}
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
                  </dd>
                </div>
              ) : null}
            </dl>
            <div className="editorial-event__actions">
              {theme && !cancelled && event.type === "discussion" ? (
                hasPassed ? (
                  <button className="btn btn--navy" type="button" disabled>
                    {labels.joinEvent}
                  </button>
                ) : (
                  <a
                    className="btn btn--navy"
                    href="https://bit.ly/nominadiscussion"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {labels.joinEvent}
                  </a>
                )
              ) : null}
              <ShareEventButton
                title={title}
                description={createEditorialShareSummary(event.summary[locale])}
                label={labels.shareButton}
                visibleLabel={labels.shareButton}
                copiedLabel={labels.shareCopied}
                errorLabel={labels.shareError}
              />
            </div>
            {event.recordingUrl ? (
              <a className="btn btn--outline editorial-event__recording" href={event.recordingUrl} target="_blank" rel="noopener noreferrer">
                {labels.recording}
              </a>
            ) : null}
          </EventLogisticsPopup>
        </div>
      </div>
    </article>
  );
}
