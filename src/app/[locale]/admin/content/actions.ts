"use server";

import { revalidatePath } from "next/cache";
import type {
  EditorialEventStatus,
  EditorialEventType,
  EditorialStatus,
  EventFormat,
  EventTimezone,
  SubmissionType,
} from "@/lib/supabase/database";
import type { Database } from "@/lib/supabase/database";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { sanitizeSubmissionHtml, submissionHtmlToText } from "@/lib/submission-html";
import { publicationTypeInfo } from "@/content/publications";
import { eventTypeInfo } from "@/content/events";

export type EditorialActionState = {
  status: "idle" | "success" | "invalid" | "slug_taken" | "unauthorized" | "image_failure" | "source_not_accepted" | "failure";
  invalidFields?: string[];
  published?: boolean;
};

const publicationTypes: SubmissionType[] = [
  "opinion",
  "article",
  "memo",
  "policy-brief",
  "working-paper",
  "book-monograph",
];
const eventTypes: EditorialEventType[] = ["discussion", "academy", "field-visit"];
const publicationStatuses: EditorialStatus[] = ["draft", "published", "archived"];
const eventStatuses: EditorialEventStatus[] = ["draft", "published", "cancelled", "archived"];
const formats: EventFormat[] = ["online", "in-person", "hybrid"];
const timezones: EventTimezone[] = ["Asia/Jakarta", "Asia/Makassar", "Asia/Jayapura", "Asia/Singapore", "UTC"];
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const submissionImageBucket = "nomina-submission-images";
const publicationCoverBucket = "nomina-publication-covers";
const imageExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

type Fields = Record<string, string>;

async function getActionAdmin(): Promise<{ supabase: SupabaseClient<Database>; userId: string } | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profileError) {
    console.error(`Could not verify editorial admin: ${profileError.message}`);
    return null;
  }
  return profile?.role === "admin" ? { supabase, userId: user.id } : null;
}

function readField(formData: FormData, name: string, errors: string[]) {
  const value = formData.get(name);
  if (typeof value !== "string") {
    errors.push(name);
    return "";
  }
  return value.trim();
}

function requiredText(fields: Fields, key: string, min: number, max: number, errors: string[]) {
  const value = fields[key] ?? "";
  if (value.length < min || value.length > max) errors.push(key);
  return value;
}

function optionalText(fields: Fields, key: string, max: number, errors: string[]) {
  const value = fields[key] ?? "";
  if (value.length > max) errors.push(key);
  return value || null;
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function validTime(value: string) {
  return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function currentTimeInJakarta() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const hour = parts.find((part) => part.type === "hour")?.value;
  const minute = parts.find((part) => part.type === "minute")?.value;
  if (!hour || !minute) throw new Error("Could not format the current time in Jakarta.");
  return `${hour}:${minute}`;
}

function validExternalUrl(value: string | null) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function validImageUrl(value: string | null) {
  if (!value) return true;
  if (value.startsWith("/images/")) return !value.includes("..") && !/[\s\\]/.test(value);
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function collectFields(formData: FormData, names: string[], errors: string[]): Fields {
  return Object.fromEntries(names.map((name) => [name, readField(formData, name, errors)]));
}

function parseInteger(fields: Fields, key: string, minimum: number, maximum: number, errors: string[]) {
  const raw = fields[key];
  if (!raw) return null;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    errors.push(key);
    return null;
  }
  return value;
}

function commonFields(formData: FormData, errors: string[], englishOnly = false) {
  const fields = collectFields(formData, [
    "slug", "theme", "title_en", ...(englishOnly ? [] : ["title_id"]),
    "seo_title_en", ...(englishOnly ? [] : ["seo_title_id"]),
    "seo_description_en", ...(englishOnly ? [] : ["seo_description_id"]), "cover_image_url",
  ], errors);
  if (englishOnly) {
    fields.title_id = fields.title_en;
    fields.seo_title_id = fields.seo_title_en;
    fields.seo_description_id = fields.seo_description_en;
  }
  requiredText(fields, "slug", 1, 100, errors);
  if (!slugPattern.test(fields.slug)) errors.push("slug");
  const theme = parseInteger(fields, "theme", 1, 6, errors);
  requiredText(fields, "title_en", 5, 200, errors);
  if (!englishOnly) requiredText(fields, "title_id", 5, 200, errors);
  for (const key of ["seo_title_en", "seo_title_id"]) {
    if (fields[key].length > 70) errors.push(key);
  }
  for (const key of ["seo_description_en", "seo_description_id"]) {
    if (fields[key].length > 160) errors.push(key);
  }
  const coverImageUrl = optionalText(fields, "cover_image_url", 2048, errors);
  if (!validImageUrl(coverImageUrl)) errors.push("cover_image_url");
  return {
    slug: fields.slug,
    theme: theme ?? 1,
    title_en: fields.title_en,
    title_id: fields.title_id,
    cover_image_url: coverImageUrl,
    seo_title_en: optionalText(fields, "seo_title_en", 70, errors),
    seo_title_id: optionalText(fields, "seo_title_id", 70, errors),
    seo_description_en: optionalText(fields, "seo_description_en", 160, errors),
    seo_description_id: optionalText(fields, "seo_description_id", 160, errors),
  };
}

function publicationFields(formData: FormData, publishNow = false) {
  const errors: string[] = [];
  const singleLanguage = formData.get("content_mode") === "single";
  let contentTitle: string | null = null;
  let contentExcerpt: string | null = null;
  let contentBody: string | null = null;
  if (singleLanguage) {
    contentTitle = readField(formData, "content_title", errors);
    contentExcerpt = readField(formData, "content_excerpt", errors);
    contentBody = sanitizeSubmissionHtml(readField(formData, "content_body", errors));
    const seoTitle = readField(formData, "seo_title", errors);
    const seoDescription = readField(formData, "seo_description", errors);
    formData.set("title_en", contentTitle);
    formData.set("title_id", contentTitle);
    formData.set("excerpt_en", contentExcerpt.slice(0, 1200));
    formData.set("excerpt_id", contentExcerpt.slice(0, 1200));
    formData.set("body_en", contentBody);
    formData.set("body_id", contentBody);
    formData.set("seo_title_en", seoTitle);
    formData.set("seo_title_id", seoTitle);
    formData.set("seo_description_en", seoDescription);
    formData.set("seo_description_id", seoDescription);
  }
  const common = commonFields(formData, errors);
  const fields = collectFields(formData, [
    "type", "excerpt_en", "excerpt_id", "body_en", "body_id", "authors",
    "published_on", "published_time", "external_url", "reading_minutes", "status", "source_submission_id",
  ], errors);
  if (publishNow || !fields.published_time) fields.published_time = currentTimeInJakarta();
  if (!publicationTypes.includes(fields.type as SubmissionType)) errors.push("type");
  if (singleLanguage) {
    if (!contentExcerpt || contentExcerpt.length < 30 || contentExcerpt.length > 2000) errors.push("content_excerpt");
    const bodyText = submissionHtmlToText(contentBody ?? "");
    if (bodyText.length < 100 || bodyText.length > 100000 || (contentBody?.length ?? 0) > 100000) {
      errors.push("content_body");
    }
  } else {
    requiredText(fields, "excerpt_en", 30, 1200, errors);
    requiredText(fields, "excerpt_id", 30, 1200, errors);
    requiredText(fields, "body_en", 100, 100000, errors);
    requiredText(fields, "body_id", 100, 100000, errors);
  }
  requiredText(fields, "authors", 2, 500, errors);
  if (!validDate(fields.published_on)) errors.push("published_on");
  if (!validTime(fields.published_time)) errors.push("published_time");
  if (fields.status && !publicationStatuses.includes(fields.status as EditorialStatus)) errors.push("status");
  const externalUrl = optionalText(fields, "external_url", 2048, errors);
  if (!validExternalUrl(externalUrl)) errors.push("external_url");
  const readingMinutes = parseInteger(fields, "reading_minutes", 1, 240, errors);
  const sourceSubmissionId = optionalText(fields, "source_submission_id", 36, errors);
  if (sourceSubmissionId && !/^[0-9a-f-]{36}$/i.test(sourceSubmissionId)) {
    errors.push("source_submission_id");
  }
  const sourceCoverSelection = formData.get("use_submission_cover");
  if (sourceCoverSelection !== "true" && sourceCoverSelection !== "false") {
    errors.push("use_submission_cover");
  }
  const useSubmissionCover = sourceCoverSelection === "true";
  if (useSubmissionCover && !sourceSubmissionId) errors.push("use_submission_cover");
  const mappedErrors = singleLanguage
    ? errors.map((key) => ({
      title_en: "content_title",
      title_id: "content_title",
      excerpt_en: "content_excerpt",
      excerpt_id: "content_excerpt",
      body_en: "content_body",
      body_id: "content_body",
      seo_title_en: "seo_title",
      seo_title_id: "seo_title",
      seo_description_en: "seo_description",
      seo_description_id: "seo_description",
    }[key] ?? key))
    : errors;

  return {
    errors: [...new Set(mappedErrors)],
    useSubmissionCover,
    record: {
      ...common,
      type: fields.type as SubmissionType,
      excerpt_en: fields.excerpt_en,
      excerpt_id: fields.excerpt_id,
      body_en: fields.body_en,
      body_id: fields.body_id,
      authors: fields.authors,
      published_on: fields.published_on,
      published_time: fields.published_time,
      external_url: externalUrl,
      reading_minutes: readingMinutes,
      featured: formData.get("featured") === "on",
      status: publishNow ? "published" : (fields.status || "draft") as EditorialStatus,
      source_submission_id: sourceSubmissionId,
      content_title: singleLanguage ? contentTitle : null,
      content_excerpt: singleLanguage ? contentExcerpt : null,
      content_body: singleLanguage ? contentBody : null,
    },
  };
}

async function copySubmissionCover(
  supabase: SupabaseClient<Database>,
  submissionId: string,
  sourcePath: string,
) {
  const { data: image, error: downloadError } = await supabase.storage
    .from(submissionImageBucket)
    .download(sourcePath);
  if (downloadError) {
    console.error(`Accepted submission photo download failed: ${downloadError.message}`);
    return null;
  }
  const extension = imageExtensions[image.type];
  if (!extension) {
    console.error(`Accepted submission photo has unsupported content type: ${image.type || "unknown"}`);
    return null;
  }
  const path = `submissions/${submissionId}/cover.${extension}`;
  const { error: uploadError } = await supabase.storage
    .from(publicationCoverBucket)
    .upload(path, image, { contentType: image.type, cacheControl: "31536000", upsert: true });
  if (uploadError) {
    console.error(`Accepted submission photo publication copy failed: ${uploadError.message}`);
    return null;
  }
  return supabase.storage.from(publicationCoverBucket).getPublicUrl(path).data.publicUrl;
}

function eventFields(formData: FormData) {
  const errors: string[] = [];
  const common = commonFields(formData, errors, true);
  const fields = collectFields(formData, [
    "type", "summary_en", "description_en",
    "starts_on", "starts_at", "ends_on", "ends_at", "timezone", "format",
    "venue_en", "address", "speakers", "capacity",
    "registration_url", "recording_url", "status",
  ], errors);
  fields.summary_id = fields.summary_en;
  fields.description_id = fields.description_en;
  fields.venue_id = fields.venue_en;
  if (!(eventTypes as readonly string[]).includes(fields.type)) errors.push("type");
  requiredText(fields, "summary_en", 30, 800, errors);
  requiredText(fields, "description_en", 50, 100000, errors);
  for (const key of ["starts_on", "ends_on"]) {
    if (!validDate(fields[key])) errors.push(key);
  }
  for (const key of ["starts_at", "ends_at"]) {
    if (!validTime(fields[key])) errors.push(key);
  }
  if (
    validDate(fields.starts_on) && validDate(fields.ends_on) &&
    validTime(fields.starts_at) && validTime(fields.ends_at) &&
    `${fields.ends_on}T${fields.ends_at}` <= `${fields.starts_on}T${fields.starts_at}`
  ) {
    errors.push("ends_at");
  }
  if (!timezones.includes(fields.timezone as EventTimezone)) errors.push("timezone");
  if (!formats.includes(fields.format as EventFormat)) errors.push("format");
  requiredText(fields, "venue_en", 2, 250, errors);
  const address = optionalText(fields, "address", 1000, errors);
  const speakers = optionalText(fields, "speakers", 2000, errors);
  const capacity = parseInteger(fields, "capacity", 1, 1000000, errors);
  const registrationUrl = optionalText(fields, "registration_url", 2048, errors);
  const recordingUrl = optionalText(fields, "recording_url", 2048, errors);
  if (!validExternalUrl(registrationUrl)) errors.push("registration_url");
  if (!validExternalUrl(recordingUrl)) errors.push("recording_url");
  if (fields.status && !eventStatuses.includes(fields.status as EditorialEventStatus)) errors.push("status");

  return {
    errors,
    record: {
      ...common,
      type: fields.type as EditorialEventType,
      summary_en: fields.summary_en,
      summary_id: fields.summary_id,
      description_en: fields.description_en,
      description_id: fields.description_id,
      starts_on: fields.starts_on,
      starts_at: fields.starts_at,
      ends_on: fields.ends_on,
      ends_at: fields.ends_at,
      timezone: fields.timezone as EventTimezone,
      format: fields.format as EventFormat,
      venue_en: fields.venue_en,
      venue_id: fields.venue_id,
      address,
      speakers,
      capacity,
      registration_url: registrationUrl,
      recording_url: recordingUrl,
      status: (fields.status || "draft") as EditorialEventStatus,
    },
  };
}

function failureFor(error: { code?: string; message: string }): EditorialActionState {
  if (error.code === "23505" && error.message.includes("slug")) return { status: "slug_taken" };
  console.error(`Editorial content save failed: ${error.message}`);
  return { status: "failure" };
}

function refreshEditorialPaths(
  locale: "en" | "id",
  slug: string,
  kind: "publications" | "events",
  category: SubmissionType | EditorialEventType,
) {
  const locales = kind === "publications" ? ["en", "id"] as const : [locale];
  for (const targetLocale of locales) {
    revalidatePath(`/${targetLocale}`);
    revalidatePath(`/${targetLocale}/dashboard`);
    revalidatePath(`/${targetLocale}/admin/submissions`);
    revalidatePath(`/${targetLocale}/${kind}`);
    if (kind === "publications") {
      const categorySlug = publicationTypeInfo(category as SubmissionType).slug;
      revalidatePath(`/${targetLocale}/publications/${categorySlug}`);
      revalidatePath(`/${targetLocale}/publications/${categorySlug}/${slug}`);
    } else {
      const categorySlug = eventTypeInfo(category as EditorialEventType).slug;
      revalidatePath(`/${targetLocale}/events/${categorySlug}`);
      revalidatePath(`/${targetLocale}/events/${categorySlug}/${slug}`);
    }
  }
}

function rowId(formData: FormData) {
  const id = formData.get("id");
  if (id === null) return { id: null, invalid: false };
  if (typeof id === "string" && /^[0-9a-f-]{36}$/i.test(id)) return { id, invalid: false };
  return { id: null, invalid: true };
}

function submittedLocale(formData: FormData): "en" | "id" | null {
  const locale = formData.get("locale");
  return locale === "en" || locale === "id" ? locale : null;
}

export async function saveEditorialPublication(
  _previousState: EditorialActionState,
  formData: FormData,
): Promise<EditorialActionState> {
  const publishNow = formData.get("editorial_intent") === "publish";
  const { errors, record, useSubmissionCover } = publicationFields(formData, publishNow);
  const identifier = rowId(formData);
  const locale = submittedLocale(formData);
  if (identifier.invalid) errors.push("id");
  if (!locale) errors.push("locale");
  if (errors.length) return { status: "invalid", invalidFields: [...new Set(errors)] };
  if (!locale) return { status: "invalid", invalidFields: ["locale"] };
  const admin = await getActionAdmin();
  if (!admin) return { status: "unauthorized" };

  if (identifier.id) {
    const { data: existingPublication, error: existingError } = await admin.supabase
      .from("editorial_publications")
      .select("source_submission_id")
      .eq("id", identifier.id)
      .maybeSingle();
    if (existingError) {
      console.error(`Editorial publication source verification failed: ${existingError.message}`);
      return { status: "failure" };
    }
    if (!existingPublication) return { status: "failure" };
    if (
      existingPublication.source_submission_id &&
      existingPublication.source_submission_id !== record.source_submission_id
    ) {
      return { status: "failure" };
    }
  }

  let sourceCoverPath: string | null = null;
  if (record.source_submission_id) {
    const { data: existingPublication, error: linkError } = await admin.supabase
      .from("editorial_publications")
      .select("id")
      .eq("source_submission_id", record.source_submission_id)
      .maybeSingle();
    if (linkError) {
      console.error(`Accepted submission publication lookup failed: ${linkError.message}`);
      return { status: "failure" };
    }
    if (existingPublication && existingPublication.id !== identifier.id) return { status: "failure" };

    const { data: sourceSubmission, error: submissionError } = await admin.supabase
      .from("submissions")
      .select("status,cover_image_path")
      .eq("id", record.source_submission_id)
      .maybeSingle();
    if (submissionError) {
      console.error(`Accepted submission verification failed: ${submissionError.message}`);
      return { status: "failure" };
    }
    if (!sourceSubmission) return { status: "failure" };
    if (record.status === "published" && sourceSubmission.status !== "accepted") {
      return { status: "source_not_accepted" };
    }
    sourceCoverPath = sourceSubmission.cover_image_path;
  }

  if (
    record.status === "published" &&
    record.source_submission_id &&
    sourceCoverPath &&
    useSubmissionCover &&
    !record.cover_image_url
  ) {
    const coverUrl = await copySubmissionCover(admin.supabase, record.source_submission_id, sourceCoverPath);
    if (!coverUrl) return { status: "image_failure" };
    record.cover_image_url = coverUrl;
  }

  const result = identifier.id
    ? await admin.supabase.from("editorial_publications").update(record).eq("id", identifier.id).select("id").maybeSingle()
    : await admin.supabase.from("editorial_publications")
      .insert({ ...record, created_by: admin.userId })
      .select("id")
      .single();

  if (result.error) return failureFor(result.error);
  if (!result.data) return { status: "failure" };
  refreshEditorialPaths(locale, record.slug, "publications", record.type);
  if (record.source_submission_id) {
    revalidatePath(`/${locale}/admin/submissions/${record.source_submission_id}`);
  }
  return { status: "success", published: record.status === "published" };
}

export async function saveEditorialEvent(
  _previousState: EditorialActionState,
  formData: FormData,
): Promise<EditorialActionState> {
  const { errors, record } = eventFields(formData);
  const identifier = rowId(formData);
  const locale = submittedLocale(formData);
  if (identifier.invalid) errors.push("id");
  if (!locale) errors.push("locale");
  if (errors.length) return { status: "invalid", invalidFields: [...new Set(errors)] };
  if (!locale) return { status: "invalid", invalidFields: ["locale"] };
  const admin = await getActionAdmin();
  if (!admin) return { status: "unauthorized" };

  const result = identifier.id
    ? await admin.supabase.from("editorial_events").update(record).eq("id", identifier.id).select("id").maybeSingle()
    : await admin.supabase.from("editorial_events")
      .insert({ ...record, created_by: admin.userId })
      .select("id")
      .single();

  if (result.error) return failureFor(result.error);
  if (!result.data) return { status: "failure" };
  refreshEditorialPaths(locale, record.slug, "events", record.type);
  return { status: "success" };
}
