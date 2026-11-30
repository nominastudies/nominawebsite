import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { eventTypeInfo, type NominaEvent } from "@/content/events";
import { getThemeByNumber } from "@/content/themes";
import { photoUrl, photos } from "@/content/photos";
import { Photo } from "@/components/Photo";
import { eventDateParts } from "./eventFormat";

type Props = {
  items: NominaEvent[];
  locale: Locale;
  labels: Dictionary["events"];
  /** Past events don't show a registration button. */
  past?: boolean;
};

/** Events with a calendar-style date block. */
export function EventRows({ items, locale, labels, past = false }: Props) {
  return (
    <ul className={`event-list${past ? " event-list--past" : ""}`}>
      {items.map((e) => {
        const theme = getThemeByNumber(e.theme);
        const type = eventTypeInfo(e.type);
        const photo = photos[e.type];
        const image = e.image ?? photoUrl(photo, 720);
        const { day, month, year } = eventDateParts(e.date, locale);
        const detailHref = `/${locale}/events/${type.slug}/${e.slug ?? e.id}`;
        const actionHref = past && e.slug ? e.recordingUrl : e.href;
        const hasSideAction = e.status === "cancelled" || Boolean(actionHref);
        return (
          <li key={e.id} id={e.id} className={`event${hasSideAction ? " event--has-action" : ""}`}>
            <p className="event__date" aria-hidden="true">
              <span className="event__day">{day}</span>
              <span className="event__month">
                {month} {year}
              </span>
            </p>
            <Link className="event__image-link" href={detailHref} aria-label={e.title[locale]}>
              <Photo
                className="event__photo"
                src={image}
                alt=""
                position={e.image ? undefined : photo.position}
              />
            </Link>
            <div className="event__body">
              <p className="event__type">
                <Link href={`/${locale}/events/${type.slug}`}>{type.singular[locale]}</Link>
              </p>
              {theme ? (
                <p className="insight__theme event__theme">
                  <span className="sr-only">{labels.themeLabel}: </span>
                  <Link href={`/${locale}/themes/${theme.slug}`}>
                    {theme.title[locale]}
                  </Link>
                </p>
              ) : null}
              <h3 className="event__title">
                <Link href={detailHref}>{e.title[locale]}</Link>
              </h3>
              <p className="event__summary">{e.summary[locale]}</p>
            </div>
            {hasSideAction ? (
              <div className="event__side">
                {e.status === "cancelled" ? (
                  <span className="event__cancelled">{labels.cancelled}</span>
                ) : actionHref ? (
                  <a href={actionHref} className={`btn ${past ? "btn--outline" : "btn--navy"}`} target="_blank" rel="noopener noreferrer">
                    {past ? labels.details : labels.register}
                  </a>
                ) : null}
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
