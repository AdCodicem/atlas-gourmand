import { useSiteTranslation } from "../i18n";
import s from "./frame.module.css";

/** The page's heading takes the focus, so a keyboard or a screen reader starts from it. */
export function focusHeading(root: ParentNode | null | undefined): void {
  const h1 = root?.querySelector<HTMLElement>("h1");
  if (!h1) return;
  if (!h1.hasAttribute("tabindex")) h1.tabIndex = -1;
  h1.focus({ preventScroll: true });
}

/**
 * « Aller au contenu », the keyboard's first stop: out of sight until it has the focus, it goes
 * straight to the page's heading, past the menu. `main` is where that heading is looked for.
 */
export function SkipLink({ main }: { main: () => ParentNode | null | undefined }) {
  const { t } = useSiteTranslation();
  return (
    <a
      className={s.skipLink}
      href="#contenu"
      onClick={(e) => {
        e.preventDefault();
        focusHeading(main());
      }}
    >
      {t("skipLink")}
    </a>
  );
}
