import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";

type Params = Promise<{ locale: string; path: string[] }>;

export default async function EditorialContentSubrouteRedirectPage({ params }: { params: Params }) {
  const { locale, path } = await params;
  if (!isLocale(locale)) notFound();
  if (path.length === 2 && path[0] === "events" && path[1] === "new") {
    redirect(`/${locale}/admin/events/new`);
  }
  redirect(`/${locale}/admin/submissions`);
}
