import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { EditorialContentForm } from "@/components/EditorialContentForm";
import { getEditorialLabels } from "@/i18n/editorial-content";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { getEditorialAdminContext } from "@/lib/editorial-admin";

type Params = Promise<{ locale: string; kind: string }>;
type SearchParams = Promise<{ submissionId?: string | string[] }>;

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
  if (sourceSubmissionId) {
    if (kind !== "publications" || !/^[0-9a-f-]{36}$/i.test(sourceSubmissionId)) notFound();
    redirect(`/${locale}/admin/submissions/${sourceSubmissionId}`);
  }
  const labels = getEditorialLabels(locale);
  const dict = getDictionary(locale);
  const context = await getEditorialAdminContext(locale, `/${locale}/admin/content/${kind}/new`);
  const heading = kind === "publications" ? labels.newPublicationTitle : labels.newEventTitle;
  const lead = kind === "publications" ? labels.publicationLead : labels.eventLead;

  if (context.state === "unconfigured") {
    return <AdminFormMessage message={dict.auth.setupMissing} />;
  }
  if (context.state === "error") return <AdminFormMessage message={labels.databaseError} />;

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
