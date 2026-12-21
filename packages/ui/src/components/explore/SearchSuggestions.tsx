import type { CSSProperties, ReactNode } from "react";
import { uiT, useUiTranslation, type Locale } from "../../i18n/i18n";
import { Link } from "../core/link";
import { around } from "./around";
import { NativeNameText, type NativeName } from "../core/nativeName";
import styles from "./SearchSuggestions.module.css";

/** One thing the typed words could mean. */
export interface Suggestion {
  /** English key, unique in its group */
  id: string;
  label: ReactNode;
  /** The label's language, when it isn't the page's */
  lang?: string;
  /** Set in the display face — a recipe's name */
  title?: boolean;
  /** A recipe's own name, after the label: « 비빔밥 · bibimbap » — give it only when it differs */
  native?: NativeName;
  /** A green « avec » (“with”) before the label: picking it requires the term */
  withPrefix?: boolean;
  /** Where it belongs, after the label (« Thaïlande », « Asie ») */
  sub?: ReactNode;
  /** What picking it would show */
  count?: number;
  /**
   * Where picking it leads — the search with that filter ticked, a recipe's page: the line is a
   * link a crawler and a new tab follow. `onPick` runs first (a host that follows links in memory
   * calls `preventDefault()`); without `href` the line is a button that only runs `onPick`.
   */
  href?: string;
  onPick?: () => void;
  /**
   * A second way to pick it, as a small red pill — « sans » to rule an ingredient out, a link
   * with `href` like the line. `ariaLabel` begins with `label` (« sans porc »), so a reader
   * piloting by voice says what they see.
   */
  alt?: { label: string; ariaLabel: string; href?: string; onPick?: () => void };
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
 * click, with what it would show. A line keeps the words as they are, to search the whole text;
 * `filters` closes the list with a way to the full search and its filters — the only line when
 * nothing is typed yet. Laid under the field by its host (`position: absolute` on a positioned
 * parent).
 * @startingPoint section="Explore" subtitle="Suggestions under a search field: filters to pick as you type" viewport="560x420"
 */
export interface SearchSuggestionsProps {
  groups: SuggestionGroup[];
  /** The words typed — the last line offers to search them as they are */
  query: string;
  /** Searches the words as they are (Enter does it too, on the field) */
  onFree?: () => void;
  /** Where searching the words as they are leads — the line is then a link, `onFree` run first */
  freeHref?: string;
  /**
   * A last line to the full search, with its filters — default label « Recherche avancée »
   * (`searchSuggestions.filters`); a link with `href`, `onOpen` run first
   */
  filters?: { label?: string; href?: string; onOpen?: () => void };
  /** The list's accessible name — default « Suggestions » (`searchSuggestions.label`) */
  label?: string;
  /**
   * Gives the focus back to the field: ArrowUp from the first line, or Escape. Inside the list
   * the arrows go from line to line (Home and End to either end) — links and buttons alike; the
   * host's field sends ArrowDown to the first line (`SUGGESTION_LINES` finds it) and announces
   * `summarizeSuggestions()` in a live region.
   */
  onBack?: () => void;
  id?: string;
  className?: string;
  style?: CSSProperties;
}

export function SearchSuggestions({
  groups,
  query,
  onFree,
  freeHref,
  filters,
  label,
  onBack,
  id,
  className,
  style,
}: SearchSuggestionsProps) {
  const { t } = useUiTranslation();
  // « avec » set apart in green, wherever the language puts it around the term.
  const [withBefore, withAfter] = around(t, "searchSuggestions.with", "label");
  const shown = groups.filter((g) => g.items.length > 0);
  const free = query.trim().length > 0;
  if (!shown.length && !free && !filters) return null;
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the arrows go from line to line among the region's buttons
    <div
      id={id}
      role="region"
      aria-label={label ?? t("searchSuggestions.label")}
      className={[styles.root, className].filter(Boolean).join(" ")}
      style={style}
      onKeyDown={(e) => {
        const lines = [...e.currentTarget.querySelectorAll<HTMLElement>(SUGGESTION_LINES)];
        const at = lines.indexOf(document.activeElement as HTMLElement);
        const go = (i: number) => lines[i]?.focus();
        if (e.key === "ArrowDown") go(Math.min(at + 1, lines.length - 1));
        else if (e.key === "ArrowUp") {
          if (at <= 0) onBack?.();
          else go(at - 1);
        } else if (e.key === "Home") go(0);
        else if (e.key === "End") go(lines.length - 1);
        else if (e.key === "Escape" && onBack) onBack();
        else return;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {shown.map((g) => (
        <div key={g.id} role="group" aria-label={g.title} className={styles.group}>
          <div className={styles.title} aria-hidden="true">
            {g.title}
          </div>
          {g.items.map((it) => (
            <div key={it.id} className={styles.line}>
              <Line className={styles.pick} href={it.href} onClick={it.onPick}>
                {it.withPrefix && withBefore && <span className={styles.with}>{withBefore}</span>}
                <span lang={it.lang} className={it.title ? styles.recipe : undefined}>
                  {it.label}
                </span>
                {it.native && (
                  <span className={styles.native}>
                    <NativeNameText native={it.native} />
                  </span>
                )}
                {it.withPrefix && withAfter && <span className={styles.with}>{withAfter}</span>}
                {it.sub && <span className={styles.sub}>{it.sub}</span>}
                {it.count !== undefined && <span className={styles.count}>{it.count}</span>}
              </Line>
              {it.alt && (
                <Line
                  className={styles.alt}
                  href={it.alt.href}
                  aria-label={it.alt.ariaLabel}
                  onClick={it.alt.onPick}
                >
                  {it.alt.label}
                </Line>
              )}
            </div>
          ))}
        </div>
      ))}
      {free && (
        <Line className={styles.free} href={freeHref} onClick={onFree}>
          {/* Tabler's search */}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" />
            <path d="M21 21l-6 -6" />
          </svg>
          <span>{t("searchSuggestions.free", { query: query.trim() })}</span>
          <span className={styles.key} aria-hidden="true">
            {t("searchSuggestions.enter")}
          </span>
        </Line>
      )}
      {filters && (
        <Line className={styles.free} href={filters.href} onClick={filters.onOpen}>
          {/* Tabler's adjustments-horizontal */}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
            <path d="M4 6l8 0" />
            <path d="M16 6l4 0" />
            <path d="M6 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
            <path d="M4 12l2 0" />
            <path d="M10 12l10 0" />
            <path d="M15 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
            <path d="M4 18l11 0" />
            <path d="M19 18l1 0" />
          </svg>
          <span>{filters.label ?? t("searchSuggestions.filters")}</span>
          {/* Tabler's arrow-right */}
          <svg className={styles.arrow} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12l14 0" />
            <path d="M13 18l6 -6" />
            <path d="M13 6l6 6" />
          </svg>
        </Line>
      )}
    </div>
  );
}

/** What the arrows go through: every line of the list, links and buttons alike. */
export const SUGGESTION_LINES = "a[href], button";

/** A line: a link where it leads somewhere, a button where it only acts. */
function Line({
  href,
  onClick,
  className,
  children,
  "aria-label": ariaLabel,
}: {
  href?: string;
  onClick?: () => void;
  className: string;
  children: ReactNode;
  "aria-label"?: string;
}) {
  return href ? (
    <Link className={className} href={href} onClick={onClick} aria-label={ariaLabel}>
      {children}
    </Link>
  ) : (
    <button type="button" className={className} onClick={onClick} aria-label={ariaLabel}>
      {children}
    </button>
  );
}

/**
 * What a live region says when the suggestions change, in the reader's locale (French by
 * default): « 4 suggestions sous le champ, flèche bas pour les parcourir. » — the count only names
 * the filters offered, not the closing lines.
 */
export function summarizeSuggestions(groups: SuggestionGroup[], locale: Locale = "fr"): string {
  const t = uiT(locale);
  const n = groups.reduce((sum, g) => sum + g.items.length, 0);
  if (n === 0) return t("searchSuggestions.none");
  return t("searchSuggestions.summary", { count: n });
}
