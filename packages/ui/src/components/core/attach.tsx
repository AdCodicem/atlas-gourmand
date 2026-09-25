import { useId } from "react";
import styles from "./attach.module.css";
import { jitter } from "../../seed";

/** Fixation « posée à la main » : scotch, agrafe, punaise ou trombone. */
export type Attach = "tape" | "staple" | "pin" | "paperclip";
/** Un point d'ancrage isolé — "corners" et "diagonal" (deux fixations) s'y résolvent. */
export type AttachSpot = "top" | "top-left" | "top-right" | "bottom-left" | "bottom-right";
export type AttachAt = AttachSpot | "corners" | "diagonal";
export type AttachFinish = "translucent" | "kraft";
export type AttachInk =
  "black" | "red" | "blue" | "green" | "purple" | "sepia" | "teal" | "rust" | "bordeaux";

/** Point d'ancrage naturel de chaque fixation, quand `attachAt` n'est pas donné. */
export const ATTACH_AT: Record<Attach, AttachAt> = {
  tape: "top",
  staple: "top-left",
  pin: "top",
  paperclip: "top-left",
};
const SPOT_CLASS: Record<AttachSpot, string> = {
  top: "atTop",
  "top-left": "atTopLeft",
  "top-right": "atTopRight",
  "bottom-left": "atBottomLeft",
  "bottom-right": "atBottomRight",
};
/* Scotch et agrafe suivent la diagonale de l'angle ; la punaise, ronde, non. */
const CORNER_ANGLE: Record<Exclude<AttachSpot, "top">, number> = {
  "top-left": -45,
  "top-right": 45,
  "bottom-left": 45,
  "bottom-right": -45,
};

/* Angle naturel d'une fixation à son point d'ancrage. Le trombone, lui, pince
   toujours un bord à angle droit : debout sur le bord haut, même près de
   l'angle, retourné sur le bord bas. */
function naturalAngle(kind: Attach, spot: AttachSpot): number {
  if (kind === "paperclip") return spot.startsWith("bottom") ? 180 : 0;
  return spot === "top" || kind === "pin" ? 0 : CORNER_ANGLE[spot];
}

/*
 * Trombone Gem, dans son propre repère : l'origine est le point où son axe
 * croise le bord pincé, y positif vers l'objet ; il y mesure 24 unités de long
 * sur 6,6 de large, dont 8 — un tiers — dépassent du bord. Sa boîte (7 × 32)
 * est centrée sur ce point, vide au-delà de la pointe : c'est là qu'on l'ancre
 * et autour de lui qu'il tourne, si bien que la ligne du bord y reste une
 * droite passant par l'origine, quel que soit l'angle. Un seul fil, trois
 * coudes — le grand (bas) où se niche le petit, le moyen (haut). Glissé sur la feuille, il
 * s'ouvre en deux languettes : la grande (jambes extérieures, grand coude)
 * passe devant, la petite (jambes intérieures, petit coude) derrière, et le
 * coude moyen qui les relie enjambe le bord. Au-delà du bord on voit tout le
 * fil ; sur l'objet, seule la languette avant — c'est ce qui le fait lire
 * comme un trombone et non comme un autocollant.
 */
const CLIP_FRONT = "M2.95 -6.3V12.7A2.95 2.95 0 0 1 -2.95 12.7V-5.68A1.965 1.965 0 0 1 0.98 -5.68";
const CLIP_BACK = "M0.98 -5.68V12.7A0.98 0.98 0 0 1 -0.98 12.7V-5.6";
/* Fil rond, de l'ombre vers la lumière : bord sombre, corps, flanc éclairé,
   filet de reflet — chaque ton plus étroit et décalé vers la lumière (largeur
   et décalage en fractions du diamètre). */
const WIRE_TONES = [
  { stroke: "var(--att-lo)", w: 1, o: 0 },
  { stroke: "var(--att-mid)", w: 0.64, o: 0.1 },
  { stroke: "var(--att-hi)", w: 0.34, o: 0.2 },
  { stroke: "var(--att-glint)", w: 0.13, o: 0.25 },
] as const;

const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Le trombone dessiné. `deg` est son angle total sur l'objet, `tilt` l'écart à
 * son angle naturel : la languette arrière est rognée sur la ligne du bord,
 * ramenée dans le repère du trombone (tournée de −tilt autour du point pincé),
 * et la lumière reste celle de la page, en haut à gauche, même retourné.
 */
function Paperclip({
  uid,
  deg,
  tilt,
  coated,
}: {
  uid: string;
  deg: number;
  tilt: number;
  coated: boolean;
}) {
  const cp = `att${uid.replace(/[^a-zA-Z0-9]/g, "")}b`;
  /* Fil nu d'acier, ou gainé de plastique — un peu plus épais. */
  const d = coated ? 0.86 : 0.7;
  /* Décalage (−k, −k) vers le haut gauche de la page, tourné de −deg pour
     passer dans le repère du trombone. */
  const a = (deg * Math.PI) / 180;
  const toward = (o: number) => {
    const k = -o * d;
    return `translate(${r2(k * (Math.cos(a) + Math.sin(a)))} ${r2(k * (Math.cos(a) - Math.sin(a)))})`;
  };
  /* Chaque ton peint la languette arrière puis l'avant, avant le ton suivant :
     à leur jonction, au bout du coude moyen, le bord sombre de l'une ne
     recouvre donc jamais le reflet de l'autre — le fil reste d'un seul tenant. */
  return (
    <svg viewBox="-3.5 -16 7 32" focusable="false">
      <defs>
        <clipPath id={cp}>
          <rect x="-40" y="-40" width="80" height="40" transform={`rotate(${-tilt})`} />
        </clipPath>
      </defs>
      {WIRE_TONES.map(({ stroke, w, o }) => (
        <g
          key={o}
          fill="none"
          stroke={stroke}
          strokeWidth={Math.round(w * d * 1000) / 1000}
          strokeLinecap="round"
        >
          {/* Le rognage vit sur un groupe non décalé : chaque ton s'arrête
              pile sur le bord, quel que soit son décalage vers la lumière. */}
          <g clipPath={`url(#${cp})`}>
            <path d={CLIP_BACK} transform={o ? toward(o) : undefined} />
          </g>
          <path d={CLIP_FRONT} transform={o ? toward(o) : undefined} />
        </g>
      ))}
    </svg>
  );
}

/** Les points d'ancrage effectifs — un seul, ou les deux d'un raccourci. */
export function attachSpots(at: AttachAt): readonly AttachSpot[] {
  if (at === "corners") return ["top-left", "top-right"];
  if (at === "diagonal") return ["top-left", "bottom-right"];
  return [at];
}

/**
 * Matière photoréaliste des fixations — règle des objets collés : seule la
 * matière d'un objet collé dans le carnet échappe à « pas de dégradés / pas de
 * transparence », jamais une surface d'UI (voir readme). D'où le scotch
 * translucide, le métal et le plastique portant un reflet subtil. Le scotch
 * kraft reste lui opaque — papier crêpé mat, stries transversales fines, rien
 * à voir avec la rayure diagonale du fond. Agrafe et punaise sont dessinées, dégradés à id unique ;
 * le trombone aussi, fil d'acier nu ou gainé de plastique (voir `Paperclip`).
 */
function AttachMark({
  kind,
  finish,
  deg,
  tilt,
  coated,
}: {
  kind: Attach;
  finish: AttachFinish;
  deg: number;
  tilt: number;
  coated: boolean;
}) {
  const uid = useId();
  if (kind === "paperclip") return <Paperclip uid={uid} deg={deg} tilt={tilt} coated={coated} />;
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

export interface AttachmentsProps {
  kind: Attach;
  /** Où la poser — défaut (`ATTACH_AT`) : le point naturel de la fixation */
  at?: AttachAt;
  /**
   * Teinte — défaut : ambre jauni (scotch), acier sépia (agrafe), charbon
   * (punaise), acier nu (trombone) ; une encre plastifie le trombone.
   */
  ink?: AttachInk;
  /** Finition du scotch — sans effet sur agrafe, punaise et trombone */
  finish?: AttachFinish;
  /**
   * Angle imposé, ajouté à l'angle naturel de l'ancrage (0 en haut, ±45 dans
   * les angles ; le trombone : 0 sur le bord haut, 180 sur le bord bas), à la
   * place du jitter
   */
  angle?: number;
  /** Texte de graine : la même note penche toujours pareil */
  seed?: string;
}

/**
 * Les fixations elles-mêmes, en position absolue dans l'objet « collé ».
 * L'hôte doit être `position: relative` et poser `--att-unit`, l'unité de
 * dessin dont dérive toute leur géométrie — et `--att-edge` si son bord
 * dessiné ne tombe pas sur sa boîte de remplissage (−1px sous une bordure de
 * 1px) : le trombone s'y pince, sa languette arrière y disparaît.
 */
export function Attachments({
  kind,
  at,
  ink,
  finish = "translucent",
  angle,
  seed = "",
}: AttachmentsProps) {
  return (
    <>
      {attachSpots(at ?? ATTACH_AT[kind]).map((spot) => {
        const tilt = angle ?? jitter(`${seed}${kind}${spot}`, 2.5);
        const deg = naturalAngle(kind, spot) + tilt;
        return (
          <span
            key={spot}
            className={`${styles.att} ${styles[kind]} ${styles[SPOT_CLASS[spot]]}${
              ink ? ` ${styles[ink]}` : ""
            }`}
            data-attach={kind}
            data-at={spot}
            style={{ transform: `translate(-50%, -50%) rotate(${deg}deg)` }}
            aria-hidden="true"
          >
            <AttachMark kind={kind} finish={finish} deg={deg} tilt={tilt} coated={!!ink} />
          </span>
        );
      })}
    </>
  );
}
