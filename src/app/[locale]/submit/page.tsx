import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { SubmissionForm } from "@/components/SubmissionForm";
import { BackButton } from "@/components/BackButton";
import { sanitizeSubmissionHtml } from "@/lib/submission-html";

type Params = Promise<{ locale: string }>;
type SearchParams = Promise<{ edit?: string | string[] }>;

export default async function SubmitPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam;
  const dict = getDictionary(locale);
  const { edit: rawEditId } = await searchParams;
  const editId = typeof rawEditId === "string" ? rawEditId : undefined;
  if (rawEditId !== undefined && (!editId || !/^[0-9a-f-]{36}$/i.test(editId))) notFound();

  if (!isSupabaseConfigured()) {
    return (
      <section className="portal-page portal-page--submit">
        <div className="container portal-container portal-container--wide">
          <div className="portal-card">
            <p className="portal-message portal-message--error">{dict.auth.setupMissing}</p>
          </div>
        </div>
      </section>
    );
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/auth/login?next=${encodeURIComponent(`/${locale}/submit`)}`);
  const { data: writerProfile, error: writerProfileError } = await supabase
    .from("profiles")
    .select("full_name,contact_email,address,birth_place,birth_date,gender")
    .eq("id", user.id)
    .maybeSingle();
  if (writerProfileError) {
    console.error("Could not check the current user's writer profile before submission.", writerProfileError);
  }
  const today = new Date().toISOString().slice(0, 10);
  const hasCompleteWriterProfile = Boolean(
    writerProfile
    && writerProfile.full_name?.trim()
    && writerProfile.contact_email?.trim()
    && writerProfile.address?.trim()
    && writerProfile.birth_place?.trim()
    && writerProfile.birth_date
    && writerProfile.birth_date <= today
    && writerProfile.gender,
  );
  const { data: submissions, error: submissionsError } = await supabase
    .from("submissions")
    .select("id,title,type,status,admin_notes,cover_image_path,created_at,updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });
  const loadError = submissionsError;
  let editSubmission = null;
  let editLoadError = false;
  if (editId && !loadError) {
    const { data, error } = await supabase
      .from("submissions")
      .select("id,title,type,abstract,body,status,admin_notes,submission_locale,cover_image_path")
      .eq("id", editId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) {
      console.error(`Could not load submission ${editId} for editing.`, error);
      editLoadError = true;
    } else if (!data || (data.status !== "pending" && data.status !== "rejected")) {
      notFound();
    } else {
      editSubmission = data;
    }
  }
  const submissionsWithImages = await Promise.all((submissions ?? []).map(async (submission) => {
    if (!submission.cover_image_path) {
      return { submission, imageUrl: "", imageError: false };
    }
    const { data, error: imageError } = await supabase.storage
      .from("nomina-submission-images")
      .createSignedUrl(submission.cover_image_path, 3600);
    if (imageError) {
      console.error(`Could not create a preview URL for submission ${submission.id}.`, imageError);
      return { submission, imageUrl: "", imageError: true };
    }
    return { submission, imageUrl: data.signedUrl, imageError: false };
  }));
  const editImage = editId
    ? submissionsWithImages.find(({ submission }) => submission.id === editId)
    : undefined;
  const initialSubmission = editSubmission
    ? {
        ...editSubmission,
        body: sanitizeSubmissionHtml(editSubmission.body),
        imageUrl: editImage?.imageUrl ?? "",
        imageError: editImage?.imageError ?? false,
      }
    : undefined;
  const dateLocale = locale === "id" ? "id-ID" : "en-GB";

  return (
    <section className="portal-page portal-page--submit">
      <div className="container portal-container portal-container--wide">
        <div className="portal-topline">
          <BackButton label={dict.portal.back} />
        </div>
        <div className="portal-heading">
          <p className="label">{dict.nav.publications}</p>
          <h1 className="h2">{initialSubmission ? dict.portal.editTitle : dict.portal.submitTitle}</h1>
          <p>{initialSubmission ? dict.portal.editLead : dict.portal.submitLead}</p>
        </div>
        <div className="portal-submit-layout">
          <div className="portal-card portal-submit-layout__form">
            {writerProfileError ? (
              <p className="portal-message portal-message--error">{dict.workspace.profileLoadError}</p>
            ) : !hasCompleteWriterProfile ? (
              <>
                <p className="portal-message portal-message--error" role="alert">{dict.portal.profileRequired}</p>
                <Link className="workspace__action" href={`/${locale}/dashboard#writer-profile-heading`}>
                  {dict.portal.completeProfile}
                </Link>
              </>
            ) : loadError ? (
              <p className="portal-message portal-message--error">{dict.portal.loadError}</p>
            ) : editLoadError ? (
              <p className="portal-message portal-message--error">{dict.portal.editLoadError}</p>
            ) : (
              <SubmissionForm labels={dict.portal} locale={locale} initialSubmission={initialSubmission ?? undefined} />
            )}
          </div>
          <section className="portal-history" aria-labelledby="submission-history-heading">
            <div className="portal-history__heading">
              <h2 id="submission-history-heading">{dict.portal.mySubmissions}</h2>
              <p>{dict.portal.historyLead}</p>
            </div>
            {loadError ? (
              <p className="portal-message portal-message--error">{dict.portal.loadError}</p>
            ) : !submissions?.length ? (
              <div className="portal-card"><p className="portal-empty">{dict.portal.noSubmissions}</p></div>
            ) : (
              <ul className="portal-history__list">
                {submissionsWithImages.map(({ submission, imageUrl, imageError }) => {
                  const canEdit = submission.status === "pending" || submission.status === "rejected";
                  return (
                    <li className="portal-card portal-history__item" key={submission.id}>
                      <div className="portal-history__visual">
                        {imageUrl ? (
                          <img className="portal-submission__image portal-history__image" src={imageUrl} alt="" loading="lazy" />
                        ) : (
                          <p className="portal-history__image-placeholder">{dict.portal.noCoverImage}</p>
                        )}
                      </div>
                      <div className="portal-history__content">
                        <div className="portal-history__meta">
                          <span className="portal-kicker">{dict.portal[submission.type]}</span>
                          <span className={`portal-status portal-status--${submission.status}`}>
                            {dict.portal[submission.status]}
                          </span>
                        </div>
                        <h3>{submission.title}</h3>
                        <div className="portal-history__details">
                          <time dateTime={submission.updated_at}>
                            {dict.portal.updatedAt}: {new Intl.DateTimeFormat(dateLocale, { dateStyle: "medium" }).format(new Date(submission.updated_at))}
                          </time>
                          {canEdit ? (
                            <Link className="workspace__item-action" href={`/${locale}/submit?edit=${submission.id}`}>
                              {dict.portal.editSubmission}
                            </Link>
                          ) : null}
                        </div>
                        {imageError ? <p className="portal-message portal-message--error">{dict.portal.imagePreviewError}</p> : null}
                        {submission.admin_notes ? (
                          <p className="workspace__note">
                            <strong>{dict.portal.authorFeedback}:</strong> {submission.admin_notes}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </section>
  );
}
