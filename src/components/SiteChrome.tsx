"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { MenuGroup, SearchItem } from "@/content/search";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { CookieNotice } from "./CookieNotice";

export function SiteChrome({
  children,
  locale,
  dict,
  menus,
  searchIndex,
}: {
  children: ReactNode;
  locale: Locale;
  dict: Dictionary;
  menus: MenuGroup[];
  searchIndex: SearchItem[];
}) {
  const pathname = usePathname() ?? "";
  const isStandaloneAuth = new RegExp(`^/${locale}/auth/(login|register)/?$`).test(pathname);

  if (isStandaloneAuth) {
    return <main id="main" className="auth-main">{children}</main>;
  }

  return (
    <>
      <a className="skip" href="#main">{dict.nav.skip}</a>
      <Header locale={locale} nav={dict.nav} menus={menus} searchIndex={searchIndex} />
      <main id="main">{children}</main>
      <Footer locale={locale} dict={dict} />
      <CookieNotice labels={dict.cookieNotice} />
    </>
  );
}
