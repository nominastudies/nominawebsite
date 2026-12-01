import Link from "next/link";
import { notFound } from "next/navigation";
import { EditorialContentForm } from "@/components/EditorialContentForm";
import { isLocale } from "@/i18n/config";
import { getEditorialLabels } from "@/i18n/editorial-content";
import { getDictionary } from "@/i18n/dictionaries";
import { getEditorialAdminContext } from "@/lib/editorial-admin";

type Params = Promise<{ locale: string }>;

export default async function NewAdminEventPage({ params }: { params: Params }) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam;
  const labels = getEditorialLabels(locale);
  const dict = getDictionary(locale);
  const context = await getEditorialAdminContext(locale, `/${locale}/admin/events/new`);

  if (context.state === "unconfigured") {
    return <AdminFormMessage message={dict.auth.setupMissing} />;
  }
  if (context.state === "error") return <AdminFormMessage message={labels.databaseError} />;

  return (
    <section className="portal-page portal-page--admin">
      <div className="container portal-container portal-container--wide">
        <div className="portal-topline">
          <Link className="portal-back" href={`/${locale}/admin/submissions`}>{dict.portal.backToSubmissions}</Link>
          <Link className="portal-back" href={`/${locale}/dashboard`}>{dict.nav.dashboard}</Link>
        </div>
        <header className="portal-heading">
          <p className="label">{dict.portal.adminTitle}</p>
          <h1 className="h2">{labels.newEventTitle}</h1>
          <p>{labels.eventLead}</p>
        </header>
        <div className="portal-card">
          <EditorialContentForm
            kind="events"
            locale={locale}
            labels={labels}
            portalLabels={dict.portal}
          />
        </div>
      </div>
    </section>
  );
}

function AdminFormMessage({ message }: { message: string }) {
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
