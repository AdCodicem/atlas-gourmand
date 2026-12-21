import { Link } from "@atlas-gourmand/ui";
import { useSiteTranslation } from "../i18n";
import { useHrefOf } from "./Header";
import s from "./frame.module.css";

/** The footer's copyright — a sign and a year, the same in every language. */
const COPYRIGHT = "© 2026";

export interface FooterProps {
  /** Links the legal notice — the site has one, the mockup doesn't */
  legal?: boolean;
  /** Links the privacy page, beside the legal notice — the site's */
  privacy?: boolean;
}

/**
 * The footer every page ends on: the name, the journal's line, the legal notice and the privacy
 * page, the copyright.
 */
export function Footer({ legal, privacy }: FooterProps) {
  const { t, lang } = useSiteTranslation();
  const hrefIn = useHrefOf();
  return (
    <footer className={s.footer}>
      <div className={`${s.container} ${s.footerBar}`}>
        <span className={s.footerName}>Atlas Gourmand</span>
        <span className={s.footerLine}>{t("footer.line")}</span>
        {legal && (
          <Link className={s.footerLegal} href={hrefIn({ screen: "legal" }, lang)}>
            {t("footer.legal")}
          </Link>
        )}
        {privacy && (
          <Link className={s.footerLegal} href={hrefIn({ screen: "privacy" }, lang)}>
            {t("footer.privacy")}
          </Link>
        )}
        <span className={s.footerCopy}>{COPYRIGHT}</span>
      </div>
    </footer>
  );
}
