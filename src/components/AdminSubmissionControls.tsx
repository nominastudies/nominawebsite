"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { SubmissionStatus } from "@/lib/supabase/database";
import { deleteSubmission, saveSubmissionReview } from "@/app/[locale]/admin/actions";

const statuses: SubmissionStatus[] = ["pending", "in_review", "accepted", "rejected"];

export function AdminSubmissionControls({
  id,
  status,
  notes,
  labels,
  locale,
}: {
  id: string;
  status: SubmissionStatus;
  notes: string | null;
  labels: Dictionary["portal"];
  locale: Locale;
}) {
  const router = useRouter();
  const [nextStatus, setNextStatus] = useState(status);
  const [nextNotes, setNextNotes] = useState(notes ?? "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await saveSubmissionReview(id, nextStatus, nextNotes, locale);
      if (!result.ok) {
        setError(labels.saveError);
        return;
      }
      setMessage(labels.reviewSent);
      router.refresh();
    } catch {
      setError(labels.saveError);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(labels.confirmDelete)) return;
    setBusy(true);
    setError("");
    try {
      const result = await deleteSubmission(id, locale);
      if (!result.ok) {
        setError(labels.deleteError);
        return;
      }
      router.push(`/${locale}/admin/submissions`);
    } catch {
      setError(labels.deleteError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="portal-review">
      <label className="portal-field">
        <span>{labels.submissionStatus}</span>
        <select value={nextStatus} onChange={(event) => setNextStatus(event.target.value as SubmissionStatus)}>
          {statuses.map((value) => <option value={value} key={value}>{labels[value]}</option>)}
        </select>
      </label>
      <label className="portal-field">
        <span>{labels.editorialNote}</span>
        <textarea value={nextNotes} maxLength={4000} rows={3} onChange={(event) => setNextNotes(event.target.value)} />
      </label>
      {error ? <p className="portal-message portal-message--error" role="alert">{error}</p> : null}
      {message ? <p className="portal-message" role="status">{message}</p> : null}
      <div className="portal-actions">
        <button className="portal-button" type="button" disabled={busy} onClick={save}>
          {busy ? labels.saving : labels.sendReview}
        </button>
        <button className="portal-button portal-button--danger" type="button" disabled={busy} onClick={remove}>
          {labels.delete}
        </button>
      </div>
    </div>
  );
}
