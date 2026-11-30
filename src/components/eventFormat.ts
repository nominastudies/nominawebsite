import type { Locale } from "@/i18n/config";
import type { NominaEvent } from "@/content/events";

const intlLocale = (locale: Locale) => (locale === "id" ? "id-ID" : "en-GB");

export function eventDateParts(iso: string, locale: Locale) {
  const date = new Date(`${iso}T00:00:00Z`);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(intlLocale(locale), { ...options, timeZone: "UTC" }).format(date);
  return {
    day: format({ day: "numeric" }),
    month: format({ month: "short" }),
    year: format({ year: "numeric" }),
  };
}

export function eventDateRange(event: NominaEvent, locale: Locale) {
  const format = new Intl.DateTimeFormat(intlLocale(locale), {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const start = new Date(`${event.date}T00:00:00Z`);
  return event.endDate ? format.formatRange(start, new Date(`${event.endDate}T00:00:00Z`)) : format.format(start);
}
