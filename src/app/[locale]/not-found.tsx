import Link from "next/link";

// Rendered inside the locale layout. Not-found pages don't receive params,
// so the message is shown in both languages.
export default function NotFound() {
  return (
    <section className="page-hero page-hero--plain">
      <div className="container page-hero__inner">
        <h1 className="page-hero__title">404</h1>
        <p className="page-hero__lead">
          Page not found. <span lang="id">Halaman tidak ditemukan.</span>
        </p>
        <p className="not-found__links">
          <Link href="/en" className="btn btn--brass">Home</Link>
          <Link href="/id" className="btn btn--outline-light" hrefLang="id">Beranda</Link>
        </p>
      </div>
    </section>
  );
}
