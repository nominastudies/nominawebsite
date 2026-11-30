"use client";

import { useState } from "react";
import { ShareIcon } from "./Icons";

type Props = {
  title: string;
  label: string;
  copiedLabel: string;
  errorLabel: string;
  buttonClassName: string;
  statusClassName: string;
  visibleLabel?: string;
};

export function ShareButton({
  title,
  label,
  copiedLabel,
  errorLabel,
  buttonClassName,
  statusClassName,
  visibleLabel,
}: Props) {
  const [status, setStatus] = useState("");

  async function shareContent() {
    setStatus("");

    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title, url: window.location.href });
        return;
      }

      if (!navigator.clipboard?.writeText) {
        setStatus(errorLabel);
        return;
      }

      await navigator.clipboard.writeText(window.location.href);
      setStatus(copiedLabel);
    } catch (error) {
      if (typeof DOMException !== "undefined" && error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      setStatus(errorLabel);
    }
  }

  return (
    <>
      <button className={buttonClassName} type="button" aria-label={label} onClick={shareContent}>
        <ShareIcon />
        {visibleLabel ? <span>{visibleLabel}</span> : null}
      </button>
      {status ? <span className={statusClassName} role="status">{status}</span> : null}
    </>
  );
}
