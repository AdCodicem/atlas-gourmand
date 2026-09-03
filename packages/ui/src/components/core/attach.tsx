import { useId } from "react";
import styles from "./attach.module.css";
import { jitter } from "../../seed";

/** Fixation « posée à la main » : scotch, agrafe ou punaise. */
export type Attach = "tape" | "staple" | "pin";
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

/** Les points d'ancrage effectifs — un seul, ou les deux d'un raccourci. */
export function attachSpots(at: AttachAt): readonly AttachSpot[] {
  if (at === "corners") return ["top-left", "top-right"];
  if (at === "diagonal") return ["top-left", "bottom-right"];
  return [at];
}

/**
 * Matière photoréaliste des fixations — l'unique écart documenté aux règles
 * « pas de dégradés / pas de transparence » : le scotch translucide, métal et
 * plastique portant un reflet subtil (voir readme). Le scotch kraft reste lui
 * opaque — papier crêpé mat, stries transversales fines, rien à voir avec la
 * rayure diagonale du fond. Agrafe et punaise sont dessinées, dégradés à id unique.
 */
function AttachMark({ kind, finish }: { kind: Attach; finish: AttachFinish }) {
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

export interface AttachmentsProps {
  kind: Attach;
  /** Où la poser — défaut : le point naturel de la fixation */
  at?: AttachAt;
  /** Teinte — défaut : ambre jauni (scotch), acier sépia (agrafe), charbon (punaise) */
  ink?: AttachInk;
  /** Finition du scotch — sans effet sur agrafe et punaise */
  finish?: AttachFinish;
  /** Angle imposé, ajouté à l'angle naturel de l'ancrage, à la place du jitter */
  angle?: number;
  /** Texte de graine : la même note penche toujours pareil */
  seed?: string;
}

/**
 * Les fixations elles-mêmes, en position absolue dans l'objet « collé ».
 * L'hôte doit être `position: relative` et poser `--att-unit`, l'unité de
 * dessin dont dérive toute leur géométrie.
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
        const base = spot === "top" || kind === "pin" ? 0 : CORNER_ANGLE[spot];
        const deg = base + (angle ?? jitter(`${seed}${kind}${spot}`, 2.5));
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
            <AttachMark kind={kind} finish={finish} />
          </span>
        );
      })}
    </>
  );
}
