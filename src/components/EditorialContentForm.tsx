"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { EditorialLabels } from "@/i18n/editorial-content";
import type { Database, SubmissionType } from "@/lib/supabase/database";
import { createClient } from "@/lib/supabase/client";
import { RichTextToolbar } from "@/components/RichTextToolbar";
import { useEditorialPublicationTitleSync } from "@/components/EditorialPublicationTitleSync";
import {
  saveEditorialEvent,
  saveEditorialPublication,
} from "@/app/[locale]/admin/content/actions";

type PublicationRow = Database["public"]["Tables"]["editorial_publications"]["Row"];
type EventRow = Database["public"]["Tables"]["editorial_events"]["Row"];
type Kind = "publications" | "events";
type SourceSubmission = {
  id: string;
  title: string;
  type: SubmissionType;
  submission_locale: Locale;
  abstract: string;
  body: string;
  authors: string;
};

type Props = {
  kind: Kind;
  locale: Locale;
  labels: EditorialLabels;
  portalLabels: Dictionary["portal"];
  defaultPublicationDate?: string;
  defaultPublicationTime?: string;
  publication?: PublicationRow;
  event?: EventRow;
  sourceSubmission?: SourceSubmission;
  sourceCoverImageUrl?: string;
  sourceImageUnavailable?: boolean;
  canPublish?: boolean;
};

const publicationTypeOptions = [
  ["opinion", "typeOpinion"],
  ["article", "typeArticle"],
  ["memo", "typeMemo"],
  ["policy-brief", "typePolicyBrief"],
  ["working-paper", "typeWorkingPaper"],
  ["book-monograph", "typeBookMonograph"],
] as const;
const eventTypeOptions = [
  ["discussion", "eventDiscussion"],
  ["academy", "eventAcademy"],
  ["field-visit", "eventFieldVisit"],
] as const;
const timezoneOptions = ["Asia/Jakarta", "Asia/Makassar", "Asia/Jayapura", "Asia/Singapore", "UTC"] as const;
const timezoneLabels: Record<(typeof timezoneOptions)[number], string> = {
  "Asia/Jakarta": "WIB — Jakarta",
  "Asia/Makassar": "WITA — Makassar",
  "Asia/Jayapura": "WIT — Jayapura",
  "Asia/Singapore": "SGT — Singapore",
  UTC: "UTC",
};
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const maxImageSize = 5 * 1024 * 1024;
const eventCoverBucket = "nomina-event-covers";
const publicationCoverBucket = "nomina-publication-covers";
const imageExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};
const initialEditorialActionState = { status: "idle" as const };

function sourceSubmissionSlug(submission: SourceSubmission) {
  const titleSlug = slugify(submission.title) || "submission";
  return `${titleSlug.slice(0, 89)}-${submission.id.slice(0, 8)}`;
}

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);
}

function Field({
  name,
  label,
  hint,
  required = false,
  invalid,
  children,
}: {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  invalid: boolean;
  children: ReactNode;
}) {
  return (
    <div className="editorial-field">
      <label htmlFor={name}>
        {label} {required ? <span aria-hidden="true">*</span> : null}
      </label>
      {children}
      {hint ? <small>{hint}</small> : null}
      {invalid ? <span className="editorial-field__error">!</span> : null}
    </div>
  );
}

function EditorialRichTextEditor({
  id,
  name,
  initialHtml,
  placeholder,
  portalLabels,
}: {
  id: string;
  name: string;
  initialHtml: string;
  placeholder: string;
  portalLabels: Dictionary["portal"];
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editorRef.current) editorRef.current.innerHTML = initialHtml;
    if (valueRef.current) valueRef.current.value = initialHtml;
  }, [initialHtml]);

  function updateValue() {
    if (editorRef.current && valueRef.current) {
      valueRef.current.value = editorRef.current.innerHTML;
    }
  }

  function formatText(command: string, value?: string) {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
    updateValue();
  }

  return (
    <div className="portal-editor editorial-rich-text">
      <RichTextToolbar
        editorRef={editorRef}
        labels={portalLabels}
        onFormat={formatText}
        onContentChange={updateValue}
      />
      <div
        ref={editorRef}
        id={id}
        className="portal-editor__surface"
        contentEditable
        suppressContentEditableWarning
        dangerouslySetInnerHTML={{ __html: initialHtml }}
        role="textbox"
        aria-label={portalLabels.manuscript}
        aria-multiline="true"
        aria-required="true"
        data-placeholder={placeholder}
        onInput={updateValue}
      />
      <input ref={valueRef} type="hidden" name={name} defaultValue={initialHtml} />
    </div>
  );
}

export function EditorialContentForm({
  kind,
  locale,
  labels,
  portalLabels,
  defaultPublicationDate,
  defaultPublicationTime,
  publication,
  event,
  sourceSubmission,
  sourceCoverImageUrl = "",
  sourceImageUnavailable = false,
  canPublish = true,
}: Props) {
  const isPublication = kind === "publications";
  const singleLanguagePublication = isPublication && (
    !publication || publication.content_title !== null || Boolean(publication?.source_submission_id) || Boolean(sourceSubmission)
  );
  const isEditing = Boolean(publication || event);
  const action = isPublication ? saveEditorialPublication : saveEditorialEvent;
  const [state, formAction, pending] = useActionState(action, initialEditorialActionState);
  const publicationTitleSync = useEditorialPublicationTitleSync();
  const publicationStatusRef = useRef<HTMLSelectElement>(null);
  const [slug, setSlug] = useState(publication?.slug ?? event?.slug ?? (sourceSubmission ? sourceSubmissionSlug(sourceSubmission) : ""));
  const [slugEdited, setSlugEdited] = useState(isEditing || Boolean(sourceSubmission));
  const [coverImageUrl, setCoverImageUrl] = useState(publication?.cover_image_url ?? event?.cover_image_url ?? "");
  const [useSourceCover, setUseSourceCover] = useState(Boolean(sourceCoverImageUrl && !publication?.cover_image_url));
  const [coverUploadId, setCoverUploadId] = useState("");
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [coverUploadError, setCoverUploadError] = useState("");
  const invalidFields = state.invalidFields ?? [];
  const contentTitle = publication?.content_title ?? sourceSubmission?.title ?? (
    locale === "id" ? publication?.title_id : publication?.title_en
  ) ?? "";
  const contentExcerpt = publication?.content_excerpt ?? sourceSubmission?.abstract ?? (
    locale === "id" ? publication?.excerpt_id : publication?.excerpt_en
  ) ?? "";
  const contentBody = publication?.content_body ?? sourceSubmission?.body ?? (
    locale === "id" ? publication?.body_id : publication?.body_en
  ) ?? "";
  const previewCoverImageUrl = coverImageUrl || (useSourceCover ? sourceCoverImageUrl : "");
  const invalid = (name: string) => invalidFields.includes(name);
  const updateSlug = (value: string) => {
    if (!slugEdited) setSlug(slugify(value));
  };
  const uploadEventCover = async (file?: File) => {
    if (!file) return;
    setCoverUploadError("");
    if (!allowedImageTypes.has(file.type) || file.size > maxImageSize) {
      setCoverUploadError(labels.imageInvalid);
      return;
    }

    setIsUploadingCover(true);
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) {
        console.error("Could not verify the user before uploading an event cover.", userError);
        setCoverUploadError(labels.imageAuthRequired);
        return;
      }
      if (!user) {
        setCoverUploadError(labels.imageAuthRequired);
        return;
      }

      let uploadId = event?.id ?? coverUploadId;
      if (!uploadId) {
        uploadId = crypto.randomUUID();
        setCoverUploadId(uploadId);
      }

      const filePath = `events/${uploadId}/cover`;
      const { data, error: uploadError } = await supabase.storage
        .from(eventCoverBucket)
        .upload(filePath, file, {
          cacheControl: "0",
          contentType: file.type,
          upsert: true,
        });
      if (uploadError) {
        console.error("Could not upload the event cover image.", uploadError);
        const message = uploadError.message.toLowerCase();
        if (uploadError.statusCode === "404" || message.includes("bucket")) {
          setCoverUploadError(labels.imageStorageSetup);
        } else if (
          uploadError.statusCode === "403" ||
          message.includes("row-level security") ||
          message.includes("not authorized")
        ) {
          setCoverUploadError(labels.imagePermissionError);
        } else {
          setCoverUploadError(labels.imageUploadError);
        }
        return;
      }

      const { data: publicUrl } = supabase.storage.from(eventCoverBucket).getPublicUrl(data.path);
      setCoverImageUrl(publicUrl.publicUrl);
    } catch (error) {
      console.error("Unexpected error while uploading the event cover image.", error);
      setCoverUploadError(labels.imageUploadError);
    } finally {
      setIsUploadingCover(false);
    }
  };
  const uploadPublicationCover = async (file?: File) => {
    if (!file) return;
    setCoverUploadError("");
    if (!allowedImageTypes.has(file.type) || file.size > maxImageSize) {
      setCoverUploadError(labels.imageInvalid);
      return;
    }

    setIsUploadingCover(true);
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) {
        console.error("Could not verify the user before uploading a publication cover.", userError);
        setCoverUploadError(labels.imageAuthRequired);
        return;
      }
      if (!user) {
        setCoverUploadError(labels.imageAuthRequired);
        return;
      }

      const extension = imageExtensions[file.type];
      const filePath = `editorial/${user.id}/${crypto.randomUUID()}.${extension}`;
      const { data, error: uploadError } = await supabase.storage
        .from(publicationCoverBucket)
        .upload(filePath, file, {
          cacheControl: "31536000",
          contentType: file.type,
          upsert: false,
        });
      if (uploadError) {
        console.error("Could not upload the publication cover image.", uploadError);
        const message = uploadError.message.toLowerCase();
        if (uploadError.statusCode === "404" || message.includes("bucket")) {
          setCoverUploadError(labels.publicationImageStorageSetup);
        } else if (
          uploadError.statusCode === "403" ||
          message.includes("row-level security") ||
          message.includes("not authorized")
        ) {
          setCoverUploadError(labels.publicationImagePermissionError);
        } else {
          setCoverUploadError(labels.imageUploadError);
        }
        return;
      }

      const { data: publicUrl } = supabase.storage.from(publicationCoverBucket).getPublicUrl(data.path);
      setCoverImageUrl(publicUrl.publicUrl);
      setUseSourceCover(false);
    } catch (error) {
      console.error("Unexpected error while uploading the publication cover image.", error);
      setCoverUploadError(labels.imageUploadError);
    } finally {
      setIsUploadingCover(false);
    }
  };
  const input = (name: string, value: string, type = "text", maxLength?: number, required = true) => (
    <input
      id={name}
      name={name}
      type={type}
      defaultValue={value}
      maxLength={maxLength}
      minLength={name.startsWith("title") ? 5 : name === "authors" ? 2 : undefined}
      aria-invalid={invalid(name)}
      required={required}
    />
  );
  const textarea = (name: string, value: string, maxLength: number, rows = 5, required = true) => (
    <textarea
      id={name}
      name={name}
      defaultValue={value}
      maxLength={maxLength}
      minLength={name.startsWith("excerpt") || name.startsWith("summary") ? 30
        : name.startsWith("body_") ? 100
          : name.startsWith("description_") ? 50 : undefined}
      rows={rows}
      aria-invalid={invalid(name)}
      required={required}
    />
  );
  const statusOptions = isPublication
    ? [["draft", labels.draft], ["published", labels.published], ["archived", labels.archived]]
    : [["draft", labels.draft], ["published", labels.published], ["cancelled", labels.cancelled], ["archived", labels.archived]];
  const initialStatus = publication?.status === "published" && !canPublish
    ? "draft"
    : publication?.status ?? event?.status ?? "draft";
  const invalidLabels: Record<string, string> = {
    slug: labels.slug,
    theme: labels.theme,
    type: labels.type,
    content_title: labels.contentTitle,
    content_excerpt: labels.contentSummary,
    content_body: labels.contentBody,
    title_en: isPublication ? labels.titleEn : labels.title,
    title_id: labels.titleId,
    excerpt_en: labels.excerptEn,
    excerpt_id: labels.excerptId,
    body_en: labels.bodyEn,
    body_id: labels.bodyId,
    authors: labels.authors,
    published_on: labels.publicationDate,
    external_url: labels.externalUrl,
    reading_minutes: labels.readingMinutes,
    summary_en: labels.summaryEn,
    summary_id: labels.summaryId,
    description_en: labels.descriptionEn,
    description_id: labels.descriptionId,
    starts_on: labels.startsOn,
    starts_at: labels.startsAt,
    ends_on: labels.endsOn,
    ends_at: labels.endsAt,
    timezone: labels.timezone,
    format: labels.format,
    venue_en: labels.venueEn,
    venue_id: labels.venueId,
    address: labels.address,
    speakers: labels.speakers,
    capacity: labels.capacity,
    registration_url: labels.registrationUrl,
    recording_url: labels.recordingUrl,
    cover_image_url: isPublication ? labels.coverImage : labels.eventCoverImage,
    seo_title: labels.seoTitle,
    seo_description: labels.seoDescription,
    seo_title_en: labels.seoTitleEn,
    seo_title_id: labels.seoTitleId,
    seo_description_en: labels.seoDescriptionEn,
    seo_description_id: labels.seoDescriptionId,
    status: isPublication ? labels.publicationStatus : labels.status,
  };

  return (
    <form className={`editorial-form${isPublication ? " editorial-form--publication" : " editorial-form--event"}`} action={formAction} noValidate>
      <input type="hidden" name="locale" value={locale} />
      {publication || event ? <input type="hidden" name="id" value={(publication ?? event)!.id} /> : null}
      {isPublication ? (
        <>
          <input type="hidden" name="content_mode" value={singleLanguagePublication ? "single" : "localized"} />
          <input
            type="hidden"
            name="source_submission_id"
            value={publication?.source_submission_id ?? sourceSubmission?.id ?? ""}
          />
        </>
      ) : null}
      {singleLanguagePublication ? (
        <div className="editorial-form__source-note">
          <p>{sourceSubmission ? labels.sourceSubmissionHint : labels.singleLanguageHint}</p>
        </div>
      ) : null}
      <section className="editorial-form__section" aria-labelledby="editorial-identity">
        <h2 id="editorial-identity">{labels.identity}</h2>
        <div className="editorial-form__grid">
          <Field name="slug" label={labels.slug} hint={labels.slugHint} required invalid={invalid("slug")}>
            <input
              id="slug"
              name="slug"
              value={slug}
              onChange={(change) => {
                setSlugEdited(true);
                setSlug(change.target.value);
              }}
              maxLength={100}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              aria-invalid={invalid("slug")}
              required
            />
          </Field>
          <Field name="type" label={labels.type} required invalid={invalid("type")}>
            <select id="type" name="type" defaultValue={publication?.type ?? event?.type ?? sourceSubmission?.type ?? ""} required aria-invalid={invalid("type")}>
              <option value="" disabled>—</option>
              {isPublication
                ? publicationTypeOptions.map(([value, labelKey]) => (
                  <option value={value} key={value}>{labels[labelKey]}</option>
                ))
                : eventTypeOptions.map(([value, labelKey]) => (
                  <option value={value} key={value}>{labels[labelKey]}</option>
                ))}
            </select>
          </Field>
          <Field name="theme" label={labels.theme} required invalid={invalid("theme")}>
            <select id="theme" name="theme" defaultValue={publication?.theme ?? event?.theme ?? 1} required aria-invalid={invalid("theme")}>
              {[1, 2, 3, 4, 5, 6].map((themeNumber) => <option value={themeNumber} key={themeNumber}>{themeNumber}</option>)}
            </select>
          </Field>
          <Field
            name="status"
            label={isPublication ? labels.publicationStatus : labels.status}
            hint={labels.statusHint}
            required
            invalid={invalid("status")}
          >
            <select
              ref={isPublication ? publicationStatusRef : undefined}
              id="status"
              name="status"
              defaultValue={initialStatus}
              required
              aria-invalid={invalid("status")}
            >
              {statusOptions.map(([value, label]) => (
                <option value={value} key={value} disabled={isPublication && value === "published" && !canPublish}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          {singleLanguagePublication ? (
            <Field name="content_title" label={labels.contentTitle} hint={labels.titleHint} required invalid={invalid("content_title")}>
              <input
                id="content_title"
                name="content_title"
                type="text"
                defaultValue={contentTitle}
                maxLength={200}
                minLength={5}
                onChange={(change) => {
                  updateSlug(change.target.value);
                  publicationTitleSync?.setTitle(change.target.value);
                }}
                aria-invalid={invalid("content_title")}
                required
              />
            </Field>
          ) : (
            <>
              <Field name="title_en" label={isPublication ? labels.titleEn : labels.title} hint={labels.titleHint} required invalid={invalid("title_en")}>
                <input
                  id="title_en"
                  name="title_en"
                  type="text"
                  defaultValue={publication?.title_en ?? event?.title_en ?? ""}
                  maxLength={200}
                  minLength={5}
                  onChange={(change) => {
                    updateSlug(change.target.value);
                    publicationTitleSync?.setTitle(change.target.value);
                  }}
                  aria-invalid={invalid("title_en")}
                  required
                />
              </Field>
              {isPublication ? (
                <Field name="title_id" label={labels.titleId} hint={labels.titleHint} required invalid={invalid("title_id")}>
                  {input("title_id", publication?.title_id ?? "", "text", 200)}
                </Field>
              ) : null}
            </>
          )}
          {isPublication ? (
            <Field name="cover_image_url" label={labels.coverImage} hint={labels.imageHint} invalid={invalid("cover_image_url")}>
              <input
                id="cover_image_url"
                name="cover_image_url"
                type="url"
                value={coverImageUrl}
                maxLength={2048}
                aria-invalid={invalid("cover_image_url")}
                onChange={(change) => {
                  setCoverImageUrl(change.target.value);
                  setUseSourceCover(false);
                }}
              />
              <input type="hidden" name="use_submission_cover" value={useSourceCover ? "true" : "false"} />
              <label className="editorial-upload__label" htmlFor="publication_cover_file">{labels.uploadCoverImage}</label>
              <input
                id="publication_cover_file"
                className="editorial-upload__input"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                disabled={isUploadingCover}
                onChange={(change) => void uploadPublicationCover(change.target.files?.[0])}
              />
              <small>{labels.imageUploadHint}</small>
              {isUploadingCover ? <small role="status">{labels.imageUploading}</small> : null}
              {coverUploadError ? <p className="editorial-upload__error" role="alert">{coverUploadError}</p> : null}
              {previewCoverImageUrl ? (
                <div className="editorial-form__source-cover">
                  <Image
                    src={previewCoverImageUrl}
                    alt={useSourceCover ? labels.submissionPhoto : labels.coverImage}
                    width={720}
                    height={450}
                    unoptimized
                  />
                  <span>{useSourceCover ? labels.submissionPhoto : labels.coverImage}</span>
                </div>
              ) : null}
              {previewCoverImageUrl ? (
                <button
                  className="portal-button"
                  type="button"
                  disabled={isUploadingCover}
                  onClick={() => {
                    setCoverImageUrl("");
                    setUseSourceCover(false);
                  }}
                >
                  {labels.removeCoverImage}
                </button>
              ) : null}
              {!previewCoverImageUrl && sourceCoverImageUrl ? (
                <button
                  className="portal-button"
                  type="button"
                  disabled={isUploadingCover}
                  onClick={() => setUseSourceCover(true)}
                >
                  {labels.useSubmissionPhoto}
                </button>
              ) : null}
              {sourceImageUnavailable ? (
                <p className="editorial-upload__error" role="status">{labels.sourceImageUnavailable}</p>
              ) : null}
            </Field>
          ) : (
            <>
              <input type="hidden" name="cover_image_url" value={coverImageUrl} />
              <Field name="event_cover_image" label={labels.eventCoverImage} invalid={invalid("cover_image_url")}>
                <input
                  id="event_cover_image"
                  className="editorial-upload__input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  disabled={isUploadingCover}
                  aria-invalid={invalid("cover_image_url")}
                  onChange={(change) => void uploadEventCover(change.target.files?.[0])}
                />
                <small>{labels.imageUploadHint}</small>
                {isUploadingCover ? <small role="status">{labels.imageUploading}</small> : null}
                {coverUploadError ? <p className="editorial-upload__error" role="alert">{coverUploadError}</p> : null}
                {coverImageUrl ? (
                  <div className="editorial-upload__preview">
                    <Image src={coverImageUrl} alt="" width={640} height={360} unoptimized />
                  </div>
                ) : null}
              </Field>
            </>
          )}
        </div>
      </section>

      <section className="editorial-form__section" aria-labelledby="editorial-language">
        <h2 id="editorial-language">{isPublication ? (singleLanguagePublication ? labels.contentSummary : labels.language) : labels.eventContent}</h2>
        {isPublication ? (
          <div className={`editorial-form__grid${singleLanguagePublication ? " editorial-form__grid--single" : ""}`}>
            {singleLanguagePublication ? (
              <Field name="content_excerpt" label={labels.contentSummary} hint={labels.excerptHint} required invalid={invalid("content_excerpt")}>
                <textarea
                  id="content_excerpt"
                  name="content_excerpt"
                  defaultValue={contentExcerpt}
                  maxLength={2000}
                  minLength={30}
                  rows={4}
                  aria-invalid={invalid("content_excerpt")}
                  required
                />
              </Field>
            ) : (
              <>
                <Field name="excerpt_en" label={labels.excerptEn} hint={labels.excerptHint} required invalid={invalid("excerpt_en")}>
                  {textarea("excerpt_en", publication?.excerpt_en ?? "", 1200, 4)}
                </Field>
                <Field name="excerpt_id" label={labels.excerptId} hint={labels.excerptHint} required invalid={invalid("excerpt_id")}>
                  {textarea("excerpt_id", publication?.excerpt_id ?? "", 1200, 4)}
                </Field>
              </>
            )}
            <Field name="authors" label={labels.authors} hint={labels.authorsHint} required invalid={invalid("authors")}>
              {input("authors", publication?.authors ?? sourceSubmission?.authors ?? "", "text", 500)}
            </Field>
            <Field name="published_on" label={labels.publicationDate} required invalid={invalid("published_on")}>
              {input("published_on", publication?.published_on ?? defaultPublicationDate ?? "", "date")}
            </Field>
            <Field name="published_time" label={labels.publicationTime} required invalid={invalid("published_time")}>
              {input("published_time", publication?.published_time.slice(0, 5) ?? defaultPublicationTime ?? "", "time")}
            </Field>
          </div>
        ) : (
          <div className="editorial-form__grid editorial-form__grid--single">
            <Field name="summary_en" label={labels.summaryEn} hint={labels.summaryHint} required invalid={invalid("summary_en")}>
              {textarea("summary_en", event?.summary_en ?? "", 800, 4)}
            </Field>
          </div>
        )}
      </section>

      {isPublication ? (
        <section className="editorial-form__section" aria-labelledby="editorial-body">
          <h2 id="editorial-body">{singleLanguagePublication ? labels.contentBody : labels.bodySection}</h2>
          <div className="editorial-form__grid editorial-form__grid--single">
            {singleLanguagePublication ? (
              <Field name="content_body" label={labels.contentBody} hint={labels.bodyHint} required invalid={invalid("content_body")}>
                <EditorialRichTextEditor
                  id="content_body"
                  name="content_body"
                  initialHtml={contentBody}
                  placeholder={portalLabels.manuscriptPlaceholder}
                  portalLabels={portalLabels}
                />
              </Field>
            ) : (
              <>
                <Field name="body_en" label={labels.bodyEn} hint={labels.bodyHint} required invalid={invalid("body_en")}>
                  {textarea("body_en", publication?.body_en ?? "", 100000, 18)}
                </Field>
                <Field name="body_id" label={labels.bodyId} hint={labels.bodyHint} required invalid={invalid("body_id")}>
                  {textarea("body_id", publication?.body_id ?? "", 100000, 18)}
                </Field>
              </>
            )}
            <Field name="reading_minutes" label={labels.readingMinutes} invalid={invalid("reading_minutes")}>
              <input
                id="reading_minutes"
                name="reading_minutes"
                type="number"
                min={1}
                max={240}
                defaultValue={publication?.reading_minutes ?? ""}
                aria-invalid={invalid("reading_minutes")}
              />
            </Field>
            <Field name="external_url" label={labels.externalUrl} invalid={invalid("external_url")}>
              <input
                id="external_url"
                name="external_url"
                type="url"
                maxLength={2048}
                defaultValue={publication?.external_url ?? ""}
                aria-invalid={invalid("external_url")}
              />
            </Field>
            <label className="editorial-checkbox">
              <input type="checkbox" name="featured" defaultChecked={publication?.featured ?? false} />
              <span>{labels.featured}</span>
            </label>
          </div>
        </section>
      ) : (
        <section className="editorial-form__section" aria-labelledby="editorial-description">
          <h2 id="editorial-description">{labels.bodySection}</h2>
          <div className="editorial-form__grid editorial-form__grid--single">
            <Field name="description_en" label={labels.descriptionEn} hint={labels.descriptionHint} required invalid={invalid("description_en")}>
              {textarea("description_en", event?.description_en ?? "", 100000, 14)}
            </Field>
          </div>
        </section>
      )}

      {!isPublication ? (
        <section className="editorial-form__section" aria-labelledby="editorial-logistics">
          <h2 id="editorial-logistics">{labels.logistics}</h2>
          <p className="editorial-form__hint">{labels.dateHint}</p>
          <div className="editorial-form__grid">
            <Field name="starts_on" label={labels.startsOn} required invalid={invalid("starts_on")}>
              {input("starts_on", event?.starts_on ?? "", "date")}
            </Field>
            <Field name="starts_at" label={labels.startsAt} required invalid={invalid("starts_at")}>
              {input("starts_at", event?.starts_at.slice(0, 5) ?? "", "time")}
            </Field>
            <Field name="ends_on" label={labels.endsOn} required invalid={invalid("ends_on")}>
              {input("ends_on", event?.ends_on ?? "", "date")}
            </Field>
            <Field name="ends_at" label={labels.endsAt} required invalid={invalid("ends_at")}>
              {input("ends_at", event?.ends_at.slice(0, 5) ?? "", "time")}
            </Field>
            <Field name="timezone" label={labels.timezone} required invalid={invalid("timezone")}>
              <select id="timezone" name="timezone" defaultValue={event?.timezone ?? "Asia/Jakarta"} required aria-invalid={invalid("timezone")}>
                {timezoneOptions.map((zone) => <option value={zone} key={zone}>{timezoneLabels[zone]}</option>)}
              </select>
            </Field>
            <Field name="format" label={labels.format} required invalid={invalid("format")}>
              <select id="format" name="format" defaultValue={event?.format ?? ""} required aria-invalid={invalid("format")}>
                <option value="" disabled>—</option>
                <option value="online">{labels.formatOnline}</option>
                <option value="in-person">{labels.formatInPerson}</option>
                <option value="hybrid">{labels.formatHybrid}</option>
              </select>
            </Field>
            <Field name="venue_en" label={labels.venueEn} required invalid={invalid("venue_en")}>
              {input("venue_en", event?.venue_en ?? "", "text", 250)}
            </Field>
            <Field name="address" label={labels.address} invalid={invalid("address")}>
              <textarea id="address" name="address" defaultValue={event?.address ?? ""} maxLength={1000} rows={3} aria-invalid={invalid("address")} />
            </Field>
            <Field name="speakers" label={labels.speakers} invalid={invalid("speakers")}>
              <textarea id="speakers" name="speakers" defaultValue={event?.speakers ?? ""} maxLength={2000} rows={3} aria-invalid={invalid("speakers")} />
            </Field>
            <Field name="capacity" label={labels.capacity} invalid={invalid("capacity")}>
              <input
                id="capacity"
                name="capacity"
                type="number"
                min={1}
                max={1000000}
                defaultValue={event?.capacity ?? ""}
                aria-invalid={invalid("capacity")}
              />
            </Field>
            <Field name="registration_url" label={labels.registrationUrl} invalid={invalid("registration_url")}>
              <input
                id="registration_url"
                name="registration_url"
                type="url"
                maxLength={2048}
                defaultValue={event?.registration_url ?? ""}
                aria-invalid={invalid("registration_url")}
              />
            </Field>
            <Field name="recording_url" label={labels.recordingUrl} invalid={invalid("recording_url")}>
              <input
                id="recording_url"
                name="recording_url"
                type="url"
                maxLength={2048}
                defaultValue={event?.recording_url ?? ""}
                aria-invalid={invalid("recording_url")}
              />
            </Field>
          </div>
        </section>
      ) : null}

      <section className="editorial-form__section" aria-labelledby="editorial-seo">
        <h2 id="editorial-seo">{labels.discoverability}</h2>
        {isPublication ? (
          singleLanguagePublication ? (
            <div className="editorial-form__grid">
              <Field name="seo_title" label={labels.seoTitle} hint={labels.seoTitleHint} invalid={invalid("seo_title")}>
                {input("seo_title", publication?.seo_title_en ?? "", "text", 70, false)}
              </Field>
              <Field name="seo_description" label={labels.seoDescription} hint={labels.seoDescriptionHint} invalid={invalid("seo_description")}>
                {textarea("seo_description", publication?.seo_description_en ?? "", 160, 3, false)}
              </Field>
            </div>
          ) : (
            <div className="editorial-form__grid">
              <Field name="seo_title_en" label={labels.seoTitleEn} hint={labels.seoTitleHint} invalid={invalid("seo_title_en")}>
                {input("seo_title_en", publication?.seo_title_en ?? "", "text", 70, false)}
              </Field>
              <Field name="seo_title_id" label={labels.seoTitleId} hint={labels.seoTitleHint} invalid={invalid("seo_title_id")}>
                {input("seo_title_id", publication?.seo_title_id ?? "", "text", 70, false)}
              </Field>
              <Field name="seo_description_en" label={labels.seoDescriptionEn} hint={labels.seoDescriptionHint} invalid={invalid("seo_description_en")}>
                {textarea("seo_description_en", publication?.seo_description_en ?? "", 160, 3, false)}
              </Field>
              <Field name="seo_description_id" label={labels.seoDescriptionId} hint={labels.seoDescriptionHint} invalid={invalid("seo_description_id")}>
                {textarea("seo_description_id", publication?.seo_description_id ?? "", 160, 3, false)}
              </Field>
            </div>
          )
        ) : (
          <div className="editorial-form__grid editorial-form__grid--single">
            <Field name="seo_title_en" label={labels.seoTitle} hint={labels.seoTitleHint} invalid={invalid("seo_title_en")}>
              {input("seo_title_en", event?.seo_title_en ?? "", "text", 70, false)}
            </Field>
            <Field name="seo_description_en" label={labels.seoDescription} hint={labels.seoDescriptionHint} invalid={invalid("seo_description_en")}>
              {textarea("seo_description_en", event?.seo_description_en ?? "", 160, 3, false)}
            </Field>
          </div>
        )}
      </section>

      {state.status === "invalid" ? (
        <p className="editorial-form__message editorial-form__message--error" role="alert">
          {labels.invalidFields} {invalidFields.map((name) => invalidLabels[name] ?? name).join(", ")}
        </p>
      ) : null}
      {state.status === "slug_taken" ? <p className="editorial-form__message editorial-form__message--error" role="alert">{labels.slugTaken}</p> : null}
      {state.status === "unauthorized" ? <p className="editorial-form__message editorial-form__message--error" role="alert">{labels.unauthorized}</p> : null}
      {state.status === "image_failure" ? <p className="editorial-form__message editorial-form__message--error" role="alert">{labels.imagePublishError}</p> : null}
      {state.status === "source_not_accepted" ? <p className="editorial-form__message editorial-form__message--error" role="alert">{labels.sourceNotAccepted}</p> : null}
      {state.status === "failure" ? <p className="editorial-form__message editorial-form__message--error" role="alert">{labels.saveError}</p> : null}
      {state.status === "success" ? (
        <p className="editorial-form__message" role="status">
          {state.published ? labels.publishedSuccessfully : labels.saved}
        </p>
      ) : null}

      {isPublication && !canPublish ? (
        <p className="editorial-form__message" role="status">{labels.sourceNotAccepted}</p>
      ) : null}
      <div className="editorial-form__actions">
        <button className="portal-button" type="submit" disabled={pending || isUploadingCover}>
          {pending
            ? (isPublication ? labels.savingPublication : labels.saving)
            : (isPublication ? labels.savePublication : labels.save)}
        </button>
        {isPublication ? (
          <button
            className="portal-button"
            type="submit"
            name="editorial_intent"
            value="publish"
            disabled={pending || isUploadingCover || !canPublish}
            onClick={() => {
              if (publicationStatusRef.current) publicationStatusRef.current.value = "published";
            }}
          >
            {pending ? labels.publishing : labels.publish}
          </button>
        ) : null}
      </div>
    </form>
  );
}
