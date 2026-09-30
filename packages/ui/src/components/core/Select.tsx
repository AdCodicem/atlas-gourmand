import type { CSSProperties, ReactNode, SelectHTMLAttributes } from "react";
import field from "./field.module.css";
import styles from "./Select.module.css";

/** Native select in journal style (ink chevron drawn in CSS). */
export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "style"> {
  label?: string;
  /**
   * `value` is the English key, `label` the displayed text — a label never serves as a value.
   * `group` (displayed heading) gathers consecutive options under an `optgroup`.
   */
  options: Array<{ value: string; label: string; group?: string }>;
  /** Container style */
  style?: CSSProperties;
}

export function Select({ label, options = [], style, ...rest }: SelectProps) {
  // Consecutive options sharing a `group` go under one heading; the others stand alone.
  const items: ReactNode[] = [];
  for (let i = 0; i < options.length;) {
    const group = options[i].group;
    let j = i + 1;
    while (group && j < options.length && options[j].group === group) j++;
    const run = options.slice(i, j).map((o) => (
      <option key={o.value} value={o.value}>
        {o.label}
      </option>
    ));
    items.push(
      group ? (
        <optgroup key={`${group}-${i}`} label={group}>
          {run}
        </optgroup>
      ) : (
        run
      ),
    );
    i = j;
  }
  const sel = (
    <span className={styles.wrap}>
      <select className={styles.select} {...rest}>
        {items}
      </select>
    </span>
  );
  if (!label) return <span style={style}>{sel}</span>;
  return (
    <label className={field.field} style={style}>
      <span className={field.label}>{label}</span>
      {sel}
    </label>
  );
}
