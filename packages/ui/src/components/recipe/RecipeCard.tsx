import type { CSSProperties, ReactNode } from "react";
import { Stamp, type StampInk, type StampShape } from "../stamps/Stamp";
import { Tag, type TagInk } from "../core/Tag";
import styles from "./RecipeCard.module.css";

/**
 * Listing recipe card — sketch + overhanging visa stamp.
 * @startingPoint section="Recipe" subtitle="Listing card with a stamp" viewport="360x330"
 */
export interface RecipeCardProps {
  /** Dish name in its original language (diacritics respected) */
  title: string;
  /** Short French description */
  subtitle?: string;
  /** The stamp country's identity: ISO 3166-1 alpha-2 code, any case (« VN ») */
  countryCode: string;
  /** Country as printed on the stamp (« Việt Nam ») */
  country: string;
  region?: string;
  /** Stamp ink (default "red") */
  ink?: StampInk;
  /** Stamp shape (default "round") */
  stampShape?: StampShape;
  /** E.g. "45 min" */
  time?: string;
  /** Lucide clock icon for time */
  timeIcon?: ReactNode;
  /** Strings or { label, ink } */
  tags?: Array<string | { label: string; ink?: TagInk }>;
  /** Sketch URL; otherwise the striped placeholder */
  image?: string;
  /** Placeholder caption (default = title) */
  imageNote?: string;
  /** Recipe already cooked — handwritten « fait ! » (done!) mark in the sketch's free corner */
  cooked?: boolean;
  onClick?: () => void;
  style?: CSSProperties;
}

export function RecipeCard({
  title,
  subtitle,
  countryCode,
  country,
  region,
  ink = "red",
  stampShape = "round",
  time,
  tags = [],
  image,
  imageNote,
  cooked,
  timeIcon,
  onClick,
  style,
}: RecipeCardProps) {
  return (
    <button className={styles.rcard} onClick={onClick} style={style}>
      <div className={styles.img}>
        {image ? (
          <img src={image} alt="" />
        ) : (
          <span className={styles.ph}>[croquis : {imageNote || title}]</span>
        )}
        {cooked && <span className={styles.done}>fait !</span>}
        <span className={styles.stamp}>
          <Stamp
            countryCode={countryCode}
            country={country}
            region={region}
            ink={ink}
            shape={stampShape}
            size={stampShape === "round" || stampShape === "hex" ? 84 : 110}
            tilt={-4}
          />
        </span>
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{title}</h3>
        {subtitle && <p className={styles.sub}>{subtitle}</p>}
        <div className={styles.meta}>
          {time && (
            <span className={styles.time}>
              {timeIcon}
              {time}
            </span>
          )}
          {tags.map((t, i) => (
            <Tag
              key={i}
              ink={typeof t === "string" ? "neutral" : (t.ink ?? "neutral")}
              style={{ height: 24, fontSize: 12 }}
            >
              {typeof t === "string" ? t : t.label}
            </Tag>
          ))}
        </div>
      </div>
    </button>
  );
}
