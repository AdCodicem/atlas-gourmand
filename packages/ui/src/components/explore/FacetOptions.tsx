import type { CSSProperties, ReactNode } from "react";
import { useUiTranslation } from "../../i18n/i18n";
import styles from "./facet.module.css";
import { BoxMark, Count, Fold, useSayResults } from "./fold";
import { holdStill } from "./holdStill";
import { InfoTip } from "./InfoTip";

/** A value of a facet, with what ticking it would show. */
export interface FacetOption {
  /** English key — what `selected` and `onToggle` speak */
  value: string;
  /** Displayed text */
  label: ReactNode;
  /** Items ticking it would show (`countValues`); at 0 the option folds away */
  count: number;
  /** Sign before the label — an icon at the pen line */
  icon?: ReactNode;
  /** Signs after the label, read by the label already (coins for a cost) */
  trailing?: ReactNode;
  /** A short explanation, behind a « (i) » beside the label */
  hint?: ReactNode;
  /** The label's language, when it isn't the page's */
  lang?: string;
}

/** Options under a small title of their own (« Allergies », « Au total »). */
export interface FacetOptionGroup {
  /** English key */
  id: string;
  /** Small capitals title — none for the facet's first, untitled group */
  title?: string;
  /** Sign before the title */
  icon?: ReactNode;
  /** Explanation behind a « (i) » after the title */
  hint?: ReactNode;
  options: FacetOption[];
}

/**
 * The values of one facet, ready to tick — checkboxes (several values ORed or ANDed) or pills
 * (a single choice, a ceiling: « < 45 min », « Au plus relevé »). Each value says how many
 * items it would show; **a value leading nowhere folds away** with the others' choices, never
 * greys out, and unfolds when it leads somewhere again — a ticked one stays ticked, hidden.
 * A group whose values all fold folds with them; when the whole facet has nothing left,
 * a sentence says so.
 *
 * The box just clicked stays where it is on screen while values above it fold.
 * @startingPoint section="Explore" subtitle="A facet's values: checkboxes or pills, with counts, folding at 0" viewport="360x420"
 */
export interface FacetOptionsProps {
  /** The facet's name, for the group's accessible name */
  label: string;
  /** `checks` (default) or `pills` */
  kind?: "checks" | "pills";
  /** The values — or `groups`, for values under titles */
  options?: FacetOption[];
  groups?: FacetOptionGroup[];
  /** Ticked values */
  selected: readonly string[];
  onToggle: (value: string) => void;
  /** How a count is read out — default « 3 résultats » (`fold.results`) */
  sayCount?: (n: number) => string;
  /** Said when every value has folded — default « Rien d'autre ici avec tes autres choix. » (`facetOptions.empty`) */
  emptyText?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function FacetOptions({
  label,
  kind = "checks",
  options,
  groups,
  selected,
  onToggle,
  sayCount: sayCountProp,
  emptyText,
  className,
  style,
}: FacetOptionsProps) {
  const { t } = useUiTranslation();
  const sayResults = useSayResults();
  const sayCount = sayCountProp ?? sayResults;
  const list: FacetOptionGroup[] = groups ?? [{ id: "all", options: options ?? [] }];
  const live = (g: FacetOptionGroup) => g.options.some((o) => o.count > 0);
  const empty = !list.some(live);
  const pick = (value: string) => (e: { currentTarget: HTMLElement }) => {
    holdStill(e.currentTarget.closest("label") ?? e.currentTarget);
    onToggle(value);
  };

  return (
    <div className={className} style={{ display: "flex", flexDirection: "column", ...style }}>
      {list.map((g) => (
        <Fold key={g.id} gone={!live(g)}>
          <div
            role="group"
            aria-label={g.title ? t("facetOptions.group", { label, title: g.title }) : label}
          >
            {g.title && (
              <div className={styles.groupTitle}>
                {g.icon && <span className={styles.sign}>{g.icon}</span>}
                <span>{g.title}</span>
                {g.hint && <InfoTip about={g.title}>{g.hint}</InfoTip>}
              </div>
            )}
            {kind === "pills" ? (
              <div className={styles.pills} style={{ paddingBottom: 4 }}>
                {g.options.map((o) => {
                  const gone = o.count === 0;
                  return (
                    <Fold key={o.value} gone={gone} axis="x">
                      <button
                        type="button"
                        className={styles.pill}
                        aria-pressed={selected.includes(o.value)}
                        disabled={gone}
                        lang={o.lang}
                        onClick={pick(o.value)}
                      >
                        {o.icon}
                        <span>{o.label}</span>
                        <Count n={o.count} say={sayCount} className={styles.count} />
                      </button>
                    </Fold>
                  );
                })}
              </div>
            ) : (
              g.options.map((o) => {
                const gone = o.count === 0;
                const on = selected.includes(o.value);
                return (
                  <Fold key={o.value} gone={gone}>
                    <label className={styles.row}>
                      <input
                        className={styles.input}
                        type="checkbox"
                        checked={on}
                        disabled={gone}
                        onChange={pick(o.value)}
                      />
                      <span
                        className={styles.box}
                        data-state={on ? "on" : "off"}
                        aria-hidden="true"
                      >
                        <BoxMark state={on ? "on" : "off"} />
                      </span>
                      {o.icon && (
                        <span className={styles.sign} aria-hidden="true">
                          {o.icon}
                        </span>
                      )}
                      <span className={styles.label}>
                        <span lang={o.lang}>{o.label}</span>
                        {o.hint && (
                          <InfoTip about={typeof o.label === "string" ? o.label : label}>
                            {o.hint}
                          </InfoTip>
                        )}
                      </span>
                      {o.trailing && (
                        <span className={styles.trailing} aria-hidden="true">
                          {o.trailing}
                        </span>
                      )}
                      <Count n={o.count} say={sayCount} />
                    </label>
                  </Fold>
                );
              })
            )}
          </div>
        </Fold>
      ))}
      {empty && <p className={styles.empty}>{emptyText ?? t("facetOptions.empty")}</p>}
    </div>
  );
}
