import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { formatDate } from "@/i18n/config";
import { publicationTypeInfo, type Publication } from "@/content/publications";
import { getThemeByNumber } from "@/content/themes";
import { photoUrl, themePhoto } from "@/content/photos";
import { Photo } from "./Photo";

type Props = {
  items: Publication[];
  locale: Locale;
  themeLabel: string;
  byLabel: string;
};

/** A readable, date-sorted list of publication summaries. */
export function PublicationRows({ items, locale, themeLabel, byLabel }: Props) {
  return (
    <ul className="insight-list">
      {items.map((p) => {
        const theme = getThemeByNumber(p.theme);
        const photo = themePhoto[p.theme];
        const type = publicationTypeInfo(p.type);
        const href = p.href ?? `/${locale}/publications/${type.slug}/${p.slug ?? p.id}`;
        return (
          <li key={p.id} id={p.id} className="insight">
            <Photo
              className="insight__photo"
              src={p.image ?? photoUrl(photo, 640)}
              alt=""
              position={p.image ? undefined : photo.position}
            />
            <div className="insight__body">
              <p className="insight__meta">
                <Link href={`/${locale}/publications/${type.slug}`} className="insight__type">
                  {type.singular[locale]}
                </Link>
                <time dateTime={p.date}>{formatDate(p.date, locale)}</time>
              </p>
              <h3 className="insight__title">
                <Link href={href}>{p.title[locale]}</Link>
              </h3>
              {p.excerpt ? <p className="insight__excerpt">{p.excerpt[locale]}</p> : null}
              {p.author ? (
                <p className="insight__author">
                  {byLabel} {p.author}
                </p>
              ) : null}
              {theme ? (
                <p className="insight__theme">
                  <span className="sr-only">{themeLabel}: </span>
                  <Link href={`/${locale}/themes/${theme.slug}`}>
                    <span className="insight__theme-num" aria-hidden="true">{theme.number}</span>
                    {theme.title[locale]}
                  </Link>
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
