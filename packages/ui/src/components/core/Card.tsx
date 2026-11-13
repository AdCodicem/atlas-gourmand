import type { HTMLAttributes } from "react";
import styles from "./Card.module.css";
import { tiltRotate } from "../../display";

/** Paper card — the journal's base surface. */
export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** 24px padding (default true) */
  padded?: boolean;
  /** Lift on hover (clickable cards) */
  hover?: boolean;
  /** "Itinerary" dotted-line variant on the page background */
  dashed?: boolean;
  /** Rotation in degrees ("pasted" objects, e.g. -3) */
  tilt?: number;
}

export function Card({
  padded = true,
  hover,
  dashed,
  tilt,
  style,
  className,
  children,
  ...rest
}: CardProps) {
  // `className` composes with the card's classes instead of replacing them.
  const cls = `${styles.card}${padded ? ` ${styles.pad}` : ""}${hover ? ` ${styles.hover}` : ""}${
    dashed ? ` ${styles.dashed}` : ""
  }${className ? ` ${className}` : ""}`;
  const st = tilt ? { transform: tiltRotate(tilt), ...style } : style;
  return (
    <div className={cls} style={st} {...rest}>
      {children}
    </div>
  );
}
