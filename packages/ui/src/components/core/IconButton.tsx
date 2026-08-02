import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./IconButton.module.css";

/** Bouton carré icône seule (favoris, fermer, stepper…). */
export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** "ghost" (défaut) | "outline" cadre encre */
  variant?: "ghost" | "outline";
  /** "md" 44px (défaut) | "sm" 36px */
  size?: "md" | "sm";
  /** Libellé accessible (aria-label + title) — obligatoire */
  label: string;
  /** L'icône (SVG Lucide) */
  children: ReactNode;
}

export function IconButton({
  variant = "ghost",
  size = "md",
  label,
  children,
  ...rest
}: IconButtonProps) {
  const cls = `${styles.iconbtn} ${styles[size]}${variant === "outline" ? ` ${styles.outline}` : ""}`;
  return (
    <button className={cls} aria-label={label} title={label} {...rest}>
      {children}
    </button>
  );
}
