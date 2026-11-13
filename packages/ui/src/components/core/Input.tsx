import { useEffect, useId } from "react";
import type { CSSProperties, InputHTMLAttributes, ReactNode } from "react";
import field from "./field.module.css";
import styles from "./Input.module.css";

/**
 * Text field with an uppercase label, optional icon, hint.
 *
 * A field always has a name: its `label`, or an `aria-label` / `aria-labelledby` when the
 * page shows none — a placeholder is never one (it vanishes as soon as the reader types).
 */
export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "style"> {
  /** Label above, rendered in letter-spaced capitals — without it, give an `aria-label` */
  label?: string;
  /** Help text below the field, tied to it by `aria-describedby` */
  hint?: string;
  /** Icon shown on the left inside the field */
  icon?: ReactNode;
  /** Container style */
  style?: CSSProperties;
}

export function Input({ label, hint, icon, style, id, ...rest }: InputProps) {
  const auto = useId();
  const inputId = id ?? `${auto}-input`;
  const hintId = hint ? `${auto}-hint` : undefined;
  const describedBy = [hintId, rest["aria-describedby"]].filter(Boolean).join(" ") || undefined;
  useNamed("Input", label, rest);
  return (
    <div className={field.field} style={style}>
      {label && (
        <label className={field.label} htmlFor={inputId}>
          {label}
        </label>
      )}
      <span className={styles.wrap}>
        {icon}
        <input
          {...rest}
          id={inputId}
          aria-describedby={describedBy}
          className={`${styles.input}${icon ? ` ${styles.withIcon}` : ""}`}
        />
      </span>
      {hint && (
        <span id={hintId} className={field.hint}>
          {hint}
        </span>
      )}
    </div>
  );
}

/** In development, says so when a field is left without a name. */
export function useNamed(
  component: string,
  label: string | undefined,
  rest: { "aria-label"?: string; "aria-labelledby"?: string },
) {
  const named = Boolean(label || rest["aria-label"] || rest["aria-labelledby"]);
  useEffect(() => {
    if (import.meta.env.DEV && !named) {
      console.warn(
        `${component}: give it a \`label\`, or an \`aria-label\` when the page shows none — a placeholder is not a name.`,
      );
    }
  }, [component, named]);
}
