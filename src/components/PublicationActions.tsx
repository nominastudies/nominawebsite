"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ListenToPublicationButton } from "./ListenToPublicationButton";
import { ShareButton } from "./ShareButton";

type Props = {
  entityType: "publication" | "event";
  slug: string;
  title: string;
  content: string;
  shareDescription?: string;
  locale: "en" | "id";
  labels: {
    likeButton: string;
    likedButton: string;
    likeAction: string;
    unlikeAction: string;
    likeCount: string;
    likeError: string;
    viewCount: string;
    viewLoading: string;
    viewError: string;
    listen: string;
    pause: string;
    resume: string;
    audioUnavailable: string;
    share: string;
    shareShort?: string;
    shareCopied: string;
    shareError: string;
  };
};

const voterStorageKey = "nomina:publication-like-voter";

export function EditorialContentActions({ entityType, slug, title, content, shareDescription, locale, labels }: Props) {
  const [voterId, setVoterId] = useState("");
  const [likeCount, setLikeCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [likesReady, setLikesReady] = useState(false);
  const [viewCount, setViewCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [likeStatus, setLikeStatus] = useState("");
  const [viewStatus, setViewStatus] = useState("");
  const viewVisitRef = useRef<{ key: string; id: string } | null>(null);

  useEffect(() => {
    let active = true;

    async function loadMetrics() {
      try {
        let id = window.localStorage.getItem(voterStorageKey);
        if (!id || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
          id = window.crypto.randomUUID();
          window.localStorage.setItem(voterStorageKey, id);
        }

        if (active) setVoterId(id);
        const viewKey = `${entityType}:${slug}`;
        if (viewVisitRef.current?.key !== viewKey) {
          viewVisitRef.current = { key: viewKey, id: window.crypto.randomUUID() };
        }
        const viewVisitId = viewVisitRef.current.id;
        const client = createClient();
        const [likesResult, viewsResult] = entityType === "event"
          ? await Promise.all([
              client.rpc("get_event_like_state", { p_slug: slug, p_voter_id: id }),
              client.rpc("register_event_view", { p_slug: slug, p_viewer_id: viewVisitId }),
            ])
          : await Promise.all([
              client.rpc("get_publication_like_state", { p_slug: slug, p_voter_id: id }),
              client.rpc("register_publication_view", { p_slug: slug, p_viewer_id: viewVisitId }),
            ]);

        if (active) {
          const likeState = likesResult.data?.[0];
          if (!likesResult.error && likeState) {
            setLikeCount(Number(likeState.like_count));
            setLiked(likeState.liked);
            setLikesReady(true);
          } else {
            setLikeStatus(labels.likeError);
          }

          const viewsState = viewsResult.data?.[0];
          if (!viewsResult.error && viewsState) {
            setViewCount(Number(viewsState.view_count));
          } else {
            setViewStatus(labels.viewError);
          }
        }
      } catch {
        if (active) {
          setLikeStatus(labels.likeError);
          setViewStatus(labels.viewError);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadMetrics();
    return () => {
      active = false;
    };
  }, [entityType, labels.likeError, labels.viewError, slug]);

  async function toggleLike() {
    if (!voterId || pending) return;
    setPending(true);
    setLikeStatus("");

    try {
      const client = createClient();
      const { data, error } = entityType === "event"
        ? await client.rpc("toggle_event_like", { p_slug: slug, p_voter_id: voterId })
        : await client.rpc("toggle_publication_like", { p_slug: slug, p_voter_id: voterId });
      if (error) throw error;
      const state = data[0];
      if (!state) throw new Error("Like state was not returned.");

      setLikeCount(Number(state.like_count));
      setLiked(state.liked);
    } catch {
      setLikeStatus(labels.likeError);
    } finally {
      setPending(false);
    }
  }

  const formattedCount = new Intl.NumberFormat(locale).format(likeCount);
  const formattedViewCount = viewCount === null ? "—" : new Intl.NumberFormat(locale).format(viewCount);
  const listenButton = (
    <ListenToPublicationButton
      title={title}
      content={content}
      locale={locale}
      labels={{
        listen: labels.listen,
        pause: labels.pause,
        resume: labels.resume,
        unavailable: labels.audioUnavailable,
      }}
    />
  );

  return (
    <div className={`editorial-publication__actions${entityType === "event" ? " editorial-event__actions-toolbar" : ""}`}>
      {entityType === "event" ? null : listenButton}
      <div className="editorial-publication__social-actions">
        <span
          className="editorial-publication__views"
          aria-label={viewCount === null
            ? loading ? labels.viewLoading : labels.viewError
            : labels.viewCount.replace("{count}", formattedViewCount)}
          aria-busy={viewCount === null}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.7"
            />
            <circle cx="12" cy="12" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
          </svg>
          <span aria-hidden="true">{formattedViewCount}</span>
        </span>
        <button
          className="editorial-publication__action editorial-publication__like"
          type="button"
          aria-label={liked ? labels.unlikeAction : labels.likeAction}
          aria-pressed={liked}
          disabled={loading || pending || !likesReady}
          onClick={toggleLike}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.7"
            />
          </svg>
          <span>{liked ? labels.likedButton : labels.likeButton}</span>
          <span className="editorial-publication__like-count" aria-label={labels.likeCount.replace("{count}", formattedCount)}>
            {formattedCount}
          </span>
        </button>
        {entityType === "event" ? listenButton : null}
        {entityType === "publication" ? (
          <ShareButton
            title={title}
            description={shareDescription}
            label={labels.share}
            copiedLabel={labels.shareCopied}
            errorLabel={labels.shareError}
            buttonClassName="editorial-publication__action editorial-publication__share"
            statusClassName="editorial-publication__action-status"
            visibleLabel={labels.shareShort ?? labels.share}
          />
        ) : null}
      </div>
      {likeStatus ? <span className="sr-only" role="status">{likeStatus}</span> : null}
      {viewStatus ? <span className="sr-only" role="status">{viewStatus}</span> : null}
    </div>
  );
}
