"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries";

const storageKey = "nomina-cookie-notice-dismissed";

export function CookieNotice({ labels }: { labels: Dictionary["cookieNotice"] }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      setIsVisible(window.localStorage.getItem(storageKey) !== "1");
    } catch (error) {
      console.error("Could not read the cookie notice state:", error);
      setIsVisible(true);
    }
  }, []);

  const dismiss = () => {
    try {
      window.localStorage.setItem(storageKey, "1");
    } catch (error) {
      console.error("Could not save the cookie notice state:", error);
    }
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <aside className="cookie-notice" aria-label={labels.heading}>
      <svg className="cookie-notice__icon" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M43.2 24.7a5.6 5.6 0 0 1-7.9-7.9 5.7 5.7 0 0 1-6.1-7.4A19 19 0 1 0 38.6 20a5.5 5.5 0 0 1 4.6 4.7Z" />
        <circle cx="17" cy="18" r="2" />
        <circle cx="13" cy="29" r="2" />
        <circle cx="24" cy="35" r="2" />
      </svg>
      <div className="cookie-notice__content">
        <p className="cookie-notice__heading">{labels.heading}</p>
        <p className="cookie-notice__message">{labels.message}</p>
      </div>
      <button className="cookie-notice__action" type="button" onClick={dismiss}>
        {labels.action}
      </button>
    </aside>
  );
}
