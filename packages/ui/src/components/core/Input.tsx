import type { CSSProperties, InputHTMLAttributes, ReactNode } from "react";
import field from "./field.module.css";
import styles from "./Input.module.css";

/** Text field with an uppercase label, optional icon, hint. */
export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "style"> {
  /** Label above, rendered in letter-spaced capitals */
  label?: string;
  /** Help text below the field */
  hint?: string;
  /** Lucide icon shown on the left inside the field */
  icon?: ReactNode;
  /** Container style */
  style?: CSSProperties;
}

export function Input({ label, hint, icon, style, ...rest }: InputProps) {
  return (
    <label className={field.field} style={style}>
      {label && <span className={field.label}>{label}</span>}
      <span className={styles.wrap}>
        {icon}
        <input className={`${styles.input}${icon ? ` ${styles.withIcon}` : ""}`} {...rest} />
      </span>
      {hint && <span className={field.hint}>{hint}</span>}
    </label>
  );
}
