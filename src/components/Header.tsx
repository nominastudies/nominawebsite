"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { MenuGroup, SearchItem } from "@/content/search";
import { Mark } from "./Mark";
import { ArrowIcon, CheckIcon, ChevronIcon, CloseIcon, GlobeIcon, MenuIcon, SearchIcon, SocialIcon } from "./Icons";
import { site } from "@/content/site";
import { AccountLinks } from "./AccountLinks";

type GroupKey = MenuGroup["key"];
type Panel = "none" | GroupKey | "search" | "menu";

type HeaderProps = {
  locale: Locale;
  nav: Dictionary["nav"];
  menus: MenuGroup[];
  searchIndex: SearchItem[];
};

const languageNames: Record<Locale, string> = { en: "English", id: "Bahasa Indonesia" };

/** Lowercase and strip accents so "da’wah", "Da'wah" and "dawah" all match. */
function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’'`]/g, "");
}

const isGroup = (p: Panel): p is GroupKey => p === "themes" || p === "events" || p === "publications";

export function Header({ locale, nav, menus, searchIndex }: HeaderProps) {
  const pathname = usePathname() || `/${locale}`;
  const router = useRouter();

  const [panel, setPanel] = useState<Panel>("none");
  const [langOpen, setLangOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState<GroupKey | null>(null);
  const [query, setQuery] = useState("");

  const langRef = useRef<HTMLDivElement>(null);
  const mobileLangRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedByHover = useRef(false);

  const closeAll = useCallback(() => {
    setPanel("none");
    setLangOpen(false);
    openedByHover.current = false;
  }, []);

  const toggle = (p: Panel) => {
    openedByHover.current = false;
    setLangOpen(false);
    setPanel((cur) => (cur === p ? "none" : p));
  };

  // Close everything after navigating to another page.
  useEffect(() => {
    closeAll();
    setMobileOpen(null);
    setQuery("");
  }, [pathname, closeAll]);

  // Escape closes the open panel or dropdown.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (langOpen) setLangOpen(false);
      else if (panel !== "none") setPanel("none");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel, langOpen]);

  // Clicking outside the language dropdown closes it.
  useEffect(() => {
    if (!langOpen) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!langRef.current?.contains(target) && !mobileLangRef.current?.contains(target)) {
        setLangOpen(false);
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [langOpen]);

  // Focus the search field when search opens.
  useEffect(() => {
    if (panel === "search") searchInputRef.current?.focus();
  }, [panel]);

  // Stop the page from scrolling behind the mobile menu.
  useEffect(() => {
    document.body.style.overflow = panel === "menu" ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [panel]);

  /* ------------------- Hover opens dropdowns (mouse only) ------------------- */

  const onTriggerPointerEnter = (key: GroupKey) => (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => {
      setPanel((cur) => {
        if (cur === "none") openedByHover.current = true;
        if (cur === "none" || isGroup(cur)) return key;
        return cur;
      });
    }, 120);
  };

  const onHeaderPointerLeave = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    if (!openedByHover.current) return;
    hoverTimer.current = setTimeout(() => {
      openedByHover.current = false;
      setPanel((cur) => (isGroup(cur) ? "none" : cur));
    }, 250);
  };

  const onHeaderPointerEnter = () => {
    if (hoverTimer.current && openedByHover.current) clearTimeout(hoverTimer.current);
  };

  // Path without the locale prefix, used to switch language on the same page.
  const rest = pathname.replace(/^\/(en|id)(?=\/|$)/, "");
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  /* ---------------------------- Search ---------------------------- */

  const results = useMemo(() => {
    const words = normalize(query).split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    return searchIndex
      .filter((item) => {
        const hay = normalize(`${item.title} ${item.meta} ${item.text}`);
        return words.every((w) => hay.includes(w));
      })
      .slice(0, 12);
  }, [query, searchIndex]);

  const groupLabels: Record<SearchItem["kind"], string> = {
    theme: nav.resultsThemes,
    event: nav.resultsEvents,
    publication: nav.resultsPublications,
    page: nav.resultsPages,
  };
  const resultGroups = (["theme", "event", "publication", "page"] as const)
    .map((kind) => ({ kind, label: groupLabels[kind], items: results.filter((r) => r.kind === kind) }))
    .filter((g) => g.items.length > 0);

  const onSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (results[0]) router.push(results[0].href);
  };

  /* ---------------------------- Pieces ---------------------------- */

  const renderTrigger = (group: MenuGroup) => (
    <li key={group.key} onPointerEnter={onTriggerPointerEnter(group.key)}>
      <button
        type="button"
        className="nav__link nav__trigger"
        aria-expanded={panel === group.key}
        aria-controls={`panel-${group.key}`}
        data-current={
          isActive(group.href) ||
          (group.key === "themes" && pathname.startsWith(`/${locale}/themes/`)) ||
          undefined
        }
        onClick={() => toggle(group.key)}
      >
        {group.label}
        <ChevronIcon className="chev" />
      </button>
    </li>
  );

  return (
    <>
      <header
        className="site-header"
        data-panel={panel}
        onPointerLeave={onHeaderPointerLeave}
        onPointerEnter={onHeaderPointerEnter}
      >
        {/* Utility bar: tagline, search, language */}
        <div className="util">
          <div className="container util__inner">
            <ul className="social" aria-label="Nomina social media">
              {site.social.map((sm) => (
                <li key={sm.key}>
                  <a
                    href={sm.href}
                    className="social__link"
                    aria-label={sm.label}
                    title={sm.label}
                    {...(sm.key === "email" ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                  >
                    <SocialIcon name={sm.key} />
                  </a>
                </li>
              ))}
            </ul>
            <div className="util__tools">
              <button
                type="button"
                className="util-btn"
                aria-expanded={panel === "search"}
                aria-controls="search-panel"
                onClick={() => toggle("search")}
              >
                <SearchIcon />
                <span>{nav.search}</span>
              </button>

              <div className="lang-menu" ref={langRef}>
                <button
                  type="button"
                  className="util-btn"
                  aria-expanded={langOpen}
                  aria-controls="lang-list"
                  aria-label={`${nav.language}: ${languageNames[locale]}`}
                  onClick={() => {
                    setPanel("none");
                    setLangOpen((v) => !v);
                  }}
                >
                  <GlobeIcon />
                  <span>{languageNames[locale]}</span>
                  <ChevronIcon className="chev" />
                </button>
                <ul id="lang-list" className="lang-menu__list" hidden={!langOpen}>
                  {locales.map((l) => (
                    <li key={l}>
                      <Link
                        href={`/${l}${rest}`}
                        hrefLang={l}
                        lang={l}
                        aria-current={l === locale ? "true" : undefined}
                        onClick={() => setLangOpen(false)}
                      >
                        <span className="lang-menu__code">{l.toUpperCase()}</span>
                        <span className="lang-menu__name">{languageNames[l]}</span>
                        {l === locale ? <CheckIcon className="lang-menu__check" /> : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Main bar: logo and navigation */}
        <div className="bar">
          <div className="container bar__inner">
            <Link href={`/${locale}`} className="brand" aria-label={`Nomina, ${nav.home}`}>
              <Mark className="brand__mark" />
              <span className="brand__name">Nomina</span>
            </Link>

            <nav className="nav" aria-label="Main">
              <ul className="nav__list">
                <li>
                  <Link
                    href={`/${locale}/about`}
                    className="nav__link"
                    aria-current={isActive(`/${locale}/about`) ? "page" : undefined}
                  >
                    {nav.about}
                  </Link>
                </li>
                {menus.map(renderTrigger)}
                <AccountLinks locale={locale} labels={nav} variant="desktop" />
              </ul>
            </nav>

            {/* Small screens: icon buttons */}
            <div className="bar__icons">
              <button
                type="button"
                className="icon-btn"
                aria-label={nav.search}
                aria-expanded={panel === "search"}
                aria-controls="search-panel"
                onClick={() => toggle("search")}
              >
                <SearchIcon />
              </button>
              <div className="lang-menu lang-menu--mobile" ref={mobileLangRef}>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`${nav.language}: ${languageNames[locale]}`}
                  aria-expanded={langOpen}
                  aria-controls="mobile-lang-list"
                  onClick={() => {
                    setPanel("none");
                    setLangOpen((value) => !value);
                  }}
                >
                  <GlobeIcon />
                </button>
                <ul id="mobile-lang-list" className="lang-menu__list" hidden={!langOpen}>
                  {locales.map((l) => (
                    <li key={l}>
                      <Link
                        href={`/${l}${rest}`}
                        hrefLang={l}
                        lang={l}
                        aria-current={l === locale ? "true" : undefined}
                        onClick={() => setLangOpen(false)}
                      >
                        <span className="lang-menu__code">{l.toUpperCase()}</span>
                        <span className="lang-menu__name">{languageNames[l]}</span>
                        {l === locale ? <CheckIcon className="lang-menu__check" /> : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label={panel === "menu" ? nav.close : nav.menu}
                aria-expanded={panel === "menu"}
                aria-controls="mobile-menu"
                onClick={() => toggle("menu")}
              >
                {panel === "menu" ? <CloseIcon /> : <MenuIcon />}
              </button>
            </div>
          </div>
        </div>

        {/* Dropdown panels: Themes, Events, Publications */}
        {menus.map((group) => {
          const open = panel === group.key;
          return (
            <div
              key={group.key}
              id={`panel-${group.key}`}
              className={`mega mega--${group.key}`}
              hidden={!open}
            >
              <div className="container mega__inner">
                <div className="mega__heading">
                  <p className="mega__intro">{group.intro}</p>
                  <Link href={group.href} className="mega__all" onClick={closeAll}>
                    {group.allLabel}
                  </Link>
                </div>
                <ul className="mega__list">
                  {group.items.map((it) => (
                    <li key={it.href}>
                      <Link
                        href={it.href}
                        className="mega__item"
                        aria-current={isActive(it.href) ? "page" : undefined}
                        onClick={closeAll}
                      >
                        <span className="mega__text">
                          <span className="mega__title">{it.title}</span>
                          <span className="mega__summary">{it.summary}</span>
                        </span>
                        <ArrowIcon className="mega__arrow" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}

        {/* Search */}
        <div id="search-panel" className="search-panel" hidden={panel !== "search"}>
          <div className="container">
            <form className="search-form" role="search" onSubmit={onSearchSubmit}>
              <label htmlFor="site-search" className="sr-only">
                {nav.searchLabel}
              </label>
              <SearchIcon className="search-form__icon" />
              <input
                ref={searchInputRef}
                id="site-search"
                type="search"
                autoComplete="off"
                placeholder={nav.searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="button" className="icon-btn search-form__close" aria-label={nav.searchClose} onClick={closeAll}>
                <CloseIcon />
              </button>
            </form>

            <div className="search-results" aria-live="polite">
              {query.trim() === "" ? (
                <p className="search-results__hint">{nav.searchHint}</p>
              ) : resultGroups.length === 0 ? (
                <p className="search-results__hint">{nav.noResults.replace("{q}", query.trim())}</p>
              ) : (
                resultGroups.map((g) => (
                  <div key={g.kind} className="search-results__group">
                    <h2 className="search-results__label">{g.label}</h2>
                    <ul>
                      {g.items.map((r) => (
                        <li key={`${r.kind}-${r.href}-${r.title}`}>
                          <Link href={r.href} className="search-result" onClick={closeAll}>
                            {r.number ? <span className="search-result__num">{r.number}</span> : null}
                            <span>
                              <span className="search-result__title">{r.title}</span>
                              <span className="search-result__meta">{r.meta}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <div id="mobile-menu" className="drawer" hidden={panel !== "menu"}>
          <nav
            className="container"
            aria-label="Mobile"
            onClick={(e) => {
              // Close the menu even when the link points to the page we're already on.
              if ((e.target as HTMLElement).closest("a")) closeAll();
            }}
          >
            <ul className="drawer__list">
              <li>
                <Link href={`/${locale}/about`} className="drawer__link" aria-current={isActive(`/${locale}/about`) ? "page" : undefined}>
                  {nav.about}
                  <ArrowIcon className="drawer__arrow" />
                </Link>
              </li>
              {menus.map((group) => {
                const open = mobileOpen === group.key;
                return (
                  <li key={group.key}>
                    <button
                      type="button"
                      className="drawer__link drawer__trigger"
                      aria-expanded={open}
                      aria-controls={`mobile-${group.key}`}
                      onClick={() => setMobileOpen(open ? null : group.key)}
                    >
                      {group.label}
                      <ChevronIcon className="chev" />
                    </button>
                    <ul id={`mobile-${group.key}`} className="drawer__sub" hidden={!open}>
                      {group.items.map((it) => (
                        <li key={it.href}>
                          <Link href={it.href} aria-current={isActive(it.href) ? "page" : undefined}>
                            <span className="drawer__sub-copy">
                              <span className="drawer__sub-title">{it.title}</span>
                              <span className="drawer__sub-summary">{it.mobileSummary}</span>
                            </span>
                            <ArrowIcon className="drawer__arrow" />
                          </Link>
                        </li>
                      ))}
                      <li>
                        <Link href={group.href} className="drawer__all">
                          {group.allLabel}
                        </Link>
                      </li>
                    </ul>
                  </li>
                );
              })}
            </ul>

            <AccountLinks locale={locale} labels={nav} variant="mobile" />

            <ul className="social social--drawer" aria-label="Nomina social media">
              {site.social.map((sm) => (
                <li key={sm.key}>
                  <a
                    href={sm.href}
                    className="social__link"
                    aria-label={sm.label}
                    {...(sm.key === "email" ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                  >
                    <SocialIcon name={sm.key} />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      {/* Dims the page while a dropdown or search is open; clicking it closes them */}
      <div className="header-scrim" hidden={panel === "none" || panel === "menu"} onClick={closeAll} aria-hidden="true" />
    </>
  );
}
