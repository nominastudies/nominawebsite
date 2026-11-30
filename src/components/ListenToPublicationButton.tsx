"use client";

import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "./Icons";

type Props = {
  title: string;
  content: string;
  locale: "en" | "id";
  labels: {
    listen: string;
    pause: string;
    resume: string;
    unavailable: string;
  };
};

type PlaybackState = "idle" | "playing" | "paused";

export function ListenToPublicationButton({ title, content, locale, labels }: Props) {
  const [playbackState, setPlaybackState] = useState<PlaybackState>("idle");
  const [status, setStatus] = useState("");
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => () => {
    if (utteranceRef.current) {
      utteranceRef.current.onend = null;
      utteranceRef.current.onerror = null;
    }
    window.speechSynthesis?.cancel();
  }, []);

  function togglePlayback() {
    const speech = window.speechSynthesis;
    if (!speech) {
      setStatus(labels.unavailable);
      return;
    }

    setStatus("");
    if (playbackState === "playing") {
      speech.pause();
      setPlaybackState("paused");
      return;
    }
    if (playbackState === "paused") {
      speech.resume();
      setPlaybackState("playing");
      return;
    }

    const plainContent = new DOMParser().parseFromString(content, "text/html").body.textContent ?? "";
    const utterance = new SpeechSynthesisUtterance(`${title}. ${plainContent}`.replace(/\s+/g, " ").trim());
    utterance.lang = locale === "id" ? "id-ID" : "en-US";
    utterance.onend = () => {
      utteranceRef.current = null;
      setPlaybackState("idle");
    };
    utterance.onerror = (event) => {
      utteranceRef.current = null;
      setPlaybackState("idle");
      if (event.error !== "canceled" && event.error !== "interrupted") {
        setStatus(labels.unavailable);
      }
    };

    speech.cancel();
    utteranceRef.current = utterance;
    speech.speak(utterance);
    setPlaybackState("playing");
  }

  const buttonLabel = playbackState === "playing"
    ? labels.pause
    : playbackState === "paused"
      ? labels.resume
      : labels.listen;

  return (
    <>
      <button
        className="editorial-publication__action editorial-publication__listen"
        type="button"
        aria-label={buttonLabel}
        aria-pressed={playbackState !== "idle"}
        onClick={togglePlayback}
      >
        {playbackState === "playing" ? <PauseIcon /> : <PlayIcon />}
        <span>{buttonLabel}</span>
      </button>
      {status ? <span className="sr-only" role="status">{status}</span> : null}
    </>
  );
}
