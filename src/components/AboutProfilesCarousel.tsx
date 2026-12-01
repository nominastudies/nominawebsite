"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowIcon } from "./Icons";
import { Photo } from "./Photo";

type Props = {
  id: string;
  heading: string;
  headingId: string;
  label: string;
  previousLabel: string;
  nextLabel: string;
  profiles: { name: string; title: string; photo?: string }[];
};

const profileSlots = Array.from({ length: 4 }, (_, index) => index);

export function AboutProfilesCarousel({
  id,
  heading,
  headingId,
  label,
  previousLabel,
  nextLabel,
  profiles,
}: Props) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(true);

  const updateControls = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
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
  }, [updateControls]);

  const move = (direction: -1 | 1) => {
    const track = trackRef.current;
    const firstSlide = track?.querySelector<HTMLElement>(".about-profile__slot");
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
      className="about-profile-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
    >
      <div className="about-profile-carousel__head">
        <h2 className="h2" id={headingId}>{heading}</h2>
        {profiles.length > 1 ? (
          <div className="about-profile-carousel__controls">
            <button
              type="button"
              className="about-profile-carousel__button"
              aria-label={previousLabel}
              aria-controls={`${id}-track`}
              disabled={!canGoBack}
              onClick={() => move(-1)}
            >
              <ArrowIcon className="about-profile-carousel__prev" />
            </button>
            <button
              type="button"
              className="about-profile-carousel__button"
              aria-label={nextLabel}
              aria-controls={`${id}-track`}
              disabled={!canGoForward}
              onClick={() => move(1)}
            >
              <ArrowIcon />
            </button>
          </div>
        ) : null}
      </div>
      <ul
        className={`about-profile-carousel__track${profiles.length === 4 ? " about-profile-carousel__track--four" : ""}`}
        id={`${id}-track`}
        ref={trackRef}
        aria-hidden={profiles.length === 0}
      >
        {profiles.length > 0
          ? profiles.map((profile) => (
              <li className="about-profile__slot about-profile__slot--filled" key={profile.name}>
                <article className="about-profile-card">
                  <div className="about-profile-card__portrait">
                    {profile.photo ? (
                      <Photo
                        className="about-profile-card__portrait-photo"
                        src={profile.photo}
                        alt=""
                        position="center"
                      />
                    ) : (
                      <svg
                        className="about-profile-card__portrait-icon"
                        viewBox="0 0 64 64"
                        aria-hidden="true"
                      >
                        <circle cx="32" cy="19" r="11" />
                        <path d="M9 57v-2c0-12.15 9.85-22 22-22h2c12.15 0 22 9.85 22 22v2H9Z" />
                      </svg>
                    )}
                    <div className="about-profile-card__caption">
                      <h3 className="about-profile-card__name">{profile.name}</h3>
                      <p className="about-profile-card__role">{profile.title}</p>
                    </div>
                  </div>
                </article>
              </li>
            ))
          : profileSlots.map((slot) => (
              <li className="about-profile__slot about-profile__slot--placeholder" key={slot} />
            ))}
      </ul>
    </div>
  );
}
