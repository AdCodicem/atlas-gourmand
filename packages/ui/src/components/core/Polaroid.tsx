import { useId, type CSSProperties, type ReactNode } from "react";
import styles from "./Polaroid.module.css";

export type PolaroidFormat = "instax" | "wide";
export type PolaroidAttach = "tape" | "staple" | "pin";
/** Un point d'ancrage isolé — "corners" et "diagonal" (deux fixations) s'y résolvent. */
type PolaroidAttachSpot = "top" | "top-left" | "top-right" | "bottom-left" | "bottom-right";
export type PolaroidAttachAt = PolaroidAttachSpot | "corners" | "diagonal";
export type PolaroidAttachFinish = "translucent" | "kraft";
export type PolaroidInk =
  "black" | "red" | "blue" | "green" | "purple" | "sepia" | "teal" | "rust" | "bordeaux";

/**
 * Photo instantanée « collée dans le carnet » — cadre crème, légende au marqueur.
 * Deux formats de film, aux proportions exactes quelle que soit la largeur :
 * "instax" (portrait, film 54 × 86 mm, fenêtre 46 × 62) et "wide" (paysage,
 * film 108 × 86 mm, fenêtre 99 × 62) ; tous deux gardent la bande basse épaisse
 * où s'écrit la légende. Sans `image`, la fenêtre affiche le placeholder rayé
 * « [croquis : …] ». Objet « collé » : il accepte un `tilt` et une fixation
 * `attach` (scotch, agrafe, punaise), contrairement à l'UI fonctionnelle.
 * @startingPoint section="Core" subtitle="Photo instantanée, légende au marqueur, scotch ou agrafe — Instax et Wide" viewport="820x620"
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
  /** Fixation « posée à la main » : "tape" (scotch, bords déchirés) | "staple" (agrafe) | "pin" (punaise) — aucune par défaut */
  attach?: PolaroidAttach;
  /**
   * Où la poser : un point unique ("top" | "top-left" | "top-right" | "bottom-left" | "bottom-right"),
   * ou deux fixations avec "corners" (haut gauche + haut droite) | "diagonal" (haut gauche + bas droite) —
   * défaut : "top" pour le scotch et la punaise, "top-left" pour l'agrafe
   */
  attachAt?: PolaroidAttachAt;
  /** Teinte de la fixation — défaut : ambre jauni (scotch), acier sépia (agrafe), charbon (punaise) */
  attachInk?: PolaroidInk;
  /** Finition du scotch — "translucent" (ruban jauni, laisse voir le papier, défaut) | "kraft" (papier crêpé mat, opaque). Sans effet sur staple/pin. */
  attachFinish?: PolaroidAttachFinish;
  /** Angle de la fixation, en degrés — ajouté à l'angle naturel du point d'ancrage (0 en haut, ±45 dans les angles) à la place de la petite inclinaison déterministe. Ex. 18 penche la punaise. */
  attachAngle?: number;
  /** Largeur du cadre en px (défaut 260 en instax, 440 en wide) — la hauteur suit le format */
  width?: number;
  /** Rotation degrés — objet « collé dans le carnet », utiliser --tilt-1..3 (−3 à 2) */
  tilt?: number;
  style?: CSSProperties;
}

const ATTACH_AT: Record<PolaroidAttach, PolaroidAttachAt> = {
  tape: "top",
  staple: "top-left",
  pin: "top",
};
const SPOT_CLASS: Record<PolaroidAttachSpot, string> = {
  top: "atTop",
  "top-left": "atTopLeft",
  "top-right": "atTopRight",
  "bottom-left": "atBottomLeft",
  "bottom-right": "atBottomRight",
};
/* Scotch et agrafe suivent la diagonale de l'angle ; la punaise, ronde, non. */
const CORNER_ANGLE: Record<Exclude<PolaroidAttachSpot, "top">, number> = {
  "top-left": -45,
  "top-right": 45,
  "bottom-left": 45,
  "bottom-right": -45,
};

/** Angle stable dérivé du texte : la même photo penche toujours pareil. */
function jitter(seed: string, spread: number): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return Math.round((((Math.abs(h) % 25) / 24) * 2 * spread - spread) * 10) / 10;
}

/**
 * Matière photoréaliste des fixations — l'unique écart documenté aux règles
 * « pas de dégradés / pas de transparence » : le scotch translucide, métal et
 * plastique portant un reflet subtil (voir readme). Le scotch kraft reste lui
 * opaque — papier crêpé mat, stries transversales fines, rien à voir avec la
 * rayure diagonale du fond. Agrafe et punaise sont dessinées, dégradés à id unique.
 */
function AttachMark({ kind, finish }: { kind: PolaroidAttach; finish: PolaroidAttachFinish }) {
  const uid = useId();
  if (kind === "tape")
    return <span className={finish === "kraft" ? styles.tapeKraft : styles.tapeTranslucent} />;
  if (kind === "staple") {
    const g = `${uid}m`;
    /* Vue de dessus : couronne métal, fentes sombres où le fil entre dans le papier. */
    return (
      <svg viewBox="0 0 52 14" focusable="false">
        <defs>
          <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: "var(--att-hi)" }} />
            <stop offset="0.45" style={{ stopColor: "var(--att-mid)" }} />
            <stop offset="1" style={{ stopColor: "var(--att-lo)" }} />
          </linearGradient>
        </defs>
        <rect x="2.6" y="4.3" width="2" height="3.6" rx="1" fill="var(--att-slit)" />
        <rect x="47.4" y="4.3" width="2" height="3.6" rx="1" fill="var(--att-slit)" />
        <rect x="5" y="3.2" width="42" height="4.9" rx="2.45" fill={`url(#${g})`} />
        <rect x="6.8" y="3.9" width="38.4" height="1" rx="0.5" fill="rgba(252, 249, 241, 0.5)" />
      </svg>
    );
  }
  const g = `${uid}d`;
  /* Punaise : dôme plastique — lumière en haut à gauche, aiguille sous la tête. */
  return (
    <svg viewBox="0 0 24 26" focusable="false">
      <defs>
        <radialGradient id={g} cx="0.38" cy="0.3" r="0.78">
          <stop offset="0" style={{ stopColor: "var(--att-hi)" }} />
          <stop offset="0.55" style={{ stopColor: "var(--att-mid)" }} />
          <stop offset="1" style={{ stopColor: "var(--att-lo)" }} />
        </radialGradient>
      </defs>
      <path d="M12 16.4v7" stroke="var(--att-needle)" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="12" cy="9.6" r="7.6" fill={`url(#${g})`} />
      <circle cx="12" cy="9.6" r="7.35" fill="none" stroke="var(--att-lo)" strokeWidth="0.5" />
      <ellipse
        cx="9.3"
        cy="6.8"
        rx="2.5"
        ry="1.5"
        transform="rotate(-33 9.3 6.8)"
        fill="rgba(253, 250, 243, 0.55)"
      />
    </svg>
  );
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
  const at = attachAt ?? (attach ? ATTACH_AT[attach] : "top");
  const spots: readonly PolaroidAttachSpot[] =
    at === "corners"
      ? ["top-left", "top-right"]
      : at === "diagonal"
        ? ["top-left", "bottom-right"]
        : [at];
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
      {attach &&
        spots.map((spot) => {
          const base = spot === "top" || attach === "pin" ? 0 : CORNER_ANGLE[spot];
          const angle =
            base + (attachAngle ?? jitter(`${text ?? imageNote ?? ""}${attach}${spot}`, 2.5));
          return (
            <span
              key={spot}
              className={`${styles.att} ${styles[attach]} ${styles[SPOT_CLASS[spot]]}${
                attachInk ? ` ${styles[attachInk]}` : ""
              }`}
              data-attach={attach}
              data-at={spot}
              style={{ transform: `translate(-50%, -50%) rotate(${angle}deg)` }}
              aria-hidden="true"
            >
              <AttachMark kind={attach} finish={attachFinish} />
            </span>
          );
        })}
    </figure>
  );
}
