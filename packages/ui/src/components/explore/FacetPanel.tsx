import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { useUiTranslation } from "../../i18n/i18n";
import styles from "./FacetPanel.module.css";

/**
 * One facet of the search column: its title in small capitals, folded or open, and what to
 * tick inside (`FacetOptions`, `FacetTree`, or anything the facet needs — an ingredient field,
 * a map). Once something is ticked, an « Effacer » link empties this facet alone, and a folded
 * panel shows how many values it holds in a small ink badge, so a choice is never out of
 * sight.
 * @startingPoint section="Explore" subtitle="A foldable facet of the search column, with its own « Effacer »" viewport="360x320"
 */
export interface FacetPanelProps {
  /** The facet's name — written in small capitals */
  title: string;
  /** Values ticked in this facet: badge when folded, « Effacer » when above 0 */
  selected?: number;
  /** Open — controlled; otherwise held inside from `defaultOpen` */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Empties this facet; without it, no « Effacer » */
  onClear?: () => void;
  /** The link's accessible name — default « Effacer « title » » (`facetPanel.clearLabel`) */
  clearLabel?: string;
  /** Heading level of the title (default 3) */
  level?: 2 | 3 | 4;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function FacetPanel({
  title,
  selected = 0,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onClear,
  clearLabel,
  level = 3,
  children,
  className,
  style,
}: FacetPanelProps) {
  const { t } = useUiTranslation();
  const [own, setOwn] = useState(defaultOpen);
  const open = openProp ?? own;
  const body = useId();
  const H = `h${level}` as const;
  const clear = selected > 0 && onClear;
  const flip = () => {
    if (openProp === undefined) setOwn(!open);
    onOpenChange?.(!open);
  };

  return (
    <section className={[styles.panel, className].filter(Boolean).join(" ")} style={style}>
      <H className={styles.heading}>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls={body}
          onClick={flip}
        >
          <span className={styles.title}>{title}</span>
          {!open && selected > 0 && (
            <span className={styles.badge}>
              <span aria-hidden="true">{selected}</span>
              <span className={styles.sr}>, {t("facetPanel.chosen", { count: selected })}</span>
            </span>
          )}
          {clear && <span className={styles.room} aria-hidden="true" />}
          {/* Tabler's chevron-down */}
          <svg
            className={styles.chevron}
            viewBox="0 0 24 24"
            aria-hidden="true"
            data-open={open || undefined}
          >
            <path d="M6 9l6 6l6 -6" />
          </svg>
        </button>
        {clear && (
          <button
            type="button"
            className={styles.clear}
            aria-label={clearLabel ?? t("facetPanel.clearLabel", { title })}
            onClick={onClear}
          >
            {t("facetPanel.clear")}
          </button>
        )}
      </H>
      <div id={body} className={styles.body} hidden={!open}>
        {open && children}
      </div>
    </section>
  );
}
