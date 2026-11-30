import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";
import { EditorialContentForm } from "@/components/EditorialContentForm";
import { getEditorialLabels } from "@/i18n/editorial-content";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { getEditorialAdminContext } from "@/lib/editorial-admin";
import { sanitizeSubmissionHtml } from "@/lib/submission-html";

type Params = Promise<{ locale: string; kind: string; id: string }>;

export default async function EditEditorialContentPage({ params }: { params: Params }) {
  const { locale: localeParam, kind, id } = await params;
  if (!isLocale(localeParam) || (kind !== "publications" && kind !== "events") || !/^[0-9a-f-]{36}$/i.test(id)) {
    notFound();
  }
  const locale = localeParam;
  const labels = getEditorialLabels(locale);
  const dict = getDictionary(locale);
  const context = await getEditorialAdminContext(locale, `/${locale}/admin/content/${kind}/${id}`);

  if (context.state === "unconfigured") {
    return <AdminFormMessage message={dict.auth.setupMissing} />;
  }
  if (context.state === "error") return <AdminFormMessage message={labels.databaseError} />;

  if (kind === "publications") {
    const { data, error } = await context.supabase.from("editorial_publications").select("*").eq("id", id).maybeSingle();
    if (error) {
      console.error(`Editorial publication edit load failed: ${error.message}`);
      return <AdminFormMessage message={labels.databaseError} />;
    }
    if (!data) return <AdminFormMessage message={labels.detailUnavailable} />;
    if (data.source_submission_id) {
      redirect(`/${locale}/admin/submissions/${data.source_submission_id}`);
    }
    const publicationBody = data.content_body;
    const publication = publicationBody
      ? { ...data, content_body: sanitizeSubmissionHtml(publicationBody) }
      : data;
    return (
      <EditorialAdminFormPage locale={locale} labels={labels} title={labels.editPublicationTitle} lead={labels.publicationLead}>
        <EditorialContentForm
          kind="publications"
          locale={locale}
          labels={labels}
          portalLabels={dict.portal}
          publication={publication}
        />
      </EditorialAdminFormPage>
    );
  }

  const { data, error } = await context.supabase.from("editorial_events").select("*").eq("id", id).maybeSingle();
  if (error) {
    console.error(`Editorial event edit load failed: ${error.message}`);
    return <AdminFormMessage message={labels.databaseError} />;
  }
  if (!data) return <AdminFormMessage message={labels.detailUnavailable} />;
  return (
    <EditorialAdminFormPage locale={locale} labels={labels} title={labels.editEventTitle} lead={labels.eventLead}>
      <EditorialContentForm kind="events" locale={locale} labels={labels} portalLabels={dict.portal} event={data} />
    </EditorialAdminFormPage>
  );
}

function EditorialAdminFormPage({
  locale,
  labels,
  title,
  lead,
  children,
}: {
  locale: "en" | "id";
  labels: ReturnType<typeof getEditorialLabels>;
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <section className="editorial-admin">
      <div className="container editorial-admin__container">
        <div className="portal-topline">
          <Link className="portal-back" href={`/${locale}/admin/content`}>{labels.back}</Link>
        </div>
        <header className="editorial-admin__header editorial-admin__header--form">
          <div>
            <p className="label">{labels.heading}</p>
            <h1>{title}</h1>
            <p>{lead}</p>
          </div>
        </header>
        <div className="editorial-admin__form-card">{children}</div>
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
