import type { CSSProperties, ReactNode } from "react";
import styles from "./Polaroid.module.css";

export type PolaroidFormat = "instax" | "wide";
export type PolaroidAttach = "tape" | "staple" | "pin";
export type PolaroidAttachAt = "top" | "top-left" | "top-right" | "corners";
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
  /** Fixation « posée à la main » : "tape" (scotch kraft aux bords déchirés) | "staple" (agrafe) | "pin" (punaise) — aucune par défaut */
  attach?: PolaroidAttach;
  /** Où la poser : "top" | "top-left" | "top-right" | "corners" (deux fixations) — défaut : "top" pour le scotch et la punaise, "top-left" pour l'agrafe */
  attachAt?: PolaroidAttachAt;
  /** Teinte de la fixation — défaut : kraft (scotch), sépia métal (agrafe), charbon (punaise) */
  attachInk?: PolaroidInk;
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
const SPOT_CLASS = { top: "atTop", "top-left": "atLeft", "top-right": "atRight" } as const;

/** Angle stable dérivé du texte : la même photo penche toujours pareil. */
function jitter(seed: string, spread: number): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return Math.round((((Math.abs(h) % 25) / 24) * 2 * spread - spread) * 10) / 10;
}

/** Le scotch est du papier déchiré (pur CSS) ; agrafe et punaise sont dessinées. */
function AttachMark({ kind }: { kind: PolaroidAttach }) {
  if (kind === "staple")
    /* Vue de dessus : la couronne à plat, les deux pattes enfoncées dans le papier. */
    return (
      <svg viewBox="0 0 52 14" focusable="false">
        <path
          d="M6.6 10.6v2.2M45.4 10.6v2.2"
          stroke="var(--att-rim)"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <rect x="4" y="4" width="44" height="5" rx="2.5" fill="currentColor" />
      </svg>
    );
  if (kind === "pin")
    return (
      <svg viewBox="0 0 24 24" focusable="false">
        <path
          d="M12 15v6.4"
          fill="none"
          stroke="var(--att-rim)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="12" cy="9.4" r="7.4" fill="currentColor" />
        <circle cx="12" cy="9.4" r="3.2" fill="none" stroke="var(--att-glint)" strokeWidth="1.5" />
      </svg>
    );
  return null;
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
  width,
  tilt,
  style,
}: PolaroidProps) {
  const text = typeof caption === "string" ? caption : undefined;
  const at = attachAt ?? (attach ? ATTACH_AT[attach] : "top");
  const spots = at === "corners" ? (["top-left", "top-right"] as const) : ([at] as const);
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
          /* Scotch et agrafe suivent la diagonale de l'angle ; la punaise, ronde, non. */
          const base = spot === "top" || attach === "pin" ? 0 : spot === "top-left" ? -45 : 45;
          const angle = base + jitter(`${text ?? imageNote ?? ""}${attach}${spot}`, 2.5);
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
              <AttachMark kind={attach} />
            </span>
          );
        })}
    </figure>
  );
}
