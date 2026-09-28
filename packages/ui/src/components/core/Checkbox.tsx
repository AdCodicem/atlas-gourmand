import type { CSSProperties, ChangeEventHandler, ReactNode } from "react";
import styles from "./Checkbox.module.css";

/** Checkbox — "customs" green check mark. strikeWhenChecked strikes the text through (shopping list). */
export interface CheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  /** Strikes the label through once checked (shopping list) */
  strikeWhenChecked?: boolean;
  /** Accessible label when the box shows no text */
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
