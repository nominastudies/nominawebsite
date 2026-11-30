"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import type { SubmissionType } from "@/lib/supabase/database";
import { createClient } from "@/lib/supabase/client";

const types: SubmissionType[] = [
  "opinion",
  "article",
];
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const imageExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};
const maxImageSize = 5 * 1024 * 1024;
const submissionImageBucket = "nomina-submission-images";
const maxManuscriptLength = 100_000;

type InitialSubmission = {
  id: string;
  title: string;
  type: SubmissionType;
  abstract: string;
  body: string;
  admin_notes: string | null;
  submission_locale: "en" | "id";
  cover_image_path: string | null;
  imageUrl: string;
  imageError: boolean;
};

type Props = {
  labels: Dictionary["portal"];
  locale: Locale;
  initialSubmission?: InitialSubmission;
};

export function SubmissionForm({ labels, locale, initialSubmission }: Props) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isRemovingImage, setIsRemovingImage] = useState(false);
  const [imageError, setImageError] = useState(initialSubmission?.imageError ? labels.imagePreviewError : "");
  const [coverImagePath, setCoverImagePath] = useState(initialSubmission?.cover_image_path ?? "");
  const [coverImagePreview, setCoverImagePreview] = useState(initialSubmission?.imageUrl ?? "");
  const [bodyLength, setBodyLength] = useState(0);
  const editorRef = useRef<HTMLDivElement>(null);
  const originalCoverImagePath = initialSubmission?.cover_image_path ?? "";

  useEffect(() => {
    return () => {
      if (coverImagePreview.startsWith("blob:")) URL.revokeObjectURL(coverImagePreview);
    };
  }, [coverImagePreview]);

  useEffect(() => {
    if (!initialSubmission || !editorRef.current) return;
    editorRef.current.innerHTML = initialSubmission.body;
    setBodyLength((editorRef.current.innerText ?? "").replace(/\u00a0/g, " ").trim().length);
  }, [initialSubmission]);

  function updateBody() {
    const editor = editorRef.current;
    if (!editor) return;
    setBodyLength((editor.innerText ?? "").replace(/\u00a0/g, " ").trim().length);
  }

  function formatText(command: string, value?: string) {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    document.execCommand(command, false, value);
    updateBody();
  }

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    setImageError("");
    if (!allowedImageTypes.has(file.type) || file.size > maxImageSize) {
      setImageError(labels.imageInvalid);
      return;
    }

    setIsUploadingImage(true);
    let previewUrl = "";
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) {
        console.error("Could not verify the user before uploading a submission image.", userError);
        setImageError(labels.imageAuthRequired);
        return;
      }
      if (!user) {
        setImageError(labels.imageAuthRequired);
        return;
      }

      const path = `${user.id}/${crypto.randomUUID()}.${imageExtensions[file.type]}`;
      const { data, error: uploadError } = await supabase.storage
        .from(submissionImageBucket)
        .upload(path, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });
      if (uploadError) {
        console.error("Could not upload the submission image.", uploadError);
        const message = uploadError.message.toLowerCase();
        if (uploadError.statusCode === "404" || message.includes("bucket")) {
          setImageError(labels.imageStorageSetup);
        } else if (
          uploadError.statusCode === "403" ||
          message.includes("row-level security") ||
          message.includes("not authorized")
        ) {
          setImageError(labels.imagePermissionError);
        } else {
          setImageError(labels.imageUploadError);
        }
        return;
      }

      previewUrl = URL.createObjectURL(file);
      const previousPath = coverImagePath;
      setCoverImagePath(data.path);
      setCoverImagePreview(previewUrl);
      setSuccess("");

      if (previousPath && previousPath !== originalCoverImagePath) {
        const { error: removeError } = await supabase.storage
          .from(submissionImageBucket)
          .remove([previousPath]);
        if (removeError) {
          console.error("Could not remove the replaced submission image.", removeError);
          setImageError(labels.imageRemoveError);
        }
      }
    } catch (uploadError) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      console.error("Unexpected error while uploading a submission image.", uploadError);
      setImageError(labels.imageUploadError);
    } finally {
      setIsUploadingImage(false);
    }
  }

  async function removeImage() {
    setImageError("");
    if (coverImagePath && coverImagePath !== originalCoverImagePath) {
      setIsRemovingImage(true);
      try {
        const supabase = createClient();
        const { error: removeError } = await supabase.storage
          .from(submissionImageBucket)
          .remove([coverImagePath]);
        if (removeError) {
          console.error("Could not remove the submission image.", removeError);
          setImageError(labels.imageRemoveError);
          return;
        }
      } catch (removeError) {
        console.error("Unexpected error while removing a submission image.", removeError);
        setImageError(labels.imageRemoveError);
        return;
      } finally {
        setIsRemovingImage(false);
      }
    }
    setCoverImagePath("");
    setCoverImagePreview("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const title = String(formData.get("title") ?? "").trim();
    const selectedType = types.find((type) => type === String(formData.get("type") ?? ""));
    const abstract = String(formData.get("abstract") ?? "").trim();
    const body = editorRef.current?.innerHTML.trim() ?? "";
    const bodyText = (editorRef.current?.innerText ?? "").replace(/\u00a0/g, " ").trim();

    if (!selectedType) {
      setError(initialSubmission ? labels.updateError : labels.submitError);
      return;
    }
    if (!coverImagePath) {
      setError(labels.imageRequired);
      return;
    }
    if (bodyText.length < 100 || bodyText.length > maxManuscriptLength || body.length > maxManuscriptLength) {
      setError(labels.manuscriptLengthError);
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) {
        console.error("Could not verify the user before submitting writing.", userError);
        setError(initialSubmission ? labels.updateError : labels.submitError);
        return;
      }
      if (!user) {
        setError(initialSubmission ? labels.updateError : labels.submitError);
        return;
      }

      if (initialSubmission) {
        const { data: updatedSubmission, error: updateError } = await supabase
          .from("submissions")
          .update({
            title,
            type: selectedType,
            abstract,
            body,
            submission_locale: initialSubmission.submission_locale,
            cover_image_path: coverImagePath || null,
            status: "pending",
          })
          .eq("id", initialSubmission.id)
          .eq("user_id", user.id)
          .select("id")
          .maybeSingle();
        if (updateError || !updatedSubmission) {
          if (updateError) console.error("Could not save the writer's submission revisions.", updateError);
          setError(labels.updateError);
          return;
        }

        let cleanupFailed = false;
        const nextImagePath = coverImagePath || null;
        if (originalCoverImagePath && originalCoverImagePath !== nextImagePath) {
          const { error: removeError } = await supabase.storage
            .from(submissionImageBucket)
            .remove([originalCoverImagePath]);
          if (removeError) {
            console.error("The revised submission was saved, but its previous cover image could not be removed.", removeError);
            setImageError(labels.imageRemoveError);
            cleanupFailed = true;
          }
        }

        setSuccess(labels.updateSuccess);
        if (!cleanupFailed) router.push(`/${locale}/dashboard`);
        return;
      }

      const { error: insertError } = await supabase.from("submissions").insert({
        user_id: user.id,
        title,
        type: selectedType,
        abstract,
        body,
        submission_locale: locale,
        cover_image_path: coverImagePath || null,
      });
      if (insertError) {
        console.error("Could not submit writing.", insertError);
        setError(labels.submitError);
        return;
      }

      form.reset();
      if (editorRef.current) editorRef.current.innerHTML = "";
      setBodyLength(0);
      setCoverImagePath("");
      setCoverImagePreview("");
      setSuccess(labels.submitSuccess);
    } catch (submitError) {
      console.error("Unexpected error while submitting writing.", submitError);
      setError(labels.submitError);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="portal-form" onSubmit={handleSubmit}>
      <p className="portal-form__required-note">{labels.requiredFieldsHint}</p>

      <div className="portal-field">
        <label htmlFor="submission-image">
          {labels.coverImage}<span className="portal-required" aria-hidden="true"> *</span>
        </label>
        <input
          id="submission-image"
          className="portal-file-input"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          aria-required="true"
          aria-describedby="submission-image-hint"
          disabled={isUploadingImage || isRemovingImage || isSubmitting}
          onChange={(change) => void handleImageChange(change)}
        />
        <label className="portal-button portal-button--secondary portal-file-button" htmlFor="submission-image">
          {labels.uploadImage}
        </label>
        <small id="submission-image-hint">{labels.uploadImageHint}</small>
        {isUploadingImage ? <p className="portal-image-status" role="status">{labels.imageUploading}</p> : null}
        {coverImagePreview ? (
          <div className="portal-image-preview">
            <img src={coverImagePreview} alt={labels.coverImage} />
            <div className="portal-image-preview__actions">
              <span>{labels.imageUploaded}</span>
              <button
                className="portal-button portal-button--secondary"
                type="button"
                disabled={isUploadingImage || isRemovingImage || isSubmitting}
                onClick={() => void removeImage()}
              >
                {labels.removeImage}
              </button>
            </div>
          </div>
        ) : null}
        {initialSubmission?.admin_notes ? (
          <p className="portal-message">
            <strong>{labels.editorialNote}:</strong> {initialSubmission.admin_notes}
          </p>
        ) : null}
        {imageError ? <p className="portal-message portal-message--error" role="alert">{imageError}</p> : null}
      </div>

      <label className="portal-field">
        <span>{labels.title}<span className="portal-required" aria-hidden="true"> *</span></span>
        <input name="title" type="text" minLength={5} maxLength={200} required defaultValue={initialSubmission?.title} />
        <small>{labels.titleHint}</small>
      </label>

      <label className="portal-field">
        <span>{labels.abstract}<span className="portal-required" aria-hidden="true"> *</span></span>
        <textarea name="abstract" minLength={30} maxLength={2000} rows={4} required defaultValue={initialSubmission?.abstract} />
        <small>{labels.abstractHint}</small>
      </label>

      <label className="portal-field">
        <span>{labels.type}<span className="portal-required" aria-hidden="true"> *</span></span>
        <select name="type" defaultValue={initialSubmission?.type ?? ""} required>
          <option value="" disabled>{labels.chooseType}</option>
          {types.map((type) => <option value={type} key={type}>{labels[type]}</option>)}
        </select>
      </label>

      <div className="portal-field">
        <label id="submission-body-label" htmlFor="submission-body">
          {labels.manuscript}<span className="portal-required" aria-hidden="true"> *</span>
        </label>
        <div className="portal-editor">
          <div className="portal-editor__toolbar" role="toolbar" aria-label={labels.editorToolbar}>
            <button type="button" aria-label={labels.bold} title={labels.bold} onMouseDown={(e) => e.preventDefault()} onClick={() => formatText("bold")}>
              <strong>B</strong>
            </button>
            <button type="button" aria-label={labels.italic} title={labels.italic} onMouseDown={(e) => e.preventDefault()} onClick={() => formatText("italic")}>
              <em>I</em>
            </button>
            <button type="button" aria-label={labels.underline} title={labels.underline} onMouseDown={(e) => e.preventDefault()} onClick={() => formatText("underline")}>
              <u>U</u>
            </button>
            <span className="portal-editor__separator" aria-hidden="true" />
            <button type="button" aria-label={labels.heading2} title={labels.heading2} onMouseDown={(e) => e.preventDefault()} onClick={() => formatText("formatBlock", "<h2>")}>H2</button>
            <button type="button" aria-label={labels.heading3} title={labels.heading3} onMouseDown={(e) => e.preventDefault()} onClick={() => formatText("formatBlock", "<h3>")}>H3</button>
            <button type="button" aria-label={labels.quote} title={labels.quote} onMouseDown={(e) => e.preventDefault()} onClick={() => formatText("formatBlock", "<blockquote>")}>“ ”</button>
            <span className="portal-editor__separator" aria-hidden="true" />
            <button type="button" aria-label={labels.bulletList} title={labels.bulletList} onMouseDown={(e) => e.preventDefault()} onClick={() => formatText("insertUnorderedList")}>•</button>
            <button type="button" aria-label={labels.numberedList} title={labels.numberedList} onMouseDown={(e) => e.preventDefault()} onClick={() => formatText("insertOrderedList")}>1.</button>
            <button type="button" aria-label={labels.clearFormatting} title={labels.clearFormatting} onMouseDown={(e) => e.preventDefault()} onClick={() => formatText("removeFormat")}>Tx</button>
          </div>
          <div
            ref={editorRef}
            id="submission-body"
            className="portal-editor__surface"
            contentEditable={!isSubmitting}
            suppressContentEditableWarning
            role="textbox"
            aria-labelledby="submission-body-label"
            aria-multiline="true"
            aria-required="true"
            aria-invalid={Boolean(error)}
            aria-describedby="submission-body-hint"
            data-placeholder={labels.manuscriptPlaceholder}
            onInput={updateBody}
          />
        </div>
        <small id="submission-body-hint">
          {labels.manuscriptHint} <span>{labels.manuscriptLength.replace("{count}", bodyLength.toLocaleString(locale === "id" ? "id-ID" : "en-GB"))}</span>
        </small>
      </div>

      {error ? <p className="portal-message portal-message--error" role="alert">{error}</p> : null}
      {success ? <p className="portal-message" role="status">{success}</p> : null}
      <button className="portal-button" type="submit" disabled={isSubmitting || isUploadingImage || isRemovingImage}>
        {initialSubmission
          ? isSubmitting ? labels.savingChanges : labels.saveChanges
          : isSubmitting ? labels.submitting : labels.submit}
      </button>
    </form>
  );
}
