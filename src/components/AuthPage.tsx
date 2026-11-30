import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { heroSlides } from "@/content/photos";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AuthForm } from "./AuthForm";
import { Mark } from "./Mark";
import { Photo } from "./Photo";

export function AuthPage({
  locale,
  mode,
  nextPath,
  auth,
  portal,
  tagline,
  introduction,
  homeLabel,
}: {
  locale: Locale;
  mode: "login" | "register";
  nextPath: string;
  auth: Dictionary["auth"];
  portal: Dictionary["portal"];
  tagline: string;
  introduction: string;
  homeLabel: string;
}) {
  const isRegister = mode === "register";
  const heroPhoto = heroSlides[0];

  return (
    <section className="auth-screen">
      {isRegister ? (
        <>
          <Photo
            className="auth-screen__image"
            src={heroPhoto.src}
            alt=""
            priority
          />
          <div className="auth-screen__overlay" aria-hidden="true" />
        </>
      ) : null}
      <div className="auth-screen__inner">
        <div className="auth-screen__layout">
          <div className="auth-screen__intro">
            <p className="auth-screen__tagline" lang={isRegister ? "en" : locale}>{tagline}</p>
            <p className="auth-screen__copy">{introduction}</p>
          </div>
          <section className="auth-panel" aria-labelledby="auth-heading">
            <Link href={`/${locale}`} className="auth-panel__brand" aria-label={`Nomina, ${homeLabel}`}>
              <Mark className="auth-panel__mark" />
              <span>Nomina</span>
            </Link>
            <h1 className="auth-panel__title" id="auth-heading">
              {isRegister ? auth.registerTitle : auth.loginTitle}
            </h1>
            <p className="auth-panel__lead">
              {isRegister ? auth.registerLead : auth.loginLead}
            </p>
            {isSupabaseConfigured() ? (
              <AuthForm locale={locale} mode={mode} nextPath={nextPath} labels={auth} />
            ) : (
              <p className="portal-message portal-message--error">{auth.setupMissing}</p>
            )}
            <Link className="auth-panel__back" href={`/${locale}`}>
              {portal.backToSite}
            </Link>
          </section>
        </div>
      </div>
    </section>
  );
}
