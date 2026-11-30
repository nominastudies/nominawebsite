import type { ReactNode } from "react";
import type { Dictionary } from "@/i18n/dictionaries";

/** Consistent navy title block used at the top of inner pages. */
export function PageHero({
  title,
  lead,
  children,
  afterTitle,
}: {
  title: ReactNode;
  lead?: string;
  children?: ReactNode;
  afterTitle?: ReactNode;
}) {
  return (
    <section className="page-hero">
      <div className="container page-hero__inner">
        <div className="page-hero__text">
          {children}
          <h1 className="page-hero__title">{title}</h1>
          {afterTitle}
          {lead ? <p className="page-hero__lead">{lead}</p> : null}
        </div>
      </div>
    </section>
  );
}

/** Heading on the left, optional supporting text or link on the right. */
export function SectionHead({ title, aside, id }: { title: string; aside?: ReactNode; id?: string }) {
  return (
    <div className="section-head">
      <h2 className="h2" id={id}>{title}</h2>
      {aside ? <div className="section-head__aside">{aside}</div> : null}
    </div>
  );
}

/** A row of short titled statements with a brass rule on top. */
export function Columns({ items, count = 3 }: { items: { title: string; body: string }[]; count?: 3 | 4 }) {
  return (
    <ul className={`columns columns--${count}`}>
      {items.map((item) => (
        <li key={item.title} className="columns__item">
          <h3 className="columns__title">{item.title}</h3>
          <p className="columns__body">{item.body}</p>
        </li>
      ))}
    </ul>
  );
}

export function Approach({ dict, rule = false }: { dict: Dictionary; rule?: boolean }) {
  return (
    <section className={`section section--approach${rule ? " section--rule" : ""}`} aria-labelledby="approach-title">
      <div className="container">
        <SectionHead title={dict.approach.heading} id="approach-title" />
        <Columns items={dict.approach.items} />
      </div>
    </section>
  );
}

export function Partners({ dict, tone = "navy" }: { dict: Dictionary; tone?: "navy" | "light" }) {
  return (
    <section className={`section ${tone === "navy" ? "section--navy" : ""}`} aria-labelledby="partners-title">
      <div className="container">
        <SectionHead title={dict.partners.heading} id="partners-title" />
        <Columns items={dict.partners.items} count={4} />
      </div>
    </section>
  );
}

