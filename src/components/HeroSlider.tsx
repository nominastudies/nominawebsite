"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Photo } from "./Photo";

export type Slide = { src: string; alt: string; position?: string };

type Labels = {
  carousel: string;
  /** e.g. "Slide {n} of {total}" */
  slide: string;
};

const INTERVAL = 6000;

/**
 * Full-width photo slider. Crossfades every 6 seconds; pauses on hover
 * or keyboard focus, and never autoplays when reduced motion is preferred.
 */
export function HeroSlider({ slides, labels }: { slides: Slide[]; labels: Labels }) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const rootRef = useRef<HTMLElement>(null);

  const count = slides.length;
  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const autoplay = !hovered && !focused && !reducedMotion && count > 1;

  useEffect(() => {
    if (!autoplay) return;
    const t = setTimeout(() => go(index + 1), INTERVAL);
    return () => clearTimeout(t);
  }, [autoplay, index, go]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") go(index - 1);
    if (e.key === "ArrowRight") go(index + 1);
  };

  const slideLabel = (n: number) => labels.slide.replace("{n}", String(n)).replace("{total}", String(count));

  return (
    <section
      ref={rootRef}
      className="slider"
      aria-roledescription="carousel"
      aria-label={labels.carousel}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget as Node)) setFocused(false);
      }}
      onKeyDown={onKeyDown}
    >
      <div className="slider__track" aria-live={autoplay ? "off" : "polite"}>
        {slides.map((s, i) => (
          <div
            key={s.src}
            className={`slider__slide${i === index ? " is-active" : ""}`}
            role="group"
            aria-roledescription="slide"
            aria-label={slideLabel(i + 1)}
            aria-hidden={i !== index}
          >
            <Photo className="slider__photo" src={s.src} alt={s.alt} position={s.position} priority={i === 0} />
          </div>
        ))}
      </div>

      {count > 1 ? (
        <div className="slider__controls">
          <div className="container slider__controls-inner">
            <ul className="slider__dots">
              {slides.map((s, i) => (
                <li key={s.src}>
                  <button
                    type="button"
                    className="slider__dot"
                    aria-label={slideLabel(i + 1)}
                    aria-current={i === index ? "true" : undefined}
                    onClick={() => go(i)}
                  />
                </li>
              ))}
            </ul>

          </div>
        </div>
      ) : null}
    </section>
  );
}
