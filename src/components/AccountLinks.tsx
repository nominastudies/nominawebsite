"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";

export function AccountLinks({
  locale,
  labels,
  variant,
}: {
  locale: Locale;
  labels: Dictionary["nav"];
  variant: "desktop" | "mobile";
}) {
  const [signedIn, setSignedIn] = useState(false);
  const [signOutError, setSignOutError] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    let active = true;
    void supabase.auth.getUser().then(({ data, error }) => {
      if (active) setSignedIn(!error && Boolean(data.user));
    }).catch(() => {
      if (active) setSignedIn(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session?.user));
      setSignOutError(false);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signOut() {
    setSignOutError(false);
    try {
      const { error } = await createClient().auth.signOut();
      if (error) {
        setSignOutError(true);
        return;
      }
      setSignedIn(false);
    } catch {
      setSignOutError(true);
    }
  }

  if (variant === "desktop") {
    return (
      <li className="nav__account">
        {signedIn ? (
          <>
            <Link href={`/${locale}/dashboard`} className="nav__link nav__account-link">{labels.dashboard}</Link>
            <button type="button" className="nav__account-cta" onClick={signOut}>{labels.signOut}</button>
          </>
        ) : (
          <Link href={`/${locale}/auth/login`} className="nav__account-cta">{labels.signIn}</Link>
        )}
      </li>
    );
  }

  return (
    <div className="drawer__account">
      {signOutError ? <p className="drawer__account-error" role="alert">{labels.signOutError}</p> : null}
      {signedIn ? (
        <>
          <Link href={`/${locale}/dashboard`} className="drawer__account-link">{labels.dashboard}</Link>
          <button type="button" className="drawer__account-cta" onClick={signOut}>{labels.signOut}</button>
        </>
      ) : (
        <>
          <Link href={`/${locale}/auth/login`} className="drawer__account-cta">{labels.signIn}</Link>
          <Link href={`/${locale}/auth/register`} className="drawer__account-register">{labels.register}</Link>
        </>
      )}
    </div>
  );
}
