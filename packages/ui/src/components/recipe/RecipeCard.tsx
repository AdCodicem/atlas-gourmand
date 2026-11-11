import type { CSSProperties, ReactNode } from "react";
import { Stamp, type StampInk, type StampShape } from "../stamps/Stamp";
import { Tag, type TagInk } from "../core/Tag";
import styles from "./RecipeCard.module.css";

/**
 * Listing recipe card — sketch + overhanging visa stamp.
 * @startingPoint section="Recipe" subtitle="Listing card with a stamp" viewport="360x330"
 */
export interface RecipeCardProps {
  /** Dish name — its French name when French has one, otherwise its own, diacritics respected */
  title: string;
  /**
   * A small-capitals line above the title, saying what the card belongs to — a declination
   * standing for its family in the search: « Décline le phở bò ».
   */
  kicker?: ReactNode;
  /** BCP 47 language of the title when it isn't French (« vi », « ko-Latn ») */
  lang?: string;
  /** The name in its own script, under the title, when that script differs (« 비빔밥 ») */
  native?: string;
  /** BCP 47 language of `native` */
  nativeLang?: string;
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
  /** Clock icon for time */
  timeIcon?: ReactNode;
  /** `{ label, ink, icon }` — every tag carries its sign (see `Tag`); a bare string is a tag without one */
  tags?: Array<string | { label: string; ink?: TagInk; icon?: ReactNode }>;
  /** Sketch URL; otherwise the striped placeholder */
  image?: string;
  /** Placeholder caption (default = title) */
  imageNote?: string;
  /** More at the end of the meta line — times, cost, heat, ease written by the page */
  meta?: ReactNode;
  /** Recipe already cooked — handwritten « fait ! » (done!) mark in the sketch's free corner */
  cooked?: boolean;
  onClick?: () => void;
  style?: CSSProperties;
}

export function RecipeCard({
  title,
  kicker,
  lang,
  native,
  nativeLang,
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
  meta,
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
        {kicker && <p className={styles.kicker}>{kicker}</p>}
        <h3 className={styles.title} lang={lang}>
          {title}
        </h3>
        {native && (
          <p className={styles.native} lang={nativeLang} dir="auto">
            {native}
          </p>
        )}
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
              icon={typeof t === "string" ? undefined : t.icon}
              style={{ height: 24, fontSize: 12 }}
            >
              {typeof t === "string" ? t : t.label}
            </Tag>
          ))}
          {meta}
        </div>
      </div>
    </button>
  );
}
