"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  label: string;
  children: ReactNode;
};

export function EventLogisticsPopup({ label, children }: Props) {
  const popupRef = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const header = document.querySelector("header");
    const footer = document.querySelector("footer");
    const popup = popupRef.current;
    if ((!header && !footer) || !popup) return;

    const gap = 8;
    let frame = 0;

    const updateVisibility = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const popupRect = popup.getBoundingClientRect();
        const touchesEdge = [header, footer].some((edge) => {
          if (!edge) return false;
          const edgeRect = edge.getBoundingClientRect();
          return (
            popupRect.right > edgeRect.left &&
            popupRect.left < edgeRect.right &&
            popupRect.bottom >= edgeRect.top - gap &&
            popupRect.top <= edgeRect.bottom + gap
          );
        });
        setHidden(touchesEdge);
      });
    };

    updateVisibility();
    const resizeObserver = new ResizeObserver(updateVisibility);
    resizeObserver.observe(popup);
    if (header) resizeObserver.observe(header);
    if (footer) resizeObserver.observe(footer);
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
    };
  }, []);

  return (
    <aside
      ref={popupRef}
      className={`editorial-event__aside${hidden ? " editorial-event__aside--edge-hidden" : ""}`}
      aria-label={label}
      aria-hidden={hidden}
    >
      {children}
    </aside>
  );
}
