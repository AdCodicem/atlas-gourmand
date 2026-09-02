import type { CSSProperties, ChangeEventHandler, ReactNode } from "react";
import styles from "./Checkbox.module.css";

/** Case à cocher — coche verte « douane ». strikeWhenChecked barre le texte (liste de courses). */
export interface CheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  /** Barre le libellé une fois coché (liste de courses) */
  strikeWhenChecked?: boolean;
  /** Libellé accessible quand la case n'affiche aucun texte */
  "aria-label"?: string;
  children?: ReactNode;
  style?: CSSProperties;
}

export function Checkbox({
  checked,
  defaultChecked,
  onChange,
  strikeWhenChecked,
  "aria-label": ariaLabel,
  children,
  style,
}: CheckboxProps) {
  return (
    <label
      className={`${styles.check}${strikeWhenChecked ? ` ${styles.struck}` : ""}`}
      style={style}
    >
      <input
        type="checkbox"
        checked={checked}
        defaultChecked={defaultChecked}
        onChange={onChange}
        aria-label={ariaLabel}
      />
      <span className={styles.box}>
        <svg viewBox="0 0 24 24">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </span>
      {children != null && <span className={styles.text}>{children}</span>}
    </label>
  );
}
