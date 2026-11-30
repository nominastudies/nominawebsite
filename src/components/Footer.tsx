import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { site } from "@/content/site";
import { Mark } from "./Mark";
import { SocialIcon } from "./Icons";

type FooterProps = {
  locale: Locale;
  dict: Dictionary;
};

export function Footer({ locale, dict }: FooterProps) {
  const year = new Date().getFullYear();
  const f = dict.footer;

  return (
    <footer className="site-footer">
      <div className="container site-footer__top">
        <div className="site-footer__brand">
          <Link href={`/${locale}`} className="brand brand--footer">
            <Mark className="brand__mark" />
            <span className="brand__name">Nomina</span>
          </Link>
          <p className="site-footer__about site-footer__about--intro">{f.about}</p>
          <p className="site-footer__about site-footer__about--continuation">{f.callToAction}</p>
          <a
            href="https://bit.ly/nominadiscussion"
            className="btn btn--brass site-footer__discussion"
            target="_blank"
            rel="noopener noreferrer"
          >
            {f.joinConversation}
          </a>
        </div>

        <div className="site-footer__follow">
          <div>
            <p className="site-footer__heading">{f.follow}</p>
            <ul className="footer-social">
              {site.social.map((s) => (
                <li key={s.key}>
                  <a
                    href={s.href}
                    className="footer-social__link"
                    aria-label={s.label}
                    title={s.label}
                    {...(s.key === "email" ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                  >
                    <SocialIcon name={s.key} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="site-footer__base">
        <div className="container site-footer__base-inner">
          <p>
            © {year} Nomina. {f.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
