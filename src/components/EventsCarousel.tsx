"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { eventTypeInfo, type NominaEvent } from "@/content/events";
import { photoUrl, photos } from "@/content/photos";
import { ArrowIcon } from "./Icons";
import { Photo } from "./Photo";

type CarouselEvent = NominaEvent & {
  isUpcoming: boolean;
};

type Props = {
  items: CarouselEvent[];
  locale: Locale;
  labels: Dictionary["events"];
};

export function EventsCarousel({ items, locale, labels }: Props) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(items.length > 1);
  const [hasOverflow, setHasOverflow] = useState(false);

  const updateControls = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    setHasOverflow(maxScroll > 2);
    setCanGoBack(track.scrollLeft > 1);
    setCanGoForward(track.scrollLeft < maxScroll - 1);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    updateControls();
    track.addEventListener("scroll", updateControls, { passive: true });
    const observer = new ResizeObserver(updateControls);
    observer.observe(track);
    return () => {
      track.removeEventListener("scroll", updateControls);
      observer.disconnect();
    };
  }, [items.length, updateControls]);

  const move = (direction: -1 | 1) => {
    const track = trackRef.current;
    const firstCard = track?.querySelector<HTMLElement>(".event-carousel__slide");
    if (!track || !firstCard) return;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: direction * (firstCard.offsetWidth + gap), behavior: "auto" });
  };

  return (
    <div
      className={`event-carousel${items.length === 1 ? " event-carousel--single" : ""}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={labels.carousel}
    >
      {items.length > 1 && hasOverflow ? (
        <div className="event-carousel__controls">
          <button
            type="button"
            className="event-carousel__button"
            aria-label={labels.previous}
            aria-controls="events-carousel-track"
            disabled={!canGoBack}
            onClick={() => move(-1)}
          >
            <ArrowIcon className="event-carousel__prev" />
          </button>
          <button
            type="button"
            className="event-carousel__button"
            aria-label={labels.next}
            aria-controls="events-carousel-track"
            disabled={!canGoForward}
            onClick={() => move(1)}
          >
            <ArrowIcon />
          </button>
        </div>
      ) : null}
      <ul className="event-carousel__track" id="events-carousel-track" ref={trackRef}>
        {items.map((event) => {
          const type = eventTypeInfo(event.type);
          const photo = photos[event.type];
          const imageSrc = event.image ?? photoUrl(photo, 720);
          const detailsHref = `/${locale}/events/${type.slug}/${event.slug ?? event.id}`;
          const statusLabel = event.status === "cancelled"
            ? labels.cancelled
            : event.isUpcoming ? labels.upcomingBadge : labels.pastBadge;
          return (
            <li className="event-carousel__slide" key={event.id}>
              <article className="event-card">
                <Link
                  href={detailsHref}
                  className="event-card__media-link"
                  aria-label={`${type.singular[locale]} — ${statusLabel} — ${event.title[locale]}`}
                >
                  <div className="event-card__media">
                    <Photo
                      className="event-card__photo"
                      src={imageSrc}
                      alt=""
                      position={event.image ? undefined : photo.position}
                    />
                    <div className="event-card__content">
                      <div className="event-card__media-top">
                        <p className="event-card__type">{type.singular[locale]}</p>
                        <span className={`event-card__status${event.isUpcoming ? "" : " event-card__status--past"}`}>
                          <span className="event-card__status-dot" aria-hidden="true" />
                          {statusLabel}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
