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

/** Chip/étiquette pilule — neutre ou teintée encre de tampon. Cliquable si onClick. */
export interface TagProps {
  /** Teinte : "neutral" (défaut) | l'une des 9 encres de tampon ("red", "blue", "green", "purple", "sepia", "teal", "rust", "black", "bordeaux") */
  ink?: TagInk;
  /** État sélectionné (fond encre) — pour les filtres */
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
