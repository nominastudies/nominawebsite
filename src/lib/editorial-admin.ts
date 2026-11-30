import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/database";
import { createClient } from "@/lib/supabase/server";

type AdminContext =
  | { state: "ready"; supabase: SupabaseClient<Database>; userId: string }
  | { state: "unconfigured" }
  | { state: "error" };

export async function getEditorialAdminContext(locale: string, returnTo: string): Promise<AdminContext> {
  if (!isSupabaseConfigured()) return { state: "unconfigured" };

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    redirect(`/${locale}/auth/login?next=${encodeURIComponent(returnTo)}`);
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError) return { state: "error" };
  if (profile.role !== "admin") redirect(`/${locale}/dashboard`);
  return { state: "ready", supabase, userId: user.id };
}
