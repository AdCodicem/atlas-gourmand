import type { CSSProperties, ReactNode } from "react";
import styles from "./Tag.module.css";

export type TagInk =
  | "neutral"
  | "red"
  | "blue"
  | "green"
  | "purple"
  | "sepia"
  | "teal"
  | "rust"
  | "black"
  | "bordeaux";

/** Pill chip/label — neutral or tinted with a stamp ink. Clickable if onClick. */
export interface TagProps {
  /** Tint: "neutral" (default) | one of the 9 stamp inks ("red", "blue", "green", "purple", "sepia", "teal", "rust", "black", "bordeaux") */
  ink?: TagInk;
  /** Selected state (ink background) — for filters */
  selected?: boolean;
  onClick?: () => void;
  children?: ReactNode;
  style?: CSSProperties;
}

export function Tag({ ink = "neutral", selected, onClick, children, style }: TagProps) {
  const cls = `${styles.tag} ${styles[ink]}${selected ? ` ${styles.selected}` : ""}${
    onClick ? ` ${styles.btn}` : ""
  }`;
  if (onClick)
    return (
      <button className={cls} style={style} onClick={onClick}>
        {children}
      </button>
    );
  return (
    <span className={cls} style={style}>
      {children}
    </span>
  );
}
