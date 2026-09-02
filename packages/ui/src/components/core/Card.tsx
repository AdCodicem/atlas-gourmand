import type { HTMLAttributes } from "react";
import styles from "./Card.module.css";

/** Carte papier — surface de base du carnet. */
export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Padding 24px (défaut true) */
  padded?: boolean;
  /** Lift au survol (cartes cliquables) */
  hover?: boolean;
  /** Variante pointillés « itinéraire » sur fond page */
  dashed?: boolean;
  /** Rotation en degrés (objets « collés », ex: -3) */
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
  // `className` se compose avec les classes de la carte au lieu de les remplacer.
  const cls = `${styles.card}${padded ? ` ${styles.pad}` : ""}${hover ? ` ${styles.hover}` : ""}${
    dashed ? ` ${styles.dashed}` : ""
  }${className ? ` ${className}` : ""}`;
  const st = tilt ? { transform: `rotate(${tilt}deg)`, ...style } : style;
  return (
    <div className={cls} style={st} {...rest}>
      {children}
    </div>
  );
}
