import type { CSSProperties, ReactNode } from "react";
import { Stamp, type StampInk, type StampShape } from "../stamps/Stamp";
import { Tag, type TagInk } from "../core/Tag";
import styles from "./RecipeCard.module.css";

/**
 * Carte recette de listing — croquis + tampon visa débordant.
 * @startingPoint section="Recette" subtitle="Carte de listing avec tampon" viewport="360x330"
 */
export interface RecipeCardProps {
  /** Nom du plat en langue d'origine (diacritiques respectés) */
  title: string;
  /** Description française courte */
  subtitle?: string;
  /** Pays pour le tampon */
  country: string;
  region?: string;
  /** Encre du tampon (défaut "red") */
  ink?: StampInk;
  /** Forme du tampon (défaut "round") */
  stampShape?: StampShape;
  /** Ex: "45 min" */
  time?: string;
  /** Icône horloge Lucide pour time */
  timeIcon?: ReactNode;
  /** Chaînes ou { label, ink } */
  tags?: Array<string | { label: string; ink?: TagInk }>;
  /** URL du croquis ; sinon placeholder rayé */
  image?: string;
  /** Légende du placeholder (défaut = title) */
  imageNote?: string;
  /** Recette déjà réalisée — mention manuscrite « fait ! » dans le coin libre du croquis */
  cooked?: boolean;
  onClick?: () => void;
  style?: CSSProperties;
}

export function RecipeCard({
  title,
  subtitle,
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
