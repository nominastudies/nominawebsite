import type { Localized } from "@/i18n/config";

/* --------------------------------------------------------------------------
   Event types — each has its own page at /[lang]/events/[slug]
   -------------------------------------------------------------------------- */

export type EventType = "discussion" | "academy" | "field-visit";

export type EventTypeInfo = {
  type: EventType;
  slug: string;
  label: Localized;
  singular: Localized;
  description: Localized;
  menuSummary: Localized;
};

export const eventTypes: EventTypeInfo[] = [
  {
    type: "discussion",
    slug: "discussions",
    label: { en: "Discussions", id: "Diskusi" },
    singular: { en: "Discussion", id: "Diskusi" },
    description: {
      en: "Public discussions and roundtables where scholars, practitioners, and communities meet to talk through difficult questions.",
      id: "Diskusi publik dan meja bundar tempat akademisi, praktisi, dan komunitas bertemu untuk membahas pertanyaan-pertanyaan sulit.",
    },
    menuSummary: {
      en: "Public discussions and roundtables on difficult questions.",
      id: "Diskusi publik dan meja bundar untuk membahas isu penting.",
    },
  },
  {
    type: "academy",
    slug: "academy",
    label: { en: "Academy", id: "Academy" },
    singular: { en: "Academy", id: "Academy" },
    description: {
      en: "Nomina Academy: short courses and training for young people, educators, and activists.",
      id: "Nomina Academy: kursus singkat dan pelatihan bagi anak muda, pendidik, dan pegiat.",
    },
    menuSummary: {
      en: "Short courses and training for young people and educators.",
      id: "Kursus singkat dan pelatihan bagi anak muda, pendidik, dan pegiat.",
    },
  },
  {
    type: "field-visit",
    slug: "field-visits",
    label: { en: "Field Visits", id: "Kunjungan Lapangan" },
    singular: { en: "Field Visit", id: "Kunjungan Lapangan" },
    description: {
      en: "Field visits that connect research with community experience and create space for collaborative public inquiry.",
      id: "Kunjungan lapangan yang menghubungkan riset dengan pengalaman komunitas serta membuka ruang kajian publik secara kolaboratif.",
    },
    menuSummary: {
      en: "Community visits connecting research with lived experience.",
      id: "Kunjungan yang menghubungkan riset dan pengalaman komunitas.",
    },
  },
];

export const legacyEventTypeSlugs = ["field-visits-civic-dialogues"] as const;

export function getEventType(slug: string) {
  if (legacyEventTypeSlugs.some((legacySlug) => legacySlug === slug)) {
    return eventTypes.find((type) => type.type === "field-visit");
  }
  return eventTypes.find((t) => t.slug === slug);
}

export function eventTypeInfo(type: EventType): EventTypeInfo {
  return eventTypes.find((t) => t.type === type)!;
}

/* --------------------------------------------------------------------------
   Events
   -------------------------------------------------------------------------- */

export type EventFormat = "online" | "in-person" | "hybrid";

export const eventFormatLabels: Record<EventFormat, Localized> = {
  online: { en: "Online", id: "Daring" },
  "in-person": { en: "In person", id: "Luring" },
  hybrid: { en: "Hybrid", id: "Hibrida" },
};

export type NominaEvent = {
  id: string;
  slug?: string;
  type: EventType;
  /** Theme number (1–6). */
  theme: number;
  /** ISO date of the (first) day, e.g. "2026-12-10". */
  date: string;
  /** Optional last day for multi-day events. */
  endDate?: string;
  /** Local time, e.g. "13:00–15:30 WIB". */
  time?: string;
  format: EventFormat;
  location: Localized;
  title: Localized;
  summary: Localized;
  description?: Localized;
  image?: string;
  timezone?: string;
  address?: string;
  speakers?: string;
  capacity?: number;
  status?: "published" | "cancelled";
  recordingUrl?: string;
  seoTitle?: Localized;
  seoDescription?: Localized;
  /** Registration or recording link. */
  href?: string;
};

export const events: NominaEvent[] = [];

/** Today's date as YYYY-MM-DD in Jakarta time. */
export function todayISO(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
}

export function splitEvents(items: NominaEvent[]) {
  const today = todayISO();
  const isUpcoming = (e: NominaEvent) => (e.endDate ?? e.date) >= today;
  return {
    upcoming: items.filter(isUpcoming).sort((a, b) => a.date.localeCompare(b.date)),
    past: items.filter((e) => !isUpcoming(e)).sort((a, b) => b.date.localeCompare(a.date)),
  };
}
