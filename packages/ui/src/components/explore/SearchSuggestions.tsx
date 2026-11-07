import type { CSSProperties, ReactNode } from "react";
import styles from "./SearchSuggestions.module.css";

/** One thing the typed words could mean. */
export interface Suggestion {
  /** English key, unique in its group */
  id: string;
  label: ReactNode;
  /** The label's language, when it isn't French */
  lang?: string;
  /** Set in the display face — a recipe's name */
  title?: boolean;
  /** A green « avec » before the label: picking it requires the term */
  withPrefix?: boolean;
  /** Where it belongs, after the label (« Thaïlande », « Asie ») */
  sub?: ReactNode;
  /** What picking it would show */
  count?: number;
  onPick: () => void;
  /** A second way to pick it, as a small red pill — « sans » to rule an ingredient out */
  alt?: { label: string; ariaLabel: string; onPick: () => void };
}

/** Suggestions of one kind, under a small capitals title. */
export interface SuggestionGroup {
  id: string;
  title: string;
  items: Suggestion[];
}

/**
 * What the words typed in a search field could mean, as you type: an ingredient (« avec », or
 * « sans » in a red pill), a protein, a place, a course, a recipe — each a filter in one
 * click, with what it would show. The last line keeps the words as they are, to search the
 * whole text. Laid under the field by its host (`position: absolute` on a positioned parent).
 * @startingPoint section="Explore" subtitle="Suggestions under a search field: filters to pick as you type" viewport="560x420"
 */
export interface SearchSuggestionsProps {
  groups: SuggestionGroup[];
  /** The words typed — the last line offers to search them as they are */
  query: string;
  /** Searches the words as they are (Enter does it too, on the field) */
  onFree: () => void;
  /** The list's accessible name — default « Suggestions » */
  label?: string;
  id?: string;
  className?: string;
  style?: CSSProperties;
}

export function SearchSuggestions({
  groups,
  query,
  onFree,
  label = "Suggestions",
  id,
  className,
  style,
}: SearchSuggestionsProps) {
  const shown = groups.filter((g) => g.items.length > 0);
  if (!shown.length) return null;
  return (
    <div
      id={id}
      role="region"
      aria-label={label}
      className={[styles.root, className].filter(Boolean).join(" ")}
      style={style}
    >
      {shown.map((g) => (
        <div key={g.id} role="group" aria-label={g.title} className={styles.group}>
          <div className={styles.title} aria-hidden="true">
            {g.title}
          </div>
          {g.items.map((it) => (
            <div key={it.id} className={styles.line}>
              <button type="button" className={styles.pick} onClick={it.onPick}>
                {it.withPrefix && <span className={styles.with}>avec </span>}
                <span lang={it.lang} className={it.title ? styles.recipe : undefined}>
                  {it.label}
                </span>
                {it.sub && <span className={styles.sub}>{it.sub}</span>}
                {it.count !== undefined && <span className={styles.count}>{it.count}</span>}
              </button>
              {it.alt && (
                <button
                  type="button"
                  className={styles.alt}
                  aria-label={it.alt.ariaLabel}
                  onClick={it.alt.onPick}
                >
                  {it.alt.label}
                </button>
              )}
            </div>
          ))}
        </div>
      ))}
      <button type="button" className={styles.free} onClick={onFree}>
        {/* Tabler's search */}
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" />
          <path d="M21 21l-6 -6" />
        </svg>
        <span>Chercher « {query.trim()} » dans tout le texte</span>
        <span className={styles.key} aria-hidden="true">
          Entrée
        </span>
      </button>
    </div>
  );
}
