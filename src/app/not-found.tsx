import Link from "next/link";

// Shown for URLs outside /en and /id. Bilingual because the language is unknown here.
export default function GlobalNotFound() {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <main className="not-found">
          <div className="container">
            <h1 className="page-hero__title">404</h1>
            <p className="not-found__text">
              Page not found. <span lang="id">Halaman tidak ditemukan.</span>
            </p>
            <p className="not-found__links">
              <Link href="/en" className="btn btn--brass">English</Link>
              <Link href="/id" className="btn btn--outline-light" hrefLang="id">Bahasa Indonesia</Link>
            </p>
          </div>
        </main>
      </body>
    </html>
  );
}
