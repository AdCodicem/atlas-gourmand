import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { useUiTranslation } from "../../i18n/i18n";
import styles from "./facet.module.css";
import tree from "./FacetTree.module.css";
import { indexTree, toggleTreeValue, treeState, type TreeNode } from "./facets";
import { BoxMark, Count, Fold, useSayResults } from "./fold";
import { holdStill } from "./holdStill";

/** A value of a nested facet — a continent, a country, a region. */
export interface FacetTreeItem extends TreeNode {
  /** English key (`c:asia`, `k:VN`, `r:VN|hanoi`…) */
  value: string;
  label: ReactNode;
  /** Items ticking it would show; at 0 the row folds away */
  count: number;
  /** Sign before the label (a country's outline) */
  icon?: ReactNode;
  /** The label's language, when it isn't the page's */
  lang?: string;
  /**
   * A few words written beside the label, muted — the country an overseas region belongs to
   * (« Guadeloupe » France)
   */
  note?: string;
  children?: FacetTreeItem[];
}

/**
 * A facet whose values nest — continent › country › region. Ticking a value covers what is
 * under it; ticking every child of a value ticks the value instead; unticking a child of a
 * ticked value keeps its siblings (`toggleTreeValue`). A box reads ticked through an ancestor
 * and « partly » through a descendant. A row unfolds its children with a chevron, shown only
 * when at least one child leads somewhere; a row leading nowhere folds away, like a
 * `FacetOptions` value.
 *
 * A tree whose leaves don't cover their parent — a country with recipes in no region — gives
 * that rest a node of its own (« Sans région précise »).
 * @startingPoint section="Explore" subtitle="Nested facet values: continent › country › region" viewport="360x480"
 */
export interface FacetTreeProps {
  /** The facet's name, for the group's accessible name */
  label: string;
  items: FacetTreeItem[];
  /** Ticked values — as short as the boxes allow: a ticked country stands for its regions */
  selected: readonly string[];
  /** The selection after a tick */
  onChange: (selected: string[]) => void;
  /** Unfolded rows — controlled; otherwise held inside from `defaultExpanded` */
  expanded?: readonly string[];
  defaultExpanded?: readonly string[];
  onExpandedChange?: (expanded: string[]) => void;
  /** Text of the label as read out by the chevron (« Déplier Asie ») — default: the label itself */
  nameOf?: (item: FacetTreeItem) => string;
  /** How a count is read out — default « 3 résultats » (`fold.results`) */
  sayCount?: (n: number) => string;
  className?: string;
  style?: CSSProperties;
}

export function FacetTree({
  label,
  items,
  selected,
  onChange,
  expanded: expandedProp,
  defaultExpanded = [],
  onExpandedChange,
  nameOf = (it) => (typeof it.label === "string" ? it.label : it.value),
  sayCount: sayCountProp,
  className,
  style,
}: FacetTreeProps) {
  const { t } = useUiTranslation();
  const sayResults = useSayResults();
  const sayCount = sayCountProp ?? sayResults;
  const index = useMemo(() => indexTree(items), [items]);
  const [own, setOwn] = useState<readonly string[]>(defaultExpanded);
  const expanded = expandedProp ?? own;
  const flip = (v: string) => {
    const next = expanded.includes(v) ? expanded.filter((x) => x !== v) : [...expanded, v];
    if (expandedProp === undefined) setOwn(next);
    onExpandedChange?.(next);
  };

  const rows: ReactNode[] = [];
  const walk = (list: FacetTreeItem[], depth: number, hidden: boolean) => {
    for (const it of list) {
      const gone = hidden || it.count === 0;
      const state = treeState(index, selected, it.value);
      const live = (it.children ?? []).some((c) => c.count > 0);
      const open = live && expanded.includes(it.value);
      const name = nameOf(it);
      rows.push(
        <Fold key={it.value} gone={gone}>
          <div className={tree.line} style={{ paddingLeft: depth * 22 }}>
            {live ? (
              <button
                type="button"
                className={tree.chevron}
                aria-expanded={open}
                aria-label={t(open ? "facetTree.collapse" : "facetTree.expand", { name })}
                disabled={gone}
                onClick={() => flip(it.value)}
              >
                {/* Tabler's chevron-right, turned down when open */}
                <svg viewBox="0 0 24 24" aria-hidden="true" data-open={open || undefined}>
                  <path d="M9 6l6 6l-6 6" />
                </svg>
              </button>
            ) : (
              <span className={tree.spacer} aria-hidden="true" />
            )}
            <label className={styles.row}>
              <input
                className={styles.input}
                type="checkbox"
                checked={state === "on"}
                // A native box says « partly ticked » through its own property, not through ARIA.
                ref={(el) => {
                  if (el) el.indeterminate = state === "some";
                }}
                disabled={gone}
                onChange={(e) => {
                  holdStill(e.currentTarget.closest("label"));
                  onChange(toggleTreeValue(index, selected, it.value));
                }}
              />
              <span className={styles.box} data-state={state} aria-hidden="true">
                <BoxMark state={state} />
              </span>
              {it.icon && (
                <span className={`${styles.sign} ${tree.sign}`} aria-hidden="true">
                  {it.icon}
                </span>
              )}
              <span className={styles.label} lang={it.lang}>
                {it.label}
                {it.note && <span className={tree.note}> {it.note}</span>}
              </span>
              <Count n={it.count} say={sayCount} />
            </label>
          </div>
        </Fold>,
      );
      // folded children stay mounted, so that unfolding them animates
      if (it.children?.length && (open || expanded.includes(it.value)))
        walk(it.children, depth + 1, gone || !open);
    }
  };
  walk(items, 0, false);

  return (
    <div
      role="group"
      aria-label={label}
      className={className}
      style={{ display: "flex", flexDirection: "column", ...style }}
    >
      {rows}
    </div>
  );
}
