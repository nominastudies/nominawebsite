import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminSubmissionControls } from "@/components/AdminSubmissionControls";
import { SignOutButton } from "@/components/SignOutButton";
import { isLocale } from "@/i18n/config";
import { getEditorialLabels } from "@/i18n/editorial-content";
import { getDictionary } from "@/i18n/dictionaries";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { sanitizeSubmissionHtml } from "@/lib/submission-html";

type Params = Promise<{ locale: string }>;
const submissionImageBucket = "nomina-submission-images";
const profileImageBucket = "nomina-user-profiles";

export default async function AdminPage({ params }: { params: Params }) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam;
  const dict = getDictionary(locale);
  const editorialLabels = getEditorialLabels(locale);

  if (!isSupabaseConfigured()) {
    return (
      <section className="portal-page portal-page--admin">
        <div className="container portal-container">
          <div className="portal-card">
            <p className="portal-message portal-message--error">{dict.auth.setupMissing}</p>
          </div>
        </div>
      </section>
    );
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/auth/login?next=${encodeURIComponent(`/${locale}/admin`)}`);

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profileError) {
    return (
      <section className="portal-page">
        <div className="container portal-container">
          <div className="portal-card">
            <p className="portal-message portal-message--error">{dict.portal.loadError}</p>
          </div>
        </div>
      </section>
    );
  }
  if (profile?.role !== "admin") redirect(`/${locale}/submit`);

  const [{ data: submissions, error: submissionsError }, { data: profiles, error: profilesError }] = await Promise.all([
    supabase.from("submissions").select("*").order("updated_at", { ascending: false }),
    supabase.from("profiles").select("id,email,full_name,professional_title,affiliation,contact_email,bio,phone,avatar_path"),
  ]);
  const loadError = submissionsError || profilesError;
  const statusCounts = (["pending", "in_review", "accepted", "rejected"] as const).map((status) => ({
    status,
    count: (submissions ?? []).filter((submission) => submission.status === status).length,
  }));
  const profilesWithAvatars = await Promise.all((profiles ?? []).map(async (author) => {
    if (!author.avatar_path) return { author, avatarUrl: "", avatarError: false };
    const { data, error: avatarError } = await supabase.storage
      .from(profileImageBucket)
      .createSignedUrl(author.avatar_path, 3600);
    if (avatarError) {
      console.error(`Could not create a profile photo preview for user ${author.id}.`, avatarError);
      return { author, avatarUrl: "", avatarError: true };
    }
    return { author, avatarUrl: data.signedUrl, avatarError: false };
  }));
  const profileById = new Map(profilesWithAvatars.map((item) => [item.author.id, item]));
  const submissionsWithImages = await Promise.all((submissions ?? []).map(async (submission) => {
    const profileItem = profileById.get(submission.user_id);
    if (!submission.cover_image_path) {
      return { submission, profileItem, imageUrl: "", imageError: false };
    }
    const { data, error: imageError } = await supabase.storage
      .from(submissionImageBucket)
      .createSignedUrl(submission.cover_image_path, 3600);
    if (imageError) {
      console.error(`Could not create a preview URL for submission ${submission.id}.`, imageError);
      return { submission, profileItem, imageUrl: "", imageError: true };
    }
    return { submission, profileItem, imageUrl: data.signedUrl, imageError: false };
  }));
  const dateLocale = locale === "id" ? "id-ID" : "en-GB";

  return (
    <section className="portal-page">
      <div className="container portal-container portal-container--wide">
        <div className="portal-topline">
          <Link className="portal-back" href={`/${locale}`}>{dict.portal.backToSite}</Link>
          <SignOutButton locale={locale} label={dict.portal.signOut} errorLabel={dict.portal.signOutError} />
        </div>
        <div className="portal-heading">
          <p className="label">{dict.nav.publications}</p>
          <h1 className="h2">{dict.portal.adminTitle}</h1>
          <p>{dict.portal.adminLead}</p>
        </div>
        <div className="editorial-admin__actions editorial-admin__actions--submissions">
          <Link className="portal-button" href={`/${locale}/admin/content`}>{editorialLabels.heading}</Link>
          <Link className="portal-button portal-button--secondary" href={`/${locale}/admin/content/publications/new`}>{editorialLabels.newPublication}</Link>
          <Link className="portal-button portal-button--secondary" href={`/${locale}/admin/content/events/new`}>{editorialLabels.newEvent}</Link>
        </div>
        {!loadError ? (
          <div className="portal-submission-stats" aria-label={dict.portal.adminTitle}>
            {statusCounts.map(({ status, count }) => (
              <div className={`portal-submission-stats__item portal-submission-stats__item--${status}`} key={status}>
                <span>{dict.portal[status]}</span>
                <strong>{count}</strong>
              </div>
            ))}
          </div>
        ) : null}
        {loadError ? (
          <div className="portal-card">
            <p className="portal-message portal-message--error">{dict.portal.loadError}</p>
          </div>
        ) : !submissions?.length ? (
          <div className="portal-card">
            <p className="portal-empty">{dict.portal.noSubmissions}</p>
          </div>
        ) : (
          <div className="portal-submissions">
            {submissionsWithImages.map(({ submission, profileItem, imageUrl, imageError }) => {
              const author = profileItem?.author;
              return (
                <article className="portal-card portal-submission" key={submission.id}>
                  <div className="portal-submission__header">
                    <div>
                      <p className="portal-kicker">
                        {dict.portal[submission.type]} · {dict.portal[submission.status]}
                      </p>
                      <h2>{submission.title}</h2>
                    </div>
                    <time dateTime={submission.created_at}>
                      {new Intl.DateTimeFormat(dateLocale, { dateStyle: "medium" }).format(new Date(submission.created_at))}
                    </time>
                  </div>
                  <div className="portal-submission__author">
                    {profileItem?.avatarUrl ? (
                      <img src={profileItem.avatarUrl} alt="" loading="lazy" />
                    ) : null}
                    <div>
                      <p className="portal-byline">
                        {dict.portal.submittedBy}: {author?.full_name || author?.contact_email || author?.email || "—"}
                      </p>
                      {author?.professional_title ? (
                        <p><strong>{dict.workspace.professionalTitle}:</strong> {author.professional_title}</p>
                      ) : null}
                      {(author?.contact_email || author?.email) ? (
                        <p>
                          <strong>{dict.workspace.email}:</strong>{" "}
                          <a href={`mailto:${author.contact_email || author.email}`}>
                            {author.contact_email || author.email}
                          </a>
                        </p>
                      ) : null}
                      {author?.affiliation ? (
                        <p><strong>{dict.workspace.affiliation}:</strong> {author.affiliation}</p>
                      ) : null}
                      {author?.phone ? (
                        <p><strong>{dict.workspace.phone}:</strong> <a href={`tel:${author.phone}`}>{author.phone}</a></p>
                      ) : null}
                      {author?.bio ? <p>{author.bio}</p> : null}
                      {profileItem?.avatarError ? (
                        <p className="portal-message portal-message--error">{dict.workspace.photoPreviewError}</p>
                      ) : null}
                    </div>
                  </div>
                  <div className="portal-manuscript">
                    <h3>{dict.portal.abstract}</h3>
                    <p>{submission.abstract}</p>
                    {imageUrl ? <img className="portal-submission__image" src={imageUrl} alt={submission.title} loading="lazy" /> : null}
                    {imageError ? <p className="portal-message portal-message--error">{dict.portal.imagePreviewError}</p> : null}
                    <h3>{dict.portal.manuscript}</h3>
                    <div
                      className="portal-rich-text"
                      dangerouslySetInnerHTML={{ __html: sanitizeSubmissionHtml(submission.body) }}
                    />
                  </div>
                  <AdminSubmissionControls
                    id={submission.id}
                    status={submission.status}
                    notes={submission.admin_notes}
                    labels={dict.portal}
                    locale={locale}
                  />
                  {submission.status === "accepted" ? (
                    <div className="portal-actions">
                      <Link
                        className="portal-button"
                        href={`/${locale}/admin/content/publications/new?submissionId=${submission.id}`}
                      >
                        {editorialLabels.preparePublication}
                      </Link>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
