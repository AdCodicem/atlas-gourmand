import { useEffect, type CSSProperties, type ReactNode } from "react";
import { Stamp, type StampInk, type StampPrint, type StampShape } from "../stamps/Stamp";
import { NativeNameText, shownNativeName, type NativeName } from "../core/nativeName";
import { Tag, type TagInk } from "../core/Tag";
import { Link } from "../core/link";
import { useHeadingLevel, type HeadingLevel } from "../core/heading";
import { imageAttrs, warnMissingAlt, type ImageSource } from "../core/image";
import { useUiTranslation } from "../../i18n/i18n";
import { BookmarkButton } from "./BookmarkButton";
import styles from "./RecipeCard.module.css";

/**
 * Listing recipe card — sketch + overhanging visa stamp. With `href` the whole card is one link
 * (drawn by the app's router, see `LinkProvider`) whose title is a heading at its `Section`'s
 * level; `onClick` alone makes it a button, and a button can't hold a heading. Its own words (the
 * « [croquis : …] » placeholder, the « fait ! » mark) come from the `ui` catalog (`recipeCard.*`),
 * in the reader's language; everything else is content, already in the page's language.
 * @startingPoint section="Recipe" subtitle="Listing card with a stamp" viewport="360x330"
 */
export interface RecipeCardProps {
  /** Dish name — its name in the page's language when that language has one, otherwise its own, diacritics respected */
  title: string;
  /**
   * A small-capitals line above the title, saying what the card belongs to — a declination
   * standing for its family in the search: « Décline le phở bò ».
   */
  kicker?: ReactNode;
  /** BCP 47 language of the title when it isn't the page's (« vi », « ko-Latn ») */
  lang?: string;
  /**
   * The dish's name in its own language, written under the title when it differs from it:
   * « 비빔밥 · bibimbap » (its script and its scholarly romanization), « Gazpacho » under « Gaspacho »
   */
  native?: NativeName;
  /** Short description, in the page's language */
  subtitle?: string;
  /** The stamp country's identity: ISO 3166-1 alpha-2 code, any case (« VN ») */
  countryCode: string;
  /** The country, in the reader's language — the stamp's accessible name (« Viêt Nam », "Vietnam") */
  country: string;
  /** The region, in the reader's language */
  region?: string;
  /**
   * What the stamp prints — the place's own names, language and script (« VIỆT NAM », « 日本 » over
   * « JAPAN »). Default: `country` and `region`.
   */
  stamp?: StampPrint;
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
  /** Sketch or photo — a URL, or `{ src, width, height }` so the page keeps its room; otherwise the striped placeholder */
  image?: ImageSource;
  /** What the picture shows (« bol de phở fumant, herbes à part ») — written by the content, never the dish's name again */
  imageAlt?: string;
  /** The page's main picture: fetched at once instead of lazily — one per page at most */
  priority?: boolean;
  /** Placeholder caption (default = title) */
  imageNote?: string;
  /** More at the end of the meta line — times, cost, heat, ease written by the page */
  meta?: ReactNode;
  /** Recipe already cooked — handwritten « fait ! » ("done!") mark in the sketch's free corner */
  cooked?: boolean;
  /** Kept among the reader's favorites — the ribbon bookmark shows filled */
  favorite?: boolean;
  /**
   * The ribbon bookmark was pressed: with it, the card carries the bookmark over its picture — a
   * button beside the card's link, never inside it (a link can't hold a button).
   */
  onFavorite?: () => void;
  /**
   * The only input of the stamp's wear and « N° » when given — the recipe's id, so the card's stamp
   * is the same in every language; absent, they derive from the printed country/region.
   */
  seed?: string;
  /** The recipe's page — the card becomes a link a crawler follows */
  href?: string;
  /** Runs on a click — alone (no `href`), the card is a button */
  onClick?: () => void;
  /** Forces the title's level — default: its `Section`'s */
  headingLevel?: HeadingLevel;
  style?: CSSProperties;
}

export function RecipeCard({
  title,
  kicker,
  lang,
  native,
  stamp,
  subtitle,
  countryCode,
  country,
  region,
  ink = "red",
  stampShape = "round",
  time,
  tags = [],
  image,
  imageAlt,
  priority,
  imageNote,
  cooked,
  favorite = false,
  onFavorite,
  meta,
  timeIcon,
  href,
  onClick,
  headingLevel,
  seed,
  style,
}: RecipeCardProps) {
  const { t } = useUiTranslation();
  const level = useHeadingLevel(headingLevel);
  const shown = shownNativeName(title, native);
  useEffect(() => warnMissingAlt("RecipeCard", image, imageAlt), [image, imageAlt]);
  // A link holds a heading; a button holds phrasing content only.
  const Title = href || !onClick ? (`h${level}` as const) : "span";
  const body = (
    <>
      <div className={styles.img}>
        {image ? (
          <img {...imageAttrs(image, { priority })} alt={imageAlt ?? ""} />
        ) : (
          // The placeholder names a drawing that doesn't exist yet: not part of the link's name.
          <span className={styles.ph} aria-hidden="true">
            {t("recipeCard.placeholder", { note: imageNote || title })}
          </span>
        )}
        {cooked && <span className={styles.done}>{t("recipeCard.cooked")}</span>}
        <span className={styles.stamp}>
          <Stamp
            countryCode={countryCode}
            country={country}
            region={region}
            {...stamp}
            readAs={{ country, region }}
            ink={ink}
            shape={stampShape}
            size={stampShape === "round" || stampShape === "hex" ? 84 : 110}
            tilt={-4}
            seed={seed}
          />
        </span>
      </div>
      <div className={styles.body}>
        {kicker && <p className={styles.kicker}>{kicker}</p>}
        <Title className={styles.title} lang={lang}>
          {title}
        </Title>
        {shown && (
          <p className={styles.native}>
            <NativeNameText native={shown} />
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
    </>
  );
  const card = href ? (
    <Link
      className={styles.rcard}
      href={href}
      onClick={onClick}
      style={onFavorite ? undefined : style}
    >
      {body}
    </Link>
  ) : onClick ? (
    <button
      type="button"
      className={styles.rcard}
      onClick={onClick}
      style={onFavorite ? undefined : style}
    >
      {body}
    </button>
  ) : (
    <article className={`${styles.rcard} ${styles.still}`} style={onFavorite ? undefined : style}>
      {body}
    </article>
  );
  if (!onFavorite) return card;
  return (
    <div className={styles.holder} style={style}>
      {card}
      <BookmarkButton className={styles.bookmark} pressed={favorite} onToggle={onFavorite} />
    </div>
  );
}
