import type { CSSProperties, ReactNode } from "react";
import { useUiTranslation } from "../../i18n/i18n";
import { Link } from "./link";
import styles from "./Breadcrumb.module.css";

/** One step of the trail. */
export interface Crumb {
  /** What the step is called (« Maghreb », « Maroc », « Tajine mrouzia ») */
  label: ReactNode;
  /** Its page — the last step, the page itself, takes none */
  href?: string;
  /** BCP 47 language of the label when it isn't the page's (« vi » for a dish's own name) */
  lang?: string;
}

/**
 * Where the page stands — zone › country › region › dish, or Encyclopédie › Ingrédients › sheet.
 * Small capitals in faded ink, a pen-line chevron between steps; every step but the last is a
 * link (drawn by the app's router, `LinkProvider`), the last is the page itself
 * (`aria-current="page"`). The same steps feed `breadcrumbJsonLd`, so what Google reads is what
 * the reader sees.
 * @startingPoint section="Core" subtitle="Trail of links from the place to the page" viewport="560x60"
 */
export interface BreadcrumbProps {
  /** The trail, from the widest to the page itself */
  items: Crumb[];
  /** The navigation's name — default « Fil d'Ariane », “Breadcrumb” in English (`breadcrumb.label`) */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

export function Breadcrumb({ items, label, className, style }: BreadcrumbProps) {
  const { t } = useUiTranslation();
  return (
    <nav
      aria-label={label ?? t("breadcrumb.label")}
      className={[styles.root, className].filter(Boolean).join(" ")}
      style={style}
    >
      <ol className={styles.list} role="list">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className={styles.item}>
              {item.href && !last ? (
                <Link className={styles.link} href={item.href} lang={item.lang}>
                  {item.label}
                </Link>
              ) : (
                <span
                  className={styles.here}
                  lang={item.lang}
                  aria-current={last ? "page" : undefined}
                >
                  {item.label}
                </span>
              )}
              {!last && (
                <svg className={styles.chevron} viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 6l6 6l-6 6" />
                </svg>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
