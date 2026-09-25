import type { CSSProperties, ReactNode } from "react";
import styles from "./Polaroid.module.css";
import { Attachments, type Attach, type AttachAt, type AttachFinish } from "./attach";
import { jitter } from "../../seed";

export type PolaroidFormat = "instax" | "wide";
export type PolaroidAttach = Attach;
export type PolaroidAttachAt = AttachAt;
export type PolaroidAttachFinish = AttachFinish;
export type PolaroidInk =
  "black" | "red" | "blue" | "green" | "purple" | "sepia" | "teal" | "rust" | "bordeaux";

/**
 * Photo instantanée « collée dans le carnet » — cadre crème, légende au marqueur.
 * Deux formats de film, aux proportions exactes quelle que soit la largeur :
 * "instax" (portrait, film 54 × 86 mm, fenêtre 46 × 62) et "wide" (paysage,
 * film 108 × 86 mm, fenêtre 99 × 62) ; tous deux gardent la bande basse épaisse
 * où s'écrit la légende. Sans `image`, la fenêtre affiche le placeholder rayé
 * « [croquis : …] ». Objet « collé » : il accepte un `tilt` et une fixation
 * `attach` (scotch, agrafe, punaise, trombone), contrairement à l'UI fonctionnelle.
 * @startingPoint section="Core" subtitle="Photo instantanée, légende au marqueur, scotch, agrafe, punaise ou trombone — Instax et Wide" viewport="820x620"
 */
export interface PolaroidProps {
  /** Format du film : "instax" (portrait, défaut) | "wide" (paysage) */
  format?: PolaroidFormat;
  /** URL du croquis/de la photo ; sinon placeholder rayé */
  image?: string;
  /** Légende du placeholder quand pas d'image (défaut = caption) */
  imageNote?: string;
  /** Texte alternatif de l'image (défaut : la légende ; "" si purement décorative) */
  alt?: string;
  /** Légende manuscrite au marqueur, dans la bande basse (minuscules, voix explorateur) */
  caption?: ReactNode;
  /** Encre du marqueur : "black" (charbon, défaut) ou l'une des 8 autres encres de tampon */
  ink?: PolaroidInk;
  /**
   * Fixation « posée à la main » : "tape" (scotch, bords déchirés) | "staple" (agrafe) | "pin" (punaise)
   * | "paperclip" (trombone, pincé sur le bord : il en dépasse d'un tiers) — aucune par défaut
   */
  attach?: PolaroidAttach;
  /**
   * Où la poser : un point unique ("top" | "top-left" | "top-right" | "bottom-left" | "bottom-right"),
   * ou deux fixations avec "corners" (haut gauche + haut droite) | "diagonal" (haut gauche + bas droite) —
   * défaut : "top" pour le scotch et la punaise, "top-left" pour l'agrafe et le trombone. Le trombone
   * reste perpendiculaire au bord qu'il pince : debout sur le bord haut, même près de l'angle, retourné sur le bord bas.
   */
  attachAt?: PolaroidAttachAt;
  /** Teinte de la fixation — défaut : ambre jauni (scotch), acier sépia (agrafe), charbon (punaise), acier nu (trombone, qu'une encre gaine de plastique) */
  attachInk?: PolaroidInk;
  /** Finition du scotch — "translucent" (ruban jauni, laisse voir le papier, défaut) | "kraft" (papier crêpé mat, opaque). Sans effet sur staple/pin/paperclip. */
  attachFinish?: PolaroidAttachFinish;
  /** Angle de la fixation, en degrés — ajouté à l'angle naturel du point d'ancrage (0 en haut, ±45 dans les angles ; trombone : 0 en haut, 180 en bas) à la place de la petite inclinaison déterministe. Ex. 18 penche la punaise. */
  attachAngle?: number;
  /** Largeur du cadre en px (défaut 260 en instax, 440 en wide) — la hauteur suit le format */
  width?: number;
  /** Rotation degrés — objet « collé dans le carnet », utiliser --tilt-1..3 (−3 à 2) */
  tilt?: number;
  style?: CSSProperties;
}

export function Polaroid({
  format = "instax",
  image,
  imageNote,
  alt,
  caption,
  ink = "black",
  attach,
  attachAt,
  attachInk,
  attachFinish = "translucent",
  attachAngle,
  width,
  tilt,
  style,
}: PolaroidProps) {
  const text = typeof caption === "string" ? caption : undefined;
  const st: CSSProperties = {
    ...(width !== undefined ? { width } : null),
    ...(tilt ? { transform: `rotate(${tilt}deg)` } : null),
    ...style,
  };
  return (
    <figure
      className={`${styles.frame} ${styles[format]} ${styles[ink]}`}
      data-format={format}
      style={st}
    >
      <div className={styles.inner}>
        <div className={styles.window}>
          {image ? (
            <img className={styles.photo} src={image} alt={alt ?? text ?? ""} />
          ) : (
            <span className={styles.ph}>[croquis : {imageNote || text || "photo"}]</span>
          )}
        </div>
        {caption ? (
          <figcaption className={styles.band}>
            <span
              className={styles.caption}
              style={{ transform: `rotate(${text ? jitter(text, 1.2) : -0.8}deg)` }}
            >
              {caption}
            </span>
          </figcaption>
        ) : (
          <div className={styles.band} />
        )}
      </div>
      {attach && (
        <Attachments
          kind={attach}
          at={attachAt}
          ink={attachInk}
          finish={attachFinish}
          angle={attachAngle}
          seed={text ?? imageNote ?? ""}
        />
      )}
    </figure>
  );
}
