import type { CSSProperties, ReactNode } from "react";
import { useUiTranslation } from "../../i18n/i18n";
import styles from "./ActiveFilters.module.css";

/** One ticked value, as a tag that can be removed. */
export interface ActiveFilter {
  /** English key, unique in its group */
  id: string;
  /** Displayed text — it stands alone, out of its facet: « Corée du Sud, sans région précise » */
  label: string;
  /** `with`: green (an ingredient required), `without`: red (an ingredient excluded) */
  tone?: "with" | "without";
  onRemove: () => void;
}

/** The ticked values of one facet. */
export interface ActiveFilterGroup {
  /** English key — the facet id */
  id: string;
  /** The facet's name, for the group's accessible name */
  label: string;
  /** How the facet combines its values: `or` (default) writes « OU » between them, `and` « ET » */
  join?: "and" | "or";
  filters: ActiveFilter[];
}

/**
 * What the search keeps, above the results: one tag per ticked value, grouped by facet and
 * joined by the logic that binds them — « OU » inside a facet that widens, « ET » inside one
 * that narrows (the diet, the ingredients) — the groups set apart by a rule, since across
 * facets it is always « ET ». Each tag removes its value; « Tout effacer » empties the lot.
 * `end` takes what closes the line on a phone — the count of results.
 * @startingPoint section="Explore" subtitle="Active filters as tags, grouped by facet with ET / OU" viewport="720x160"
 */
export interface ActiveFiltersProps {
  groups: ActiveFilterGroup[];
  onClearAll: () => void;
  /** At the end of the line, pushed right */
  end?: ReactNode;
  /** The whole block's accessible name — default « Filtres actifs » (`activeFilters.label`) */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

export function ActiveFilters({
  groups,
  onClearAll,
  end,
  label,
  className,
  style,
}: ActiveFiltersProps) {
  const { t } = useUiTranslation();
  const shown = groups.filter((g) => g.filters.length > 0);
  if (!shown.length) return null;
  return (
    <div
      role="group"
      aria-label={label ?? t("activeFilters.label")}
      className={[styles.root, className].filter(Boolean).join(" ")}
      style={style}
    >
      {shown.map((g, gi) => (
        <span
          key={g.id}
          role="group"
          aria-label={g.label}
          className={styles.group}
          data-last={gi === shown.length - 1 || undefined}
        >
          {g.filters.map((f, i) => (
            <span key={f.id} className={styles.item}>
              {i > 0 && (
                <span className={styles.join}>
                  {t(g.join === "and" ? "activeFilters.and" : "activeFilters.or")}
                </span>
              )}
              <span className={styles.tag} data-tone={f.tone}>
                {f.label}
                <button
                  type="button"
                  className={styles.remove}
                  aria-label={t("activeFilters.remove", { label: f.label })}
                  onClick={f.onRemove}
                >
                  {/* Tabler's x */}
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M18 6l-12 12" />
                    <path d="M6 6l12 12" />
                  </svg>
                </button>
              </span>
            </span>
          ))}
        </span>
      ))}
      <button type="button" className={styles.clear} onClick={onClearAll}>
        {t("activeFilters.clearAll")}
      </button>
      {end != null && <span className={styles.end}>{end}</span>}
    </div>
  );
}
