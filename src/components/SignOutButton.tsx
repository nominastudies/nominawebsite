"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton({
  locale,
  label,
  errorLabel,
}: {
  locale: Locale;
  label: string;
  errorLabel: string;
}) {
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  async function signOut() {
    setFailed(false);
    try {
      const { error } = await createClient().auth.signOut();
      if (error) {
        setFailed(true);
        return;
      }
      router.replace(`/${locale}`);
      router.refresh();
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="portal-signout">
      {failed ? <span className="portal-message portal-message--error" role="alert">{errorLabel}</span> : null}
      <button className="portal-button portal-button--secondary" type="button" onClick={signOut}>
        {label}
      </button>
    </div>
  );
}
