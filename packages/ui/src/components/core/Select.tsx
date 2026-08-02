import type { CSSProperties, SelectHTMLAttributes } from "react";
import field from "./field.module.css";
import styles from "./Select.module.css";

/** Select natif stylé carnet (chevron encre dessiné en CSS). */
export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "style"> {
  label?: string;
  /** Chaînes ou {value, label} */
  options: Array<string | { value: string; label: string }>;
  /** Style du conteneur */
  style?: CSSProperties;
}

export function Select({ label, options = [], style, ...rest }: SelectProps) {
  const sel = (
    <span className={styles.wrap}>
      <select className={styles.select} {...rest}>
        {options.map((o) => {
          const v = typeof o === "string" ? o : o.value;
          const t = typeof o === "string" ? o : o.label;
          return (
            <option key={v} value={v}>
              {t}
            </option>
          );
        })}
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
