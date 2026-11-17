import type { ReactNode } from "react";
import { useUiTranslation } from "../../i18n/i18n";
import styles from "./facet.module.css";

/**
 * Folds its content away when `gone` — the track shrinks to 0 and the content fades — and
 * unfolds it the same way. `axis="x"` folds sideways, for what sits on a line (a pill).
 * What is folded is hidden from assistive technology; its controls must also be disabled by
 * the caller, so Tab doesn't land in them.
 */
export function Fold({
  gone,
  axis = "y",
  children,
}: {
  gone: boolean;
  axis?: "x" | "y";
  children: ReactNode;
}) {
  const Tag = axis === "x" ? "span" : "div";
  return (
    <Tag
      className={styles.fold}
      data-gone={gone || undefined}
      data-axis={axis}
      aria-hidden={gone || undefined}
    >
      <Tag className={styles.clip}>{children}</Tag>
    </Tag>
  );
}

/** The box's check and dash — Tabler's check, and a plain stroke for « partly ». */
export function BoxMark({ state }: { state: "on" | "some" | "off" }) {
  if (state === "off") return null;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={state === "on" ? "M5 12l5 5l10 -10" : "M6 12h12"} />
    </svg>
  );
}

/** The count, written short, read out whole: « 18 », heard « 18 recettes ». */
export function Count({
  n,
  say,
  className,
}: {
  n: number;
  say: (n: number) => string;
  className?: string;
}) {
  return (
    <span className={className ?? styles.count}>
      <span aria-hidden="true">{n}</span>
      <span className={styles.sr}>, {say(n)}</span>
    </span>
  );
}

/** The default reading of a count, in the language of the page: « 3 résultats », "3 results". */
export function useSayResults(): (n: number) => string {
  const { t } = useUiTranslation();
  return (n) => t("fold.results", { count: n });
}
