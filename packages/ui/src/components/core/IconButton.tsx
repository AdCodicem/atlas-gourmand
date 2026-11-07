import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./IconButton.module.css";

/** Square icon-only button (favorites, close, stepper…). */
export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** "ghost" (default) | "outline" ink frame */
  variant?: "ghost" | "outline";
  /** "md" 44px (default) | "sm" 36px */
  size?: "md" | "sm";
  /** Accessible label (aria-label + title) — required */
  label: string;
  /** The icon (an SVG element) */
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
