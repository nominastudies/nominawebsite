import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Photo } from "@/components/Photo";
import { EditorialContentActions } from "@/components/PublicationActions";
import { getPublicationType } from "@/content/publications";
import { photoUrl, themePhoto } from "@/content/photos";
import { formatDate, isLocale } from "@/i18n/config";
import { getEditorialLabels } from "@/i18n/editorial-content";
import { createEditorialShareSummary } from "@/lib/editorial-share";
import { site } from "@/content/site";
import { getEditorialPublication, getEditorialPublications } from "@/lib/editorial-content";

type Params = Promise<{ locale: string; type: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale: localeParam, type, slug } = await params;
  if (!isLocale(localeParam) || !getPublicationType(type)) return {};
  const row = await getEditorialPublication(slug);
  if (!row || row.type !== getPublicationType(type)?.type) return {};
  const locale = localeParam;
  const title = row.seoTitle?.[locale] ?? row.title[locale];
  const description = row.seoDescription?.[locale] ?? row.excerpt?.[locale];
  const previewDescription = createEditorialShareSummary(row.excerpt?.[locale] ?? description ?? "");
  const photo = themePhoto[row.theme];
  const image = row.image ?? photoUrl(photo, 1600);
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/publications/${type}/${slug}`,
      languages: {
        en: `/en/publications/${type}/${slug}`,
        id: `/id/publications/${type}/${slug}`,
      },
    },
    openGraph: {
      type: "article",
      title,
      url: `/${locale}/publications/${type}/${slug}`,
      siteName: site.brandName,
      description: previewDescription,
      images: [{ url: image, alt: row.title[locale] }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: previewDescription,
      images: [image],
    },
  };
}

export default async function PublicationDetailPage({ params }: { params: Params }) {
  const { locale: localeParam, type, slug } = await params;
  if (!isLocale(localeParam)) notFound();
  const info = getPublicationType(type);
  if (!info) notFound();
  const [row, { items: publications }] = await Promise.all([
    getEditorialPublication(slug),
    getEditorialPublications(),
  ]);
  if (!row || row.type !== info.type) notFound();

  const locale = localeParam;
  const labels = getEditorialLabels(locale);
  const title = row.title[locale];
  const excerpt = row.excerpt?.[locale];
  const body = row.body?.[locale] ?? excerpt ?? "";
  const bodyHtml = row.bodyHtml?.[locale];
  const displayDate = formatDate(row.date, locale);
  const displayTime = row.publishedTime?.slice(0, 5);
  const displayDateTime = displayTime ? `${row.date}T${displayTime}:00+07:00` : row.date;
  const photo = themePhoto[row.theme];
  const image = row.image ?? photoUrl(photo, 1600);
  const sameTypePublications = publications.filter((publication) => publication.type === row.type);
  const currentIndex = sameTypePublications.findIndex((publication) => publication.id === row.id);
  const previousPublication = currentIndex >= 0 ? sameTypePublications[currentIndex + 1] : undefined;
  const nextPublication = currentIndex > 0 ? sameTypePublications[currentIndex - 1] : undefined;
  const authorInitials = row.author
    ?.split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <article className="editorial-detail editorial-detail--publication">
      <header className="editorial-detail__header">
        <div className="container editorial-detail__header-inner">
          <div className="editorial-detail__kicker">
            <span>{info.singular[locale]}</span>
          </div>
          <h1 className="editorial-detail__title">{title}</h1>
          {excerpt ? <p className="editorial-detail__standfirst">{excerpt}</p> : null}

          <div className="editorial-detail__byline">
            {row.author ? (
              <div className="editorial-detail__author">
                <div className="editorial-detail__avatar" aria-hidden={!row.authorPhoto}>
                  {row.authorPhoto ? (
                    <Photo src={row.authorPhoto} alt="" />
                  ) : (
                    <span>{authorInitials || "N"}</span>
                  )}
                </div>
                <div>
                  <p className="editorial-detail__author-name">{row.author}</p>
                  {row.authorTitle ? (
                    <p className="editorial-detail__author-title">{row.authorTitle}</p>
                  ) : null}
                </div>
              </div>
            ) : null}
            <dl className="editorial-detail__meta">
              <div>
                <dt>{labels.publicationDateLabel}</dt>
                <dd className="editorial-detail__publication-date">
                  <time dateTime={displayDateTime}>
                    {displayDate}{displayTime ? ` · ${displayTime} WIB` : ""}
                  </time>
                </dd>
              </div>
              {row.readingMinutes ? (
                <div>
                  <dt>{locale === "id" ? "Waktu baca" : "Reading time"}</dt>
                  <dd>{labels.readingTimeLabel.replace("{minutes}", String(row.readingMinutes))}</dd>
                </div>
              ) : null}
            </dl>
          </div>
        </div>
      </header>

      <div className="container editorial-detail__container">
        <figure className="editorial-detail__figure">
          <Photo className="editorial-detail__image" src={image} alt={title} position={row.image ? undefined : photo.position} />
        </figure>
        <EditorialContentActions
          entityType="publication"
          slug={row.slug ?? slug}
          title={title}
          content={bodyHtml ?? body}
          shareDescription={createEditorialShareSummary(excerpt ?? body)}
          locale={locale}
          labels={{
            likeButton: labels.likeButton,
            likedButton: labels.likedButton,
            likeAction: labels.likeAction,
            unlikeAction: labels.unlikeAction,
            likeCount: labels.likeCount,
            likeError: labels.likeError,
            viewCount: labels.viewCount,
            viewLoading: labels.viewLoading,
            viewError: labels.viewError,
            listen: labels.listen,
            pause: labels.pauseReading,
            resume: labels.resumeReading,
            audioUnavailable: labels.audioUnavailable,
            share: labels.sharePublication,
            shareShort: labels.shareButton,
            shareCopied: labels.sharePublicationCopied,
            shareError: labels.sharePublicationError,
          }}
        />
        {bodyHtml ? (
          <div className="editorial-detail__article">
            <div className="editorial-detail__body editorial-detail__body--rich" dangerouslySetInnerHTML={{ __html: bodyHtml }} />
          </div>
        ) : (
          <div className="editorial-detail__article">
            <div className="editorial-detail__body">{body}</div>
          </div>
        )}
        <div className="editorial-detail__footer">
          {row.authorBio ? <p className="editorial-detail__bio">{row.authorBio}</p> : null}
          {row.externalUrl ? (
            <a className="btn btn--navy editorial-detail__external" href={row.externalUrl} target="_blank" rel="noopener noreferrer">
              {locale === "id" ? "Baca sumber asli / PDF" : "Read original source / PDF"}
              <span aria-hidden="true">↗</span>
            </a>
          ) : null}
        </div>
        {previousPublication || nextPublication ? (
          <nav className="editorial-detail__pagination" aria-label={labels.publicationNavigation}>
            {previousPublication ? (
              <Link
                className="editorial-detail__pagination-link"
                href={`/${locale}/publications/${info.slug}/${previousPublication.slug ?? previousPublication.id}`}
              >
                <span>{labels.previousPublication} ←</span>
                <strong>{previousPublication.title[locale]}</strong>
              </Link>
            ) : <span className="editorial-detail__pagination-placeholder" aria-hidden="true" />}
            {nextPublication ? (
              <Link
                className="editorial-detail__pagination-link editorial-detail__pagination-link--next"
                href={`/${locale}/publications/${info.slug}/${nextPublication.slug ?? nextPublication.id}`}
              >
                <span>→ {labels.nextPublication}</span>
                <strong>{nextPublication.title[locale]}</strong>
              </Link>
            ) : <span className="editorial-detail__pagination-placeholder" aria-hidden="true" />}
          </nav>
        ) : null}
      </div>
    </article>
  );
}
