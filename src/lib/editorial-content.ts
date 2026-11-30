import type { NominaEvent } from "@/content/events";
import { events } from "@/content/events";
import type { Publication } from "@/content/publications";
import { publications, sortByDateDesc } from "@/content/publications";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { sanitizeSubmissionHtml } from "@/lib/submission-html";
import type { Database } from "@/lib/supabase/database";
import { createClient } from "@/lib/supabase/server";

type PublicationRow = Database["public"]["Tables"]["editorial_publications"]["Row"];
type EventRow = Database["public"]["Tables"]["editorial_events"]["Row"];

export type EditorialLoadResult<T> = {
  items: T;
};

function logContentError(contentType: string, message: string) {
  console.error(`Could not load editorial ${contentType}: ${message}`);
}

function publicationTimeFromCreatedAt(createdAt: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(createdAt));
}

function toPublication(row: PublicationRow): Publication {
  const titleEn = row.content_title ?? row.title_en;
  const titleId = row.content_title ?? row.title_id;
  const excerptEn = row.content_excerpt ?? row.excerpt_en;
  const excerptId = row.content_excerpt ?? row.excerpt_id;
  const bodyEn = row.content_body ?? row.body_en;
  const bodyId = row.content_body ?? row.body_id;
  const safeBody = row.content_body ? sanitizeSubmissionHtml(row.content_body) : undefined;
  return {
    id: row.slug,
    slug: row.slug,
    type: row.type,
    theme: row.theme,
    date: row.published_on,
    publishedTime: row.published_time ?? publicationTimeFromCreatedAt(row.created_at),
    title: { en: titleEn, id: titleId },
    excerpt: { en: excerptEn, id: excerptId },
    body: { en: bodyEn, id: bodyId },
    bodyHtml: safeBody ? { en: safeBody, id: safeBody } : undefined,
    author: row.authors,
    image: row.cover_image_url ?? undefined,
    featured: row.featured,
    readingMinutes: row.reading_minutes ?? undefined,
    externalUrl: row.external_url ?? undefined,
    seoTitle: { en: row.seo_title_en ?? titleEn, id: row.seo_title_id ?? titleId },
    seoDescription: { en: row.seo_description_en ?? excerptEn, id: row.seo_description_id ?? excerptId },
  };
}

function toEvent(row: EventRow): NominaEvent {
  return {
    id: row.slug,
    slug: row.slug,
    type: row.type,
    theme: row.theme,
    date: row.starts_on,
    endDate: row.ends_on === row.starts_on ? undefined : row.ends_on,
    time: `${row.starts_at.slice(0, 5)}–${row.ends_at.slice(0, 5)} ${timezoneAbbreviation(row.timezone)}`,
    format: row.format,
    location: { en: row.venue_en, id: row.venue_id },
    title: { en: row.title_en, id: row.title_id },
    summary: { en: row.summary_en, id: row.summary_id },
    description: { en: row.description_en, id: row.description_id },
    image: row.cover_image_url ?? undefined,
    href: row.registration_url ?? undefined,
    timezone: row.timezone,
    address: row.address ?? undefined,
    speakers: row.speakers ?? undefined,
    capacity: row.capacity ?? undefined,
    status: row.status === "cancelled" ? "cancelled" : "published",
    recordingUrl: row.recording_url ?? undefined,
    seoTitle: { en: row.seo_title_en ?? row.title_en, id: row.seo_title_id ?? row.title_id },
    seoDescription: { en: row.seo_description_en ?? row.summary_en, id: row.seo_description_id ?? row.summary_id },
  };
}

function timezoneAbbreviation(timezone: string) {
  const abbreviations: Record<string, string> = {
    "Asia/Jakarta": "WIB",
    "Asia/Makassar": "WITA",
    "Asia/Jayapura": "WIT",
    "Asia/Singapore": "SGT",
    UTC: "UTC",
  };
  return abbreviations[timezone] ?? timezone;
}

function todayInJakarta() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
}

export async function getEditorialPublications(): Promise<EditorialLoadResult<Publication[]>> {
  if (!isSupabaseConfigured()) {
    return { items: publications };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("editorial_publications")
    .select("*")
    .eq("status", "published")
    .lte("published_on", todayInJakarta())
    .order("published_on", { ascending: false });

  if (error) {
    logContentError("publications", error.message);
    return { items: [] };
  }

  return {
    items: sortByDateDesc((data ?? []).map(toPublication)),
  };
}

export async function getEditorialEvents(): Promise<EditorialLoadResult<NominaEvent[]>> {
  if (!isSupabaseConfigured()) {
    return { items: events };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("editorial_events")
    .select("*")
    .in("status", ["published", "cancelled"])
    .order("starts_on", { ascending: true })
    .order("starts_at", { ascending: true });

  if (error) {
    logContentError("events", error.message);
    return { items: [] };
  }

  return {
    items: (data ?? []).map(toEvent),
  };
}

export async function getEditorialPublication(slug: string): Promise<Publication | null> {
  const localPublication = publications.find((item) => (item.slug ?? item.id) === slug);
  if (!isSupabaseConfigured()) return localPublication ?? null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("editorial_publications")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .lte("published_on", todayInJakarta())
    .maybeSingle();

  if (error) {
    logContentError("publication detail", error.message);
    return localPublication ?? null;
  }
  if (!data) return null;

  const publication = toPublication(data);
  const author = await loadEditorialPublicationAuthor(supabase, slug, 3600);
  if (author.author) publication.author = author.author;
  publication.authorTitle = author.authorTitle;
  publication.authorBio = author.authorBio;
  publication.authorPhoto = author.authorPhoto;
  return publication;
}

type PublicationAuthor = Pick<Publication, "author" | "authorTitle" | "authorBio" | "authorPhoto">;

async function loadEditorialPublicationAuthor(
  supabase: SupabaseClient<Database>,
  slug: string,
  photoExpiresIn: number,
): Promise<PublicationAuthor> {
  const { data: authorRows, error: authorError } = await supabase.rpc("get_editorial_author", { p_slug: slug });
  if (authorError) {
    logContentError("publication author", authorError.message);
    return {};
  }

  const author = authorRows?.[0];
  if (!author) return {};
  let authorPhoto: string | undefined;
  if (author.avatar_path) {
    const { data: photo, error: photoError } = await supabase.storage
      .from("nomina-user-profiles")
      .createSignedUrl(author.avatar_path, photoExpiresIn);
    if (photoError) {
      logContentError("publication author photo", photoError.message);
    } else {
      authorPhoto = photo.signedUrl;
    }
  }

  return {
    author: author.full_name?.trim() || undefined,
    authorTitle: author.professional_title?.trim() || undefined,
    authorBio: author.bio?.trim() || undefined,
    authorPhoto,
  };
}

export async function getEditorialPublicationAuthor(
  slug: string,
  photoExpiresIn = 3600,
): Promise<PublicationAuthor> {
  if (!isSupabaseConfigured()) return {};
  const supabase = await createClient();
  return loadEditorialPublicationAuthor(supabase, slug, photoExpiresIn);
}

export async function getEditorialEvent(slug: string): Promise<NominaEvent | null> {
  const localEvent = events.find((item) => (item.slug ?? item.id) === slug);
  if (!isSupabaseConfigured()) return localEvent ?? null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("editorial_events")
    .select("*")
    .eq("slug", slug)
    .in("status", ["published", "cancelled"])
    .maybeSingle();

  if (error) {
    logContentError("event detail", error.message);
    return localEvent ?? null;
  }
  return data ? toEvent(data) : null;
}
