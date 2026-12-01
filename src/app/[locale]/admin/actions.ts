"use server";

import { revalidatePath } from "next/cache";
import type { Locale } from "@/i18n/config";
import type { SubmissionStatus } from "@/lib/supabase/database";
import { createClient } from "@/lib/supabase/server";

const validStatuses: SubmissionStatus[] = ["pending", "in_review", "accepted", "rejected"];

async function getAdminClient() {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profileError || profile?.role !== "admin") return null;
  return supabase;
}

export async function saveSubmissionReview(id: string, status: SubmissionStatus, adminNotes: string, locale: Locale) {
  if (!id || !validStatuses.includes(status) || adminNotes.length > 4000) return { ok: false };
  const supabase = await getAdminClient();
  if (!supabase) return { ok: false };

  const { error } = await supabase
    .from("submissions")
    .update({ status, admin_notes: adminNotes.trim() || null })
    .eq("id", id);
  if (!error) {
    revalidatePath(`/${locale}/admin/submissions`);
    revalidatePath(`/${locale}/admin/submissions/${id}`);
    revalidatePath(`/${locale}/dashboard`);
    revalidatePath(`/${locale}/submit`);
    if (status !== "accepted") {
      for (const targetLocale of ["en", "id"] as const) {
        revalidatePath(`/${targetLocale}`);
        revalidatePath(`/${targetLocale}/publications`);
        revalidatePath(`/${targetLocale}/publications/[type]`, "page");
        revalidatePath(`/${targetLocale}/publications/[type]/[slug]`, "page");
      }
    }
  }
  return { ok: !error };
}

export async function deleteSubmission(id: string, locale: Locale) {
  if (!id) return { ok: false };
  const supabase = await getAdminClient();
  if (!supabase) return { ok: false };

  const { error } = await supabase.from("submissions").delete().eq("id", id);
  if (!error) {
    revalidatePath(`/${locale}/admin/submissions`);
    revalidatePath(`/${locale}/dashboard`);
    revalidatePath(`/${locale}/submit`);
  }
  return { ok: !error };
}
