import Link from "next/link";
import { ArrowIcon } from "./Icons";

export type ExplorerTheme = {
  slug: string;
  title: string;
  summary: string;
  href: string;
};

/** A compact, accessible accordion overview of the home page themes. */
export function ThemeExplorer({ items, readMore }: { items: ExplorerTheme[]; readMore: string }) {
  return (
    <ul className="tx">
      {items.map((theme) => (
        <li key={theme.slug} className="tx__item">
          <details className="tx__details">
            <summary className="tx__trigger">
              <span className="tx__title">{theme.title}</span>
              <span className="tx__icon" aria-hidden="true" />
            </summary>
            <div className="tx__panel">
              <p className="tx__description">{theme.summary}</p>
              <Link href={theme.href} className="tx__link">
                {readMore}
                <ArrowIcon />
              </Link>
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
