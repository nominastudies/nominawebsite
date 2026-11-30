import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { AuthPage } from "@/components/AuthPage";

type Params = Promise<{ locale: string }>;
type SearchParams = Promise<{ next?: string }>;

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const [{ locale: localeParam }, query] = await Promise.all([params, searchParams]);
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam;
  const dict = getDictionary(locale);
  const nextPath = query.next?.startsWith(`/${locale}/`) && !query.next.startsWith("//")
    ? query.next
    : `/${locale}/dashboard`;

  return (
    <AuthPage
      locale={locale}
      mode="login"
      nextPath={nextPath}
      auth={dict.auth}
      portal={dict.portal}
      tagline={dict.auth.loginPromoTitle}
      introduction={dict.auth.loginPromoCopy}
      homeLabel={dict.nav.home}
    />
  );
}
