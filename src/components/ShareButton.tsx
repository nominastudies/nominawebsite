"use client";

import { useState } from "react";
import { ShareIcon } from "./Icons";

type Props = {
  title: string;
  description?: string;
  label: string;
  copiedLabel: string;
  errorLabel: string;
  buttonClassName: string;
  statusClassName: string;
  visibleLabel?: string;
};

export function ShareButton({
  title,
  description,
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
    const url = window.location.href;
    const shareText = description?.trim();
    const shareData: ShareData = {
      title,
      ...(shareText ? { text: shareText } : {}),
      url,
    };

    try {
      if (typeof navigator.share === "function") {
        await navigator.share(shareData);
        return;
      }

      if (!navigator.clipboard?.writeText) {
        setStatus(errorLabel);
        return;
      }

      await navigator.clipboard.writeText([title, shareText, url].filter(Boolean).join("\n\n"));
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
