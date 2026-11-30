import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/supabase/database";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { isLocale } from "@/i18n/config";

type Params = Promise<{ locale: string }>;

export async function GET(request: NextRequest, { params }: { params: Params }) {
  const { locale } = await params;
  if (!isLocale(locale)) return NextResponse.redirect(new URL("/", request.url));
  const { url, anonKey } = getSupabaseConfig();
  const code = request.nextUrl.searchParams.get("code");
  const next = request.nextUrl.searchParams.get("next");
  const destination = next?.startsWith(`/${locale}/`) && !next.startsWith("//")
    ? next
    : `/${locale}/dashboard`;
  let response = NextResponse.redirect(new URL(destination, request.url));

  if (!code) {
    return NextResponse.redirect(new URL(`/${locale}/auth/login`, request.url));
  }

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.redirect(new URL(destination, request.url));
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL(`/${locale}/auth/login`, request.url));
  return response;
}
