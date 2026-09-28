import type { CSSProperties, SelectHTMLAttributes } from "react";
import field from "./field.module.css";
import styles from "./Select.module.css";

/** Native select in journal style (ink chevron drawn in CSS). */
export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "style"> {
  label?: string;
  /** `value` is the English key, `label` the displayed text — a label never serves as a value */
  options: Array<{ value: string; label: string }>;
  /** Container style */
  style?: CSSProperties;
}

export function Select({ label, options = [], style, ...rest }: SelectProps) {
  const sel = (
    <span className={styles.wrap}>
      <select className={styles.select} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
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
