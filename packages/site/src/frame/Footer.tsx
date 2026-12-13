import { useSiteTranslation } from "../i18n";
import s from "./frame.module.css";

/** The footer's copyright — a sign and a year, the same in every language. */
const COPYRIGHT = "© 2026";

/** The footer every page ends on: the name, the journal's line, the copyright. */
export function Footer() {
  const { t } = useSiteTranslation();
  return (
    <footer className={s.footer}>
      <div className={`${s.container} ${s.footerBar}`}>
        <span className={s.footerName}>Atlas Gourmand</span>
        <span className={s.footerLine}>{t("footer.line")}</span>
        <span className={s.footerCopy}>{COPYRIGHT}</span>
      </div>
    </footer>
  );
}
