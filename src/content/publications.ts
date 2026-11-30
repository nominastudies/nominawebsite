import type { Localized } from "@/i18n/config";

/* --------------------------------------------------------------------------
   Publication types — each has its own page at /[lang]/publications/[slug]
   -------------------------------------------------------------------------- */

export type PublicationType =
  | "opinion"
  | "article"
  | "memo"
  | "policy-brief"
  | "working-paper"
  | "book-monograph";

export type PublicationTypeInfo = {
  type: PublicationType;
  slug: string;
  label: Localized;
  /** Singular label, used on each item */
  singular: Localized;
  description: Localized;
};

export const publicationTypes: PublicationTypeInfo[] = [
  {
    type: "opinion",
    slug: "opinion",
    label: { en: "Opinion", id: "Opini" },
    singular: { en: "Opinion", id: "Opini" },
    description: {
      en: "Sharp, timely commentaries by our researchers and partners intervening in urgent public debates, unpacking contemporary social shifts, and offering critical perspectives beyond mainstream headlines.",
      id: "Ulasan tajam dan tepat waktu dari peneliti serta mitra kami yang turut campur dalam perdebatan publik mendesak, mengurai perubahan sosial kontemporer, dan menawarkan perspektif kritis di luar tajuk arus utama.",
    },
  },
  {
    type: "article",
    slug: "articles",
    label: { en: "Articles", id: "Artikel" },
    singular: { en: "Article", id: "Artikel" },
    description: {
      en: "In-depth essays, cultural analyses, and accessible research syntheses written to bridge rigorous academic inquiry with broader public discourse.",
      id: "Esai mendalam, analisis budaya, dan sintesis riset yang mudah diakses untuk menjembatani kajian akademik yang ketat dengan wacana publik yang lebih luas.",
    },
  },
  {
    type: "memo",
    slug: "memos",
    label: { en: "Memos", id: "Memo" },
    singular: { en: "Memo", id: "Memo" },
    description: {
      en: "Concise, structured dispatches capturing key takeaways, emerging questions, and immediate insights from our closed-door dialogues, workshops, and field visits.",
      id: "Catatan ringkas dan terstruktur yang merangkum pokok pembahasan, pertanyaan yang muncul, dan wawasan langsung dari dialog tertutup, lokakarya, serta kunjungan lapangan kami.",
    },
  },
  {
    type: "policy-brief",
    slug: "policy-briefs",
    label: { en: "Policy briefs", id: "Policy brief" },
    singular: { en: "Policy brief", id: "Policy brief" },
    description: {
      en: "Evidence-based analyses and actionable recommendations designed to inform policymakers, civil society actors, and public institutions on pressing governance challenges.",
      id: "Analisis berbasis bukti dan rekomendasi yang dapat ditindaklanjuti untuk membantu pembuat kebijakan, masyarakat sipil, dan lembaga publik merespons tantangan tata kelola yang mendesak.",
    },
  },
  {
    type: "working-paper",
    slug: "working-papers",
    label: { en: "Working papers", id: "Makalah kerja" },
    singular: { en: "Working paper", id: "Makalah kerja" },
    description: {
      en: "Comprehensive empirical studies, methodological explorations, and preliminary findings from our ongoing research programs, open for scholarly feedback and peer dialogue.",
      id: "Kajian empiris yang komprehensif, eksplorasi metodologis, dan temuan awal dari program riset kami yang sedang berjalan, terbuka untuk masukan akademik dan dialog sejawat.",
    },
  },
  {
    type: "book-monograph",
    slug: "books-and-monographs",
    label: { en: "Book", id: "Buku" },
    singular: { en: "Book", id: "Buku" },
    description: {
      en: "Edited books, thematic collections, and long-form syntheses consolidating multi-year research initiatives and flagship intellectual forums.",
      id: "Buku suntingan, antologi tematik, dan sintesis panjang yang menghimpun inisiatif riset multi-tahun serta forum intelektual unggulan.",
    },
  },
];

export function getPublicationType(slug: string) {
  return publicationTypes.find((t) => t.slug === slug);
}

export function publicationTypeInfo(type: PublicationType): PublicationTypeInfo {
  return publicationTypes.find((t) => t.type === type)!;
}

/* --------------------------------------------------------------------------
   Publications
   -------------------------------------------------------------------------- */

export type Publication = {
  id: string;
  slug?: string;
  type: PublicationType;
  /** Theme number (1–6). */
  theme: number;
  /** ISO date, e.g. "2026-10-14". */
  date: string;
  /** Local publication time in WIB, as returned by the editorial database. */
  publishedTime?: string;
  title: Localized;
  /** One or two sentences shown with the lead story and on listing pages. */
  excerpt?: Localized;
  body?: Localized;
  bodyHtml?: Localized;
  author?: string;
  authorTitle?: string;
  authorPhoto?: string;
  authorBio?: string;
  /** Optional link to the full piece (PDF, article page, etc.). */
  href?: string;
  readingMinutes?: number;
  externalUrl?: string;
  seoTitle?: Localized;
  seoDescription?: Localized;
  /** Optional image URL or "/images/..." path. Without one, the theme photo is used. */
  image?: string;
  featured?: boolean;
};

export const publications: Publication[] = [];

export function sortByDateDesc<T extends { date: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}

