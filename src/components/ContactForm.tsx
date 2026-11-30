"use client";

import { useState, type FormEvent } from "react";
import type { Dictionary } from "@/i18n/dictionaries";

type ContactFormProps = {
  labels: Dictionary["contact"];
  topics: string[];
  email: string;
};

/**
 * Opens the visitor's email app with the message filled in.
 * To receive messages without an email app, swap handleSubmit for a call to
 * a form service (Formspree, Resend, etc.) or a Next.js route handler.
 */
export function ContactForm({ labels, topics, email }: ContactFormProps) {
  const [sent, setSent] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();

    const subject = `[Nomina] ${get("topic")}`;
    const signature = [get("name"), get("organisation"), get("email")].filter(Boolean).join("\n");
    const body = `${get("message")}\n\n—\n${signature}`;

    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form__row form__row--split">
        <div className="field">
          <label htmlFor="cf-name">{labels.name}</label>
          <input id="cf-name" name="name" type="text" autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor="cf-email">{labels.email}</label>
          <input id="cf-email" name="email" type="email" autoComplete="email" required />
        </div>
      </div>

      <div className="form__row form__row--split">
        <div className="field">
          <label htmlFor="cf-org">{labels.organisation}</label>
          <input id="cf-org" name="organisation" type="text" autoComplete="organization" />
        </div>
        <div className="field">
          <label htmlFor="cf-topic">{labels.topic}</label>
          <select id="cf-topic" name="topic" defaultValue={labels.topicGeneral}>
            <option>{labels.topicGeneral}</option>
            {topics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor="cf-message">{labels.message}</label>
        <textarea id="cf-message" name="message" rows={6} required />
      </div>

      <div className="form__actions">
        <button type="submit" className="btn btn--navy">
          {labels.send}
        </button>
      </div>

      <p className="form__status" role="status">
        {sent ? (
          <>
            {labels.sent} <a href={`mailto:${email}`}>{email}</a>.
          </>
        ) : null}
      </p>
    </form>
  );
}
