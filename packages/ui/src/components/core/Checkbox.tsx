import { useId } from "react";
import type { CSSProperties, ChangeEventHandler, ReactNode } from "react";
import styles from "./Checkbox.module.css";

/** Checkbox — "customs" green check mark. strikeWhenChecked strikes the text through (shopping list). */
export interface CheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  /** Can't be changed — the box keeps its state, faded */
  disabled?: boolean;
  /** Strikes the label through once checked (shopping list) */
  strikeWhenChecked?: boolean;
  /** Accessible label when the box shows no text */
  "aria-label"?: string;
  /** A line under the label, tied to the box by `aria-describedby` — never part of its name */
  hint?: ReactNode;
  children?: ReactNode;
  style?: CSSProperties;
}

export function Checkbox({
  checked,
  defaultChecked,
  onChange,
  disabled,
  strikeWhenChecked,
  "aria-label": ariaLabel,
  hint,
  children,
  style,
}: CheckboxProps) {
  const hintId = `${useId()}-hint`;
  const box = (
    <label
      className={`${styles.check}${strikeWhenChecked ? ` ${styles.struck}` : ""}`}
      style={hint ? undefined : style}
      data-disabled={disabled || undefined}
    >
      <input
        type="checkbox"
        checked={checked}
        defaultChecked={defaultChecked}
        onChange={onChange}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-describedby={hint ? hintId : undefined}
      />
      <span className={styles.box}>
        <svg viewBox="0 0 24 24">
          <path d="M5 12l5 5l10 -10" />
        </svg>
      </span>
      {children != null && <span className={styles.text}>{children}</span>}
    </label>
  );
  if (!hint) return box;
  return (
    <div className={styles.withHint} style={style}>
      {box}
      <span id={hintId} className={styles.hint}>
        {hint}
      </span>
    </div>
  );
}
