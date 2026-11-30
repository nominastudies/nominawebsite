"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { createClient } from "@/lib/supabase/client";

type Props = {
  locale: Locale;
  mode: "login" | "register";
  nextPath: string;
  labels: Dictionary["auth"];
};

export function AuthForm({ locale, mode, nextPath, labels }: Props) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = mode === "register";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const passwordConfirm = String(formData.get("passwordConfirm") ?? "");

    if (isRegister && password !== passwordConfirm) {
      setError(labels.passwordMismatch);
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createClient();
      if (isRegister) {
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/${locale}/auth/callback?next=${encodeURIComponent(nextPath)}`,
          },
        });
        if (authError) {
          setError(labels.registerError);
        } else if (data.session) {
          router.replace(nextPath);
          router.refresh();
        } else {
          setMessage(labels.registrationSent);
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) {
          setError(labels.loginError);
        } else {
          router.replace(nextPath);
          router.refresh();
        }
      }
    } catch {
      setError(isRegister ? labels.registerError : labels.loginError);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="portal-card auth-card">
      <form className="portal-form" onSubmit={handleSubmit}>
        <label className="portal-field">
          <span>{labels.email}</span>
          <input name="email" type="email" autoComplete="email" required maxLength={254} />
        </label>
        <label className="portal-field">
          <span>{labels.password}</span>
          <input
            name="password"
            type="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            minLength={8}
            required
          />
        </label>
        {isRegister ? (
          <label className="portal-field">
            <span>{labels.confirmPassword}</span>
            <input name="passwordConfirm" type="password" autoComplete="new-password" minLength={8} required />
          </label>
        ) : null}
        {error ? <p className="portal-message portal-message--error" role="alert">{error}</p> : null}
        {message ? <p className="portal-message" role="status">{message}</p> : null}
        <button className="portal-button" type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? isRegister ? labels.signingUp : labels.signingIn
            : isRegister ? labels.signUp : labels.signIn}
        </button>
      </form>
      <p className="auth-card__switch">
        {isRegister ? labels.hasAccount : labels.noAccount}{" "}
        <Link href={`/${locale}/auth/${isRegister ? "login" : "register"}`}>
          {isRegister ? labels.loginLink : labels.createAccount}
        </Link>
      </p>
    </div>
  );
}
