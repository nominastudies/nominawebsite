import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminSubmissionControls } from "@/components/AdminSubmissionControls";
import {
  EditorialPublicationTitleProvider,
  SyncedEditorialPublicationTitle,
} from "@/components/EditorialPublicationTitleSync";
import { EditorialContentForm } from "@/components/EditorialContentForm";
import { isLocale } from "@/i18n/config";
import { getEditorialLabels } from "@/i18n/editorial-content";
import { getDictionary } from "@/i18n/dictionaries";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { sanitizeSubmissionHtml } from "@/lib/submission-html";
import type { Database } from "@/lib/supabase/database";

type Params = Promise<{ locale: string; id: string }>;
type PublicationRow = Database["public"]["Tables"]["editorial_publications"]["Row"];
type RevisionRow = Database["public"]["Tables"]["editorial_revisions"]["Row"];

const submissionImageBucket = "nomina-submission-images";
const profileImageBucket = "nomina-user-profiles";

function jakartaDateTime() {
  const now = new Date();
  const dateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const timeParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const year = dateParts.find((part) => part.type === "year")?.value;
  const month = dateParts.find((part) => part.type === "month")?.value;
  const day = dateParts.find((part) => part.type === "day")?.value;
  const hour = timeParts.find((part) => part.type === "hour")?.value;
  const minute = timeParts.find((part) => part.type === "minute")?.value;
  if (!year || !month || !day || !hour || !minute) {
    throw new Error("Could not format the current editorial date in Jakarta.");
  }
  return { date: `${year}-${month}-${day}`, time: `${hour}:${minute}` };
}

export default async function AdminSubmissionReviewPage({ params }: { params: Params }) {
  const { locale: localeParam, id } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam;
  const dict = getDictionary(locale);
  const editorialLabels = getEditorialLabels(locale);

  if (!isSupabaseConfigured()) {
    return <ReviewMessage message={dict.auth.setupMissing} />;
  }

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    redirect(`/${locale}/auth/login?next=${encodeURIComponent(`/${locale}/admin/submissions/${id}`)}`);
  }

  const { data: reviewer, error: reviewerError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (reviewerError) {
    console.error("Could not verify the current user's editorial role.", reviewerError);
    return <ReviewMessage message={dict.portal.loadError} />;
  }
  if (reviewer.role !== "admin") redirect(`/${locale}/submit`);

  const { data: submission, error: submissionError } = await supabase
    .from("submissions")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (submissionError) {
    console.error("Could not load the submission for editorial review.", submissionError);
    return <ReviewMessage message={dict.portal.loadError} />;
  }
  if (!submission) notFound();

  const { data: publication, error: publicationError } = await supabase
    .from("editorial_publications")
    .select("*")
    .eq("source_submission_id", submission.id)
    .maybeSingle();
  if (publicationError) {
    console.error("Could not load the publication linked to this submission.", publicationError);
    return <ReviewMessage message={dict.portal.loadError} />;
  }

  const revisionQueries = await Promise.all([
    supabase
      .from("editorial_revisions")
      .select("*")
      .eq("entity_type", "submission")
      .eq("entity_id", submission.id)
      .order("revision_number", { ascending: false })
      .limit(20),
    publication
      ? supabase
        .from("editorial_revisions")
        .select("*")
        .eq("entity_type", "publication")
        .eq("entity_id", publication.id)
        .order("revision_number", { ascending: false })
        .limit(20)
      : Promise.resolve({ data: [] as RevisionRow[], error: null }),
  ]);
  const revisionHistoryError = revisionQueries.some(({ error }) => Boolean(error));
  if (revisionHistoryError) {
    console.error("Could not load editorial revision history.", revisionQueries.map(({ error }) => error).filter(Boolean));
  }
  const revisions = revisionQueries
    .flatMap(({ data }) => data ?? [])
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, 20);

  const { data: author, error: authorError } = await supabase
    .from("profiles")
    .select("email,full_name,professional_title,affiliation,contact_email,phone,bio,avatar_path")
    .eq("id", submission.user_id)
    .maybeSingle();
  if (authorError) {
    console.error("Could not load the submission author's profile.", authorError);
    return <ReviewMessage message={dict.portal.loadError} />;
  }

  let coverImageUrl = "";
  let coverImageError = false;
  if (submission.cover_image_path) {
    const { data, error } = await supabase.storage
      .from(submissionImageBucket)
      .createSignedUrl(submission.cover_image_path, 3600);
    if (error) {
      console.error(`Could not create a preview URL for submission ${submission.id}.`, error);
      coverImageError = true;
    } else {
      coverImageUrl = data.signedUrl;
    }
  }

  let avatarUrl = "";
  let avatarError = false;
  if (author?.avatar_path) {
    const { data, error } = await supabase.storage
      .from(profileImageBucket)
      .createSignedUrl(author.avatar_path, 3600);
    if (error) {
      console.error(`Could not create a profile photo preview for user ${submission.user_id}.`, error);
      avatarError = true;
    } else {
      avatarUrl = data.signedUrl;
    }
  }

  const dateLocale = locale === "id" ? "id-ID" : "en-GB";
  const formatDateTime = (value: string) => new Intl.DateTimeFormat(dateLocale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
  const submittedDateTime = formatDateTime(submission.created_at);
  const updatedDateTime = formatDateTime(submission.updated_at);
  const authorEmail = author?.contact_email || author?.email;
  const authorName = author?.full_name?.trim() || authorEmail || "—";
  const authorInitial = authorName.trim().charAt(0).toUpperCase() || "N";
  const publicationForEditor: PublicationRow | undefined = publication
    ? {
      ...publication,
      content_body: publication.content_body === null
        ? null
        : sanitizeSubmissionHtml(publication.content_body),
    }
    : undefined;
  const publicationDateTime = jakartaDateTime();
  const sourceSubmission = {
    id: submission.id,
    title: submission.title,
    type: submission.type,
    submission_locale: submission.submission_locale,
    abstract: submission.abstract,
    body: sanitizeSubmissionHtml(submission.body),
    authors: author?.full_name?.trim() || authorEmail || editorialLabels.contributorFallback,
  };
  const hasRevisionHistory = revisionHistoryError || revisions.length > 0;

  return (
    <section className="portal-page portal-page--admin">
      <EditorialPublicationTitleProvider
        initialTitle={publicationForEditor?.content_title ?? sourceSubmission.title}
      >
      <div className="container portal-container portal-container--wide admin-review__container">
        <div className="portal-topline">
          <Link className="portal-back" href={`/${locale}/admin/submissions`}>{dict.portal.backToSubmissions}</Link>
        </div>

        <header className="admin-review__header">
          <div className="admin-review__title">
            <p className="label">{dict.portal.reviewSubmission}</p>
            <div className="admin-review__meta">
              <span>{dict.portal[submission.type]}</span>
              <span className={`admin-review__status admin-review__status--${submission.status}`}>
                {dict.portal[submission.status]}
              </span>
            </div>
            <SyncedEditorialPublicationTitle />
          </div>
          <div className="admin-review__dates">
            <div>
              <span>{dict.portal.submittedAt}</span>
              <time dateTime={submission.created_at}>{submittedDateTime}</time>
            </div>
            {updatedDateTime !== submittedDateTime ? (
              <div>
                <span>{dict.portal.updatedAt}</span>
                <time dateTime={submission.updated_at}>{updatedDateTime}</time>
              </div>
            ) : null}
          </div>
        </header>

        <div className="admin-review__layout">
          <main className="admin-review__main">
            <section className="admin-review__panel admin-review__editor" aria-labelledby="admin-review-editor">
              <h2 id="admin-review-editor">{editorialLabels.publicationSection}</h2>
              {coverImageError ? (
                <p className="portal-message portal-message--error" role="status">{dict.portal.imagePreviewError}</p>
              ) : null}
              <EditorialContentForm
                kind="publications"
                locale={locale}
                labels={editorialLabels}
                portalLabels={dict.portal}
                defaultPublicationDate={publicationDateTime.date}
                defaultPublicationTime={publicationDateTime.time}
                publication={publicationForEditor}
                sourceSubmission={sourceSubmission}
                sourceCoverImageUrl={coverImageUrl}
                canPublish={submission.status === "accepted"}
              />
            </section>

          </main>

          <aside className="admin-review__sidebar">
            <section className="admin-review__panel" aria-labelledby="admin-review-author">
              <h2 id="admin-review-author">{dict.portal.submittedBy}</h2>
              <div className="admin-review__author">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" />
                ) : (
                  <span className="admin-review__avatar" aria-hidden="true">{authorInitial}</span>
                )}
                <div>
                  <strong>{authorName}</strong>
                  {author?.professional_title ? <span>{author.professional_title}</span> : null}
                  {author?.affiliation ? <span>{author.affiliation}</span> : null}
                </div>
              </div>
              {avatarError ? (
                <p className="portal-message portal-message--error" role="status">{dict.workspace.photoPreviewError}</p>
              ) : null}
              <dl className="admin-review__details">
                <div>
                  <dt>{dict.workspace.email}</dt>
                  <dd>{authorEmail ? <a href={`mailto:${authorEmail}`}>{authorEmail}</a> : "—"}</dd>
                </div>
                <div>
                  <dt>{dict.workspace.phone}</dt>
                  <dd>{author?.phone ? <a href={`tel:${author.phone}`}>{author.phone}</a> : "—"}</dd>
                </div>
                {author?.bio ? (
                  <div>
                    <dt>{dict.workspace.bio}</dt>
                    <dd>{author.bio}</dd>
                  </div>
                ) : null}
              </dl>
            </section>

            <section className="admin-review__panel admin-review__controls" aria-labelledby="admin-review-controls">
              <h2 id="admin-review-controls">{dict.portal.reviewDecision}</h2>
              <AdminSubmissionControls
                id={submission.id}
                status={submission.status}
                notes={submission.admin_notes}
                labels={dict.portal}
                locale={locale}
              />
            </section>
            {hasRevisionHistory ? (
              <section className="admin-review__panel admin-review__revisions-panel" aria-labelledby="admin-review-revisions">
                <h2 id="admin-review-revisions">{dict.portal.revisionHistory}</h2>
                {revisionHistoryError ? (
                  <p className="portal-message portal-message--error" role="alert">{dict.portal.revisionLoadError}</p>
                ) : (
                  <ol className="admin-review__revisions" tabIndex={0} aria-label={dict.portal.revisionHistory}>
                    {revisions.map((revision) => {
                      const entityLabel = revision.entity_type === "submission"
                        ? dict.portal.revisionSubmission
                        : dict.portal.revisionPublication;
                      const actionLabel = revision.action === "created"
                        ? dict.portal.revisionCreated
                        : revision.action === "deleted"
                          ? dict.portal.revisionDeleted
                          : dict.portal.revisionUpdated;
                      return (
                        <li key={revision.id} className="admin-review__revision">
                          <div className="admin-review__revision-meta">
                            <strong>{entityLabel} · {actionLabel} · #{revision.revision_number}</strong>
                            <time dateTime={revision.created_at}>{formatDateTime(revision.created_at)}</time>
                          </div>
                          {revision.changed_fields.length ? (
                            <p>{revision.changed_fields.map((field) => field.replaceAll("_", " ")).join(", ")}</p>
                          ) : null}
                        </li>
                      );
                    })}
                  </ol>
                )}
              </section>
            ) : null}
            {submission.admin_notes ? (
              <section className="admin-review__panel admin-review__feedback" aria-labelledby="admin-review-feedback">
                <h2 id="admin-review-feedback">{dict.portal.authorFeedback}</h2>
                <p>{submission.admin_notes}</p>
              </section>
            ) : null}
          </aside>
        </div>
      </div>
      </EditorialPublicationTitleProvider>
    </section>
  );
}

function ReviewMessage({ message }: { message: string }) {
  return (
    <section className="portal-page portal-page--admin">
      <div className="container portal-container">
        <div className="portal-card">
          <p className="portal-message portal-message--error" role="alert">{message}</p>
        </div>
      </div>
    </section>
  );
}
