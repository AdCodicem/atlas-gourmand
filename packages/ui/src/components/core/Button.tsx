import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.css";

/**
 * Atlas Gourmand's main button.
 * @startingPoint section="Core" subtitle="Primary, secondary, ghost buttons" viewport="700x420"
 */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** "primary" (vermilion, at most 1 per view) | "secondary" (ink frame) | "ghost" */
  variant?: "primary" | "secondary" | "ghost";
  /** "md" 44px (default) | "sm" 36px */
  size?: "md" | "sm";
  /** Lucide icon (18px SVG element) placed before the label */
  icon?: ReactNode;
  /** Full width — the only variant allowed to wrap onto two lines when the label is long */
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
      className={`${styles.btn} ${styles[size]} ${styles[variant]}${full ? ` ${styles.full}` : ""}`}
      style={style}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
