import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { SubmissionStatus, SubmissionType } from "@/lib/supabase/database";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getEditorialLabels } from "@/i18n/editorial-content";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { WriterProfileForm } from "@/components/WriterProfileForm";
import { DashboardRealtimeRefresh } from "@/components/DashboardRealtimeRefresh";
import { publicationTypeInfo } from "@/content/publications";

type Params = Promise<{ locale: string }>;

const statuses: SubmissionStatus[] = ["pending", "in_review", "accepted", "rejected"];

function jakartaDate(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}

export default async function DashboardPage({ params }: { params: Params }) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam;
  const dict = getDictionary(locale);

  if (!isSupabaseConfigured()) redirect(`/${locale}/auth/login`);

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) redirect(`/${locale}/auth/login?next=${encodeURIComponent(`/${locale}/dashboard`)}`);

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role,email,full_name,address,birth_place,birth_date,gender,professional_title,affiliation,contact_email,bio,phone,avatar_path")
    .eq("id", user.id)
    .single();
  if (profileError || !profile) {
    console.error("Could not load the current user's writer profile.", profileError);
    return (
      <section className="workspace">
        <div className="container workspace__container">
          <p className="portal-message portal-message--error">
            {dict.workspace.profileLoadError}
          </p>
        </div>
      </section>
    );
  }

  let avatarUrl = "";
  let avatarError = false;
  if (profile.avatar_path) {
    const { data, error } = await supabase.storage
      .from("nomina-user-profiles")
      .createSignedUrl(profile.avatar_path, 3600);
    if (error) {
      console.error("Could not create a signed URL for the writer's profile photo.", error);
      avatarError = true;
    } else {
      avatarUrl = data.signedUrl;
    }
  }

  const isAdmin = profile.role === "admin";
  let submissionsQuery = supabase
    .from("submissions")
    .select("id,title,type,status,admin_notes,cover_image_path,created_at,updated_at,user_id")
    .order("updated_at", { ascending: false });
  if (!isAdmin) submissionsQuery = submissionsQuery.eq("user_id", user.id);
  const { data: submissions, error: submissionsError } = await submissionsQuery;
  if (submissionsError) {
    return (
      <section className="workspace">
        <div className="container workspace__container">
          <p className="portal-message portal-message--error">{dict.portal.loadError}</p>
        </div>
      </section>
    );
  }

  const items = submissions ?? [];
  const publicationBySubmission = new Map<string, {
    slug: string;
    type: SubmissionType;
    title: string;
    coverImageUrl: string | null;
    updatedAt: string;
    isPublic: boolean;
  }>();
  let publicationLinksError = false;
  if (items.length > 0) {
    const { data: previews, error: previewsError } = await supabase
      .from("submission_publication_previews")
      .select("source_submission_id,slug,type,title_en,title_id,content_title,cover_image_url,status,published_on,updated_at");
    if (previewsError) {
      console.error("Could not load editorial previews for dashboard submissions.", previewsError);
      publicationLinksError = true;
    } else {
      const today = jakartaDate(new Date());
      for (const publication of previews ?? []) {
        publicationBySubmission.set(publication.source_submission_id, {
          slug: publication.slug,
          type: publication.type,
          title: publication.content_title?.trim()
            || (locale === "id" ? publication.title_id : publication.title_en),
          coverImageUrl: publication.cover_image_url,
          updatedAt: publication.updated_at,
          isPublic: publication.status === "published" && publication.published_on <= today,
        });
      }
    }
  }
  const recentItems = items
    .map((item) => {
      const publication = publicationBySubmission.get(item.id);
      const updatedAt = publication && Date.parse(publication.updatedAt) > Date.parse(item.updated_at)
        ? publication.updatedAt
        : item.updated_at;
      return { item, publication, updatedAt };
    })
    .sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt))
    .slice(0, 6);
  const recentSubmissions = await Promise.all(recentItems.map(async ({ item, publication, updatedAt }) => {
    if (publication) {
      return { item, publication, updatedAt, imageUrl: publication.coverImageUrl ?? "", imageError: false };
    }
    if (!item.cover_image_path) {
      return { item, publication, updatedAt, imageUrl: "", imageError: false };
    }
    const { data, error } = await supabase.storage
      .from("nomina-submission-images")
      .createSignedUrl(item.cover_image_path, 3600);
    if (error) {
      console.error(`Could not create a submission photo preview for ${item.id}.`, error);
      return { item, publication, updatedAt, imageUrl: "", imageError: true };
    }
    return { item, publication, updatedAt, imageUrl: data.signedUrl, imageError: false };
  }));
  const counts = items.reduce<Record<SubmissionStatus, number>>((summary, item) => {
    summary[item.status] += 1;
    return summary;
  }, { pending: 0, in_review: 0, accepted: 0, rejected: 0 });
  const dateLocale = locale === "id" ? "id-ID" : "en-GB";
  const labels = dict.workspace;
  const editorialLabels = getEditorialLabels(locale);
  const actionHref = isAdmin ? `/${locale}/admin/submissions` : `/${locale}/submit`;

  return (
    <section className="workspace">
      <div className="container workspace__container">
        <DashboardRealtimeRefresh userId={user.id} isAdmin={isAdmin} />
        <header className="workspace__welcome">
          <div>
            <p className="label">{labels.overline}</p>
            <h1>{labels.heading}</h1>
            <p className="workspace__lead">
              {isAdmin ? labels.adminLead : labels.userLead}
            </p>
            <p className="workspace__email">{user.email}</p>
          </div>
          {isAdmin ? (
            <div className="workspace__welcome-actions">
              <Link className="workspace__action workspace__action--secondary" href={actionHref}>
                {labels.manageSubmissions}
              </Link>
              <Link className="workspace__action" href={`/${locale}/admin/events/new`}>
                {editorialLabels.newEvent}
              </Link>
            </div>
          ) : (
            <Link className="workspace__action" href={actionHref}>
              {labels.newSubmission}
            </Link>
          )}
        </header>

        <WriterProfileForm
          profile={{
            full_name: profile.full_name,
            address: profile.address,
            birth_place: profile.birth_place,
            birth_date: profile.birth_date,
            gender: profile.gender,
            professional_title: profile.professional_title,
            affiliation: profile.affiliation,
            contact_email: profile.contact_email,
            bio: profile.bio,
            phone: profile.phone,
            avatar_path: profile.avatar_path,
          }}
          email={user.email ?? profile.email}
          avatarUrl={avatarUrl}
          avatarError={avatarError}
          labels={labels}
        />

        <div className="workspace__stats" aria-label={labels.summary}>
          <article className="workspace__stat workspace__stat--total">
            <span>{labels.total}</span>
            <strong>{items.length}</strong>
          </article>
          {statuses.map((status) => (
            <article className={`workspace__stat workspace__stat--${status}`} key={status}>
              <span>{dict.portal[status]}</span>
              <strong>{counts[status]}</strong>
            </article>
          ))}
        </div>

        <section className="workspace__recent" aria-labelledby="workspace-recent-heading">
          <div className="workspace__section-head">
            <div>
              <h2 id="workspace-recent-heading">{labels.recent}</h2>
              <p>{labels.recentLead}</p>
            </div>
            {isAdmin ? (
              <Link className="workspace__text-link" href={actionHref}>{labels.manageSubmissions}</Link>
            ) : (
              <Link className="workspace__text-link" href={actionHref}>{labels.newSubmission}</Link>
            )}
          </div>
          {publicationLinksError ? (
            <p className="portal-message portal-message--error" role="alert">{labels.publicationLinkError}</p>
          ) : null}

          {items.length === 0 ? (
            <div className="workspace__empty">
              <h3>{dict.portal.noSubmissions}</h3>
              <p>{isAdmin ? labels.adminEmpty : labels.userEmpty}</p>
              <Link className="workspace__action workspace__action--small" href={actionHref}>
                {isAdmin ? labels.manageSubmissions : labels.newSubmission}
              </Link>
            </div>
          ) : (
            <ol className="workspace__list">
              {recentSubmissions.map(({ item, publication, updatedAt, imageUrl, imageError }) => {
                const canEdit = !isAdmin && (item.status === "pending" || item.status === "rejected");
                const reviewHref = isAdmin ? `/${locale}/admin/submissions/${item.id}` : undefined;
                return (
                  <li className="workspace__item" key={item.id}>
                    <div className="workspace__item-image">
                      {imageUrl ? (
                        <img src={imageUrl} alt="" loading="lazy" />
                      ) : (
                        <span>{dict.portal.noCoverImage}</span>
                      )}
                    </div>
                    <div className="workspace__item-content">
                      <div className="workspace__item-meta">
                        <span className="workspace__type">{dict.portal[publication?.type ?? item.type]}</span>
                        <span className={`workspace__status workspace__status--${item.status}`}>
                          {dict.portal[item.status]}
                        </span>
                        <time dateTime={updatedAt}>
                          {new Intl.DateTimeFormat(dateLocale, {
                            dateStyle: "medium",
                            timeStyle: "short",
                          }).format(new Date(updatedAt))}
                        </time>
                      </div>
                      <h3>{publication?.title ?? item.title}</h3>
                      {imageError && !publication ? (
                        <p className="workspace__image-error" role="status">{dict.portal.imagePreviewError}</p>
                      ) : null}
                      {item.admin_notes ? (
                        <p className="workspace__note">
                          <strong>{dict.portal.authorFeedback}:</strong> {item.admin_notes}
                        </p>
                      ) : null}
                    </div>
                    {publication?.isPublic || canEdit || reviewHref ? (
                      <div className="workspace__item-actions">
                        {reviewHref ? (
                          <Link className="workspace__item-action" href={reviewHref}>
                            {labels.reviewSubmission}
                          </Link>
                        ) : null}
                        {publication?.isPublic ? (
                          <Link
                            className="workspace__item-action workspace__item-action--secondary"
                            href={`/${locale}/publications/${publicationTypeInfo(publication.type).slug}/${publication.slug}`}
                          >
                            {labels.openPublication}
                          </Link>
                        ) : null}
                        {canEdit ? (
                          <Link
                            className="workspace__item-action"
                            href={`/${locale}/submit?edit=${item.id}`}
                          >
                            {dict.portal.editSubmission}
                          </Link>
                        ) : null}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </section>
  );
}
