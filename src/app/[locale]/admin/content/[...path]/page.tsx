import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";

type Params = Promise<{ locale: string; path: string[] }>;

export default async function EditorialContentSubrouteRedirectPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  redirect(`/${locale}/admin/submissions`);
}
