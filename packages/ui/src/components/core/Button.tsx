import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.css";

/**
 * Bouton principal d'Atlas Gourmand.
 * @startingPoint section="Core" subtitle="Boutons primaire, secondaire, ghost" viewport="700x420"
 */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** "primary" (vermillon, 1 max par vue) | "secondary" (cadre encre) | "ghost" */
  variant?: "primary" | "secondary" | "ghost";
  /** "md" 44px (défaut) | "sm" 36px */
  size?: "md" | "sm";
  /** Icône Lucide (élément SVG 18px) placée avant le libellé */
  icon?: ReactNode;
  /** Pleine largeur */
  full?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  full,
  children,
  style,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`${styles.btn} ${styles[size]} ${styles[variant]}`}
      style={full ? { width: "100%", ...style } : style}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
