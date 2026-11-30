"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Publication } from "@/content/publications";
import { publicationTypeInfo } from "@/content/publications";
import { formatDate, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { photoUrl, themePhoto } from "@/content/photos";
import { ArrowIcon } from "./Icons";
import { Photo } from "./Photo";

type Props = {
  items: Publication[];
  locale: Locale;
  labels: Dictionary["publications"];
  showExcerpts?: boolean;
};

export function PublicationsCarousel({ items, locale, labels, showExcerpts = true }: Props) {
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
    const firstSlide = track?.querySelector<HTMLElement>(".publication-carousel__slide");
    if (!track || !firstSlide) return;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({
      left: direction * (firstSlide.offsetWidth + gap),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <div
      className={`publication-carousel${items.length === 1 ? " publication-carousel--single" : ""}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={labels.carousel}
    >
      {hasOverflow ? (
        <div className="publication-carousel__controls">
          <button
            type="button"
            className="publication-carousel__button"
            aria-label={labels.previous}
            aria-controls="publications-carousel-track"
            disabled={!canGoBack}
            onClick={() => move(-1)}
          >
            <ArrowIcon className="publication-carousel__prev" />
          </button>
          <button
            type="button"
            className="publication-carousel__button"
            aria-label={labels.next}
            aria-controls="publications-carousel-track"
            disabled={!canGoForward}
            onClick={() => move(1)}
          >
            <ArrowIcon />
          </button>
        </div>
      ) : null}
      <ul className="publication-carousel__track" id="publications-carousel-track" ref={trackRef}>
        {items.map((publication, index) => {
          const type = publicationTypeInfo(publication.type);
          const photo = themePhoto[publication.theme];
          const href = publication.href ?? `/${locale}/publications/${type.slug}/${publication.slug ?? publication.id}`;
          const title = publication.title[locale];
          const authorInitials = publication.author
            ?.trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase();

          return (
            <li
              className="publication-carousel__slide"
              key={publication.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1}: ${title}`}
            >
              <article className="publication-card">
                <div className="publication-card__media">
                  <Photo
                    className="publication-card__photo"
                    src={publication.image ?? photoUrl(photo, 720)}
                    alt=""
                    position={publication.image ? undefined : photo.position}
                  />
                  <Link className="publication-card__image-link" href={href} aria-label={title}>
                    <span className="sr-only">{title}</span>
                  </Link>
                  <div className="publication-card__overlay">
                    <p className="publication-card__meta">
                      <span className="publication-card__type">{type.singular[locale]}</span>
                      <time dateTime={publication.date}>{formatDate(publication.date, locale)}</time>
                    </p>
                    <div className="publication-card__content">
                      <h3 className="publication-card__title">
                        <Link href={href}>{title}</Link>
                      </h3>
                      {showExcerpts && publication.excerpt ? (
                        <p className="publication-card__excerpt">{publication.excerpt[locale]}</p>
                      ) : null}
                      {publication.author ? (
                        <div className="publication-card__author">
                          <div className="publication-card__author-photo" aria-hidden="true">
                            {publication.authorPhoto ? (
                              <Photo src={publication.authorPhoto} alt="" />
                            ) : (
                              <span>{authorInitials || "N"}</span>
                            )}
                          </div>
                          <div>
                            <p className="publication-card__author-name">{publication.author}</p>
                            {publication.authorTitle ? (
                              <p className="publication-card__author-title">{publication.authorTitle}</p>
                            ) : null}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
