import type { ReactNode } from "react";
import { Link, type LinkProps } from "./link";
import styles from "./Button.module.css";

/**
 * A link drawn as a `Button`: what leads to a page is a link a crawler follows, never a button
 * (« Je cuisine » opens the cooking mode's page). Drawn by the app's router link (`LinkProvider`).
 */
export interface ButtonLinkProps extends LinkProps {
  /** "primary" (vermilion, at most 1 per view) | "secondary" (ink frame) | "ghost" */
  variant?: "primary" | "secondary" | "ghost";
  /** "md" 44px (default) | "sm" 36px */
  size?: "md" | "sm";
  /** Icon (18px SVG element) placed before the label */
  icon?: ReactNode;
  /** Full width — the only variant allowed to wrap onto two lines when the label is long */
  full?: boolean;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  icon,
  full,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link
      className={`${styles.btn} ${styles[size]} ${styles[variant]}${full ? ` ${styles.full}` : ""}${className ? ` ${className}` : ""}`}
      {...rest}
    >
      {icon}
      {children}
    </Link>
  );
}
