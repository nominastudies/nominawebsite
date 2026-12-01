import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { formatDate } from "@/i18n/config";
import { publicationTypeInfo, type Publication } from "@/content/publications";
import { photoUrl, themePhoto } from "@/content/photos";
import { Photo } from "./Photo";

type Props = {
  items: Publication[];
  locale: Locale;
};

/** Publication rows using the same responsive grid layout as event listings. */
export function PublicationsFeature({ items, locale }: Props) {
  return (
    <ul className="listing-row-list publication-list">
      {items.map((publication) => {
        const type = publicationTypeInfo(publication.type);
        const photo = themePhoto[publication.theme];
        const href =
          publication.href ??
          `/${locale}/publications/${type.slug}/${publication.slug ?? publication.id}`;
        const title = publication.title[locale];
        const authorInitials = publication.author
          ?.trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part[0])
          .join("")
          .toUpperCase();

        return (
          <li className="listing-row" key={publication.id}>
            <Link className="listing-row__image-link" href={href} aria-label={title}>
              <Photo
                className="listing-row__photo publication-list__photo"
                src={publication.image ?? photoUrl(photo, 720)}
                alt=""
                position={publication.image ? undefined : photo.position}
              />
              <span className="sr-only">{title}</span>
            </Link>
            <div className="listing-row__body">
              <p className="publication-list__meta">
                <Link href={`/${locale}/publications/${type.slug}`}>{type.singular[locale]}</Link>
                <time dateTime={publication.date}>{formatDate(publication.date, locale)}</time>
              </p>
              <h3 className="publication-list__title">
                <Link href={href}>{title}</Link>
              </h3>
              {publication.excerpt ? (
                <p className="publication-list__excerpt">{publication.excerpt[locale]}</p>
              ) : null}
              {publication.author ? (
                <div className="publication-list__author">
                  <div className="publication-list__author-photo" aria-hidden="true">
                    {publication.authorPhoto ? (
                      <Photo src={publication.authorPhoto} alt="" />
                    ) : (
                      <span>{authorInitials || "N"}</span>
                    )}
                  </div>
                  <div>
                    <p className="publication-list__author-name">{publication.author}</p>
                    {publication.authorTitle ? (
                      <p className="publication-list__author-title">{publication.authorTitle}</p>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
