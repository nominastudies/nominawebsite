import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { formatDate } from "@/i18n/config";
import { publicationTypeInfo, type Publication } from "@/content/publications";
import { photoUrl, themePhoto } from "@/content/photos";
import { Photo } from "./Photo";

type Props = {
  items: Publication[];
  locale: Locale;
  layout?: "grid" | "news";
};

/** Publication listing cards with the same overlay content as the home carousel. */
export function PublicationsFeature({ items, locale, layout = "grid" }: Props) {
  const gridClasses = [
    "publication-listing-grid",
    layout === "news" ? "publication-listing-grid--news" : "",
    layout === "news" && items.length === 1 ? "publication-listing-grid--news-single" : "",
    layout === "news" && items.length === 2 ? "publication-listing-grid--news-pair" : "",
    layout === "news" && items.length === 3 ? "publication-listing-grid--news-trio" : "",
    layout === "news" && items.length === 4 ? "publication-listing-grid--news-four" : "",
  ].filter(Boolean).join(" ");

  return (
    <div className={gridClasses}>
      {items.map((publication, index) => {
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
          <article
            className={`publication-card publication-listing-card${layout === "news" && index === 0 ? " publication-listing-card--featured" : ""}`}
            key={publication.id}
          >
            <div className="publication-card__media">
              <Photo
                className="publication-card__photo"
                src={publication.image ?? photoUrl(photo, 720)}
                alt=""
                position={publication.image ? undefined : photo.position}
              />
              <Link className="publication-card__image-link" href={href} aria-label={title}>
                <span className="sr-only">{title}</span>
              </Link>
              <div className="publication-card__overlay">
                <p className="publication-card__meta">
                  <span className="publication-card__type">{type.singular[locale]}</span>
                  <time dateTime={publication.date}>{formatDate(publication.date, locale)}</time>
                </p>
                <div className="publication-card__content">
                  <h2 className="publication-card__title">
                    <Link href={href}>{title}</Link>
                  </h2>
                  {publication.excerpt ? (
                    <p className="publication-card__excerpt">{publication.excerpt[locale]}</p>
                  ) : null}
                  {publication.author ? (
                    <div className="publication-card__author">
                      <div className="publication-card__author-photo" aria-hidden="true">
                        {publication.authorPhoto ? (
                          <Photo src={publication.authorPhoto} alt="" />
                        ) : (
                          <span>{authorInitials || "N"}</span>
                        )}
                      </div>
                      <div>
                        <p className="publication-card__author-name">{publication.author}</p>
                        {publication.authorTitle ? (
                          <p className="publication-card__author-title">{publication.authorTitle}</p>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
