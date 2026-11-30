import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { EditorialContentForm } from "@/components/EditorialContentForm";
import { getEditorialLabels } from "@/i18n/editorial-content";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { getEditorialAdminContext } from "@/lib/editorial-admin";
import { sanitizeSubmissionHtml } from "@/lib/submission-html";
import type { SubmissionType } from "@/lib/supabase/database";

type Params = Promise<{ locale: string; kind: string }>;
type SearchParams = Promise<{ submissionId?: string | string[] }>;
const submissionImageBucket = "nomina-submission-images";

function todayInJakarta() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  if (!year || !month || !day) throw new Error("Could not format today's date in Jakarta.");
  return `${year}-${month}-${day}`;
}

function currentTimeInJakarta() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const hour = parts.find((part) => part.type === "hour")?.value;
  const minute = parts.find((part) => part.type === "minute")?.value;
  if (!hour || !minute) throw new Error("Could not format the current time in Jakarta.");
  return `${hour}:${minute}`;
}

export default async function NewEditorialContentPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams?: SearchParams;
}) {
  const { locale: localeParam, kind } = await params;
  if (!isLocale(localeParam) || (kind !== "publications" && kind !== "events")) notFound();
  const locale = localeParam;
  const query = searchParams ? await searchParams : {};
  const sourceSubmissionId = Array.isArray(query.submissionId) ? query.submissionId[0] : query.submissionId;
  const labels = getEditorialLabels(locale);
  const dict = getDictionary(locale);
  const returnTo = sourceSubmissionId
    ? `/${locale}/admin/content/${kind}/new?submissionId=${encodeURIComponent(sourceSubmissionId)}`
    : `/${locale}/admin/content/${kind}/new`;
  const context = await getEditorialAdminContext(locale, returnTo);
  const heading = kind === "publications" ? labels.newPublicationTitle : labels.newEventTitle;
  const lead = kind === "publications" ? labels.publicationLead : labels.eventLead;

  if (context.state === "unconfigured") {
    return <AdminFormMessage message={dict.auth.setupMissing} />;
  }
  if (context.state === "error") return <AdminFormMessage message={labels.databaseError} />;

  let sourceSubmission: {
    id: string;
    title: string;
    type: SubmissionType;
    submission_locale: "en" | "id";
    abstract: string;
    body: string;
    authors: string;
  } | undefined;
  let sourceCoverImageUrl = "";
  let sourceImageUnavailable = false;

  if (sourceSubmissionId) {
    if (kind !== "publications" || !/^[0-9a-f-]{36}$/i.test(sourceSubmissionId)) notFound();

    const { data: submission, error: submissionError } = await context.supabase
      .from("submissions")
      .select("id,user_id,title,type,abstract,body,submission_locale,status,cover_image_path")
      .eq("id", sourceSubmissionId)
      .maybeSingle();
    if (submissionError) {
      console.error(`Accepted submission load failed: ${submissionError.message}`);
      return <AdminFormMessage message={labels.databaseError} />;
    }
    if (!submission || submission.status !== "accepted") {
      return <AdminFormMessage message={labels.detailUnavailable} />;
    }

    const { data: existingPublication, error: publicationError } = await context.supabase
      .from("editorial_publications")
      .select("id")
      .eq("source_submission_id", submission.id)
      .maybeSingle();
    if (publicationError) {
      console.error(`Linked publication lookup failed: ${publicationError.message}`);
      return <AdminFormMessage message={labels.databaseError} />;
    }
    if (existingPublication) {
      redirect(`/${locale}/admin/content/publications/${existingPublication.id}`);
    }

    const { data: author, error: authorError } = await context.supabase
      .from("profiles")
      .select("full_name,contact_email,email")
      .eq("id", submission.user_id)
      .maybeSingle();
    if (authorError) {
      console.error(`Accepted submission author load failed: ${authorError.message}`);
      return <AdminFormMessage message={labels.databaseError} />;
    }

    sourceSubmission = {
      id: submission.id,
      title: submission.title,
      type: submission.type,
      submission_locale: submission.submission_locale,
      abstract: submission.abstract,
      body: sanitizeSubmissionHtml(submission.body),
      authors: author?.full_name?.trim() || author?.contact_email || author?.email || labels.contributorFallback,
    };
    if (submission.cover_image_path) {
      const { data: image, error: imageError } = await context.supabase.storage
        .from(submissionImageBucket)
        .createSignedUrl(submission.cover_image_path, 3600);
      if (imageError) {
        console.error(`Accepted submission photo preview failed: ${imageError.message}`);
        sourceImageUnavailable = true;
      } else {
        sourceCoverImageUrl = image.signedUrl;
      }
    }
  }

  return (
    <section className="editorial-admin">
      <div className="container editorial-admin__container">
        <div className="portal-topline">
          <Link className="portal-back" href={`/${locale}/admin/content`}>{labels.back}</Link>
        </div>
        <header className="editorial-admin__header editorial-admin__header--form">
          <div>
            <p className="label">{labels.heading}</p>
            <h1>{heading}</h1>
            <p>{lead}</p>
          </div>
        </header>
        <div className="editorial-admin__form-card">
          <EditorialContentForm
            kind={kind}
            locale={locale}
            labels={labels}
            portalLabels={dict.portal}
            defaultPublicationDate={todayInJakarta()}
            defaultPublicationTime={kind === "publications" ? currentTimeInJakarta() : undefined}
            sourceSubmission={sourceSubmission}
            sourceCoverImageUrl={sourceCoverImageUrl}
            sourceImageUnavailable={sourceImageUnavailable}
          />
        </div>
      </div>
    </section>
  );
}

function AdminFormMessage({ message }: { message: string }) {
  return (
    <section className="editorial-admin">
      <div className="container editorial-admin__container">
        <div className="portal-card">
          <p className="portal-message portal-message--error">{message}</p>
        </div>
      </div>
    </section>
  );
}
