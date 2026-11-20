import { useEffect, type CSSProperties, type ElementType } from "react";
import { Link } from "../core/link";
import { imageAttrs, warnMissingAlt, type ImageSource } from "../core/image";
import { NativeNameText, shownNativeName, type NativeName } from "../core/nativeName";
import { useUiTranslation } from "../../i18n/i18n";
import styles from "./RecipeMention.module.css";

/**
 * A recipe cited from another page — « Dans le carnet » on an ingredient's or
 * a utensil's sheet.
 *
 * Smaller than `RecipeCard` and without its stamp: the country is written in
 * capitals, the dish in its own language, and one line says the role the thing
 * plays in that recipe (« Sur le plateau d'herbes, avec le basilic thaï ») —
 * that line is what makes a list of mentions worth reading. The picture is
 * shown flat, like `RecipeCard`'s thumbnail; without one, the striped
 * « [croquis : …] » placeholder, in the reader's language (`recipeMention.placeholder`:
 * "[sketch: …]" in English).
 * @startingPoint section="Recipe" subtitle="Compact recipe link with the role of an ingredient" viewport="420x140"
 */
export interface RecipeMentionProps {
  /** Dish name — the reader's name for it when their language has one, else its own (« Phở bò ») */
  title: string;
  /** BCP 47 language of the title when it isn't the page's (« vi » for Phở bò) */
  lang?: string;
  /** The dish's name in its own language, under the title when it differs: « 비빔밥 · bibimbap » */
  native?: NativeName;
  /** Country in the reader's language (« Viêt Nam », "Vietnam") */
  country: string;
  /** The role played in that recipe — one line, in the page's language */
  note?: string;
  /** Thumbnail — a URL, or `{ src, width, height }`; otherwise the striped placeholder */
  image?: ImageSource;
  /** What the thumbnail shows — written by the content (a warning in development when missing; alt="" meanwhile) */
  imageAlt?: string;
  /** Placeholder caption (default = title) */
  imageNote?: string;
  /** Link to the recipe — drawn by the app's router (`LinkProvider`) */
  href?: string;
  /** Opens the recipe (when it isn't a link) */
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
}

/** Without a page to lead to, the root is a button that submits nothing. */
const BUTTON = { type: "button" } as const;

export function RecipeMention({
  title,
  lang,
  native,
  country,
  note,
  image,
  imageAlt,
  imageNote,
  href,
  onClick,
  className,
  style,
}: RecipeMentionProps) {
  const { t } = useUiTranslation();
  useEffect(() => warnMissingAlt("RecipeMention", image, imageAlt), [image, imageAlt]);
  const Root: ElementType = href ? Link : "button";
  const shown = shownNativeName(title, native);
  return (
    <Root
      className={[styles.root, className].filter(Boolean).join(" ")}
      style={style}
      {...(href ? { href } : BUTTON)}
      onClick={onClick}
    >
      {image ? (
        <img className={styles.thumb} {...imageAttrs(image)} alt={imageAlt ?? ""} />
      ) : (
        <span className={styles.ph} aria-hidden="true">
          {t("recipeMention.placeholder", { note: imageNote || title })}
        </span>
      )}
      <span className={styles.text}>
        <span className={styles.country}>{country}</span>
        <span className={styles.title} lang={lang}>
          {title}
        </span>
        {shown && (
          <span className={styles.native}>
            <NativeNameText native={shown} />
          </span>
        )}
        {note && <span className={styles.note}>{note}</span>}
      </span>
    </Root>
  );
}
