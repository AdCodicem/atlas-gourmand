import type { CSSProperties } from "react";
import { useUiTranslation } from "../../i18n/i18n";
import styles from "./BookmarkButton.module.css";

/**
 * The ribbon bookmark that keeps a recipe among the reader's favorites — on a card, over its
 * picture, or at the head of the recipe's page. A toggle (`aria-pressed`) whose name never changes:
 * « Garder en favori », pressed or not. The ribbon is Tabler's `bookmark`, filled in vermilion once
 * kept. `variant="page"` writes its name beside the ribbon.
 * @startingPoint section="Recipe" subtitle="Favorite bookmark" viewport="240x80"
 */
export interface BookmarkButtonProps {
  /** Kept among the favorites */
  pressed: boolean;
  onToggle: () => void;
  /** `card`: the ribbon alone, over a picture; `page`: the ribbon and its name */
  variant?: "card" | "page";
  className?: string;
  style?: CSSProperties;
}

export function BookmarkButton({
  pressed,
  onToggle,
  variant = "card",
  className,
  style,
}: BookmarkButtonProps) {
  const { t } = useUiTranslation();
  const label = t("bookmarkButton.label");
  return (
    <button
      type="button"
      className={[styles.bookmark, styles[variant], className].filter(Boolean).join(" ")}
      aria-pressed={pressed}
      aria-label={variant === "card" ? label : undefined}
      title={variant === "card" ? label : undefined}
      onClick={onToggle}
      style={style}
    >
      <svg viewBox="0 0 24 24" className={styles.ribbon} aria-hidden="true">
        <path d="M18 7v14l-6 -4l-6 4v-14a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4z" />
      </svg>
      {variant === "page" && <span>{label}</span>}
    </button>
  );
}
