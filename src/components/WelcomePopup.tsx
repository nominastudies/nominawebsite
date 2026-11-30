"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries";

const storageKey = "nomina-home-welcome-dismissed";

export function WelcomePopup({ labels }: { labels: Dictionary["welcomePopup"] }) {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLElement>(null);

  const dismiss = useCallback(() => {
    try {
      window.sessionStorage.setItem(storageKey, "1");
    } catch (error) {
      console.error("Could not save the welcome popup dismissal:", error);
    }
    setIsOpen(false);
  }, []);

  useEffect(() => {
    try {
      setIsOpen(window.sessionStorage.getItem(storageKey) !== "1");
    } catch (error) {
      console.error("Could not read the welcome popup state:", error);
      setIsOpen(true);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const dialog = dialogRef.current;
    const focusable = dialog?.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)");
    const originalOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    dialog?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dismiss();
        return;
      }

      if (event.key !== "Tab" || !focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    dialog?.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      dialog?.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus();
    };
  }, [dismiss, isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="welcome-popup__backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
    >
      <section
        ref={dialogRef}
        className="welcome-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-popup-title"
        aria-describedby="welcome-popup-copy"
        tabIndex={-1}
      >
        <button
          className="welcome-popup__close"
          type="button"
          aria-label={labels.close}
          onClick={dismiss}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
        <h2 className="welcome-popup__title" id="welcome-popup-title">{labels.title}</h2>
        <p className="welcome-popup__copy" id="welcome-popup-copy">{labels.message}</p>
        <button className="welcome-popup__action" type="button" onClick={dismiss}>
          {labels.action}
        </button>
      </section>
    </div>
  );
}
