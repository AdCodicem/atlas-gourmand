import type { CSSProperties, ReactNode } from "react";
import { Link } from "./link";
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

/**
 * Pill chip/label — neutral or tinted with a stamp ink. A link with `href` (a value that has a page
 * of its own: a country, a diet — drawn by the app's router, `LinkProvider`), a button with
 * `onClick` alone. Every tag carries an icon: the sign of the notion it names, before its words.
 */
export interface TagProps {
  /** Tint: "neutral" (default) | one of the 9 stamp inks ("red", "blue", "green", "purple", "sepia", "teal", "rust", "black", "bordeaux") */
  ink?: TagInk;
  /**
   * The sign before the words — the design rule gives every tag one (an icon at stroke 1.75, or a
   * drawn sign), sized to the tag's text. Typed optional, but a tag without one is a slip
   */
  icon?: ReactNode;
  /**
   * Selected state (ink background) — for filters. On a button (`onClick` alone), it is also said:
   * `aria-pressed`, left out when `selected` isn't given
   */
  selected?: boolean;
  /** The page of what the tag names (« /fr/pays/viet-nam ») — the tag becomes a link */
  href?: string;
  onClick?: () => void;
  children?: ReactNode;
  style?: CSSProperties;
}

export function Tag({ ink = "neutral", icon, selected, href, onClick, children, style }: TagProps) {
  const cls = `${styles.tag} ${styles[ink]}${selected ? ` ${styles.selected}` : ""}${
    href || onClick ? ` ${styles.btn}` : ""
  }`;
  const content = (
    <>
      {icon && <span className={styles.icon}>{icon}</span>}
      {children}
    </>
  );
  if (href)
    return (
      <Link className={cls} style={style} href={href} onClick={onClick}>
        {content}
      </Link>
    );
  if (onClick)
    return (
      // A filter's selection is said, not only drawn: `aria-pressed` follows `selected` when given.
      <button type="button" className={cls} style={style} aria-pressed={selected} onClick={onClick}>
        {content}
      </button>
    );
  return (
    <span className={cls} style={style}>
      {content}
    </span>
  );
}
