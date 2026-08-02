import type { CSSProperties, InputHTMLAttributes, ReactNode } from "react";
import field from "./field.module.css";
import styles from "./Input.module.css";

/** Champ texte avec label capitales, icône optionnelle, hint. */
export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "style"> {
  /** Label au-dessus, rendu en capitales espacées */
  label?: string;
  /** Aide sous le champ */
  hint?: string;
  /** Icône Lucide affichée à gauche dans le champ */
  icon?: ReactNode;
  /** Style du conteneur */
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
