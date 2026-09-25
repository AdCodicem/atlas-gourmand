import { useId, type CSSProperties, type ReactNode } from "react";
import styles from "./StoryCard.module.css";
import {
  Attachments,
  type Attach,
  type AttachAt,
  type AttachFinish,
  type AttachInk,
} from "../core/attach";
import { CrumpleFilter, type CrumpleSettings } from "../core/crumple";
import { hashStr, jitter, seededRandom } from "../../seed";

export type StoryCardAttach = Attach;
export type StoryCardAttachAt = AttachAt;
export type StoryCardAttachFinish = AttachFinish;
export type StoryCardInk = AttachInk;
/** Intensité du froissage — `true` vaut "light". */
export type StoryCardCrumple = boolean | "light" | "heavy";

/**
 * Note manuscrite « Carnet de route » — l'histoire du plat, voix de l'explorateur.
 * Une feuille arrachée d'un carnet, posée dans la page : bords déchirés,
 * papier légèrement chiffonné, réglure horizontale sous le récit écrit à la
 * main. Objet « collé » comme le Polaroid : il s'incline et accepte une
 * fixation (scotch, agrafe, punaise, trombone). Déchirure, plis et inclinaison dérivent
 * d'une graine déterministe (titre + lieu) — la même note se froisse toujours
 * pareil, jamais d'aléatoire au rendu.
 * @startingPoint section="Recette" subtitle="Note manuscrite sur papier froissé, feuille arrachée du carnet" viewport="720x480"
 */
export interface StoryCardProps {
  /** Défaut « Carnet de route » */
  title?: string;
  /** Icône Lucide (ex: notebook-pen, compass) */
  icon?: ReactNode;
  /** Signature lieu/date, rendue « — … » en manuscrit sur la dernière ligne */
  place?: string;
  /** Le récit (1re personne, anecdotes sensorielles) */
  children: ReactNode;
  /**
   * Écriture du récit : manuscrite (Patrick Hand, défaut) ou Lora italique.
   * Passer `false` pour les récits longs, plus confortables à lire en sérif.
   */
  hand?: boolean;
  /** Froissage du papier : true/"light" (défaut), "heavy" (feuille reprise plusieurs fois), false (papier lisse) */
  crumple?: StoryCardCrumple;
  /** Fixation « posée à la main » : "tape" (scotch) | "staple" (agrafe) | "pin" (punaise) | "paperclip" (trombone, pincé sur le bord) — aucune par défaut */
  attach?: StoryCardAttach;
  /**
   * Où la poser : un point unique ("top" | "top-left" | "top-right" | "bottom-left" | "bottom-right"),
   * ou deux fixations avec "corners" | "diagonal" — défaut : "top" pour le scotch
   * et la punaise, "top-left" pour l'agrafe et le trombone (toujours perpendiculaire
   * au bord qu'il pince, retourné sur le bord bas)
   */
  attachAt?: StoryCardAttachAt;
  /** Teinte de la fixation — défaut : ambre jauni (scotch), acier sépia (agrafe), charbon (punaise), acier nu (trombone, qu'une encre gaine de plastique) */
  attachInk?: StoryCardInk;
  /** Finition du scotch — "translucent" (défaut) | "kraft". Sans effet sur staple/pin/paperclip. */
  attachFinish?: StoryCardAttachFinish;
  /** Angle de la fixation, en degrés — ajouté à l'angle naturel du point d'ancrage (trombone : 0 en haut, 180 en bas), à la place de la petite inclinaison déterministe */
  attachAngle?: number;
  /** Rotation degrés — objet « collé dans le carnet ». Par défaut une inclinaison déterministe ≤ 1,2° ; `0` pose la feuille droite. */
  tilt?: number;
  style?: CSSProperties;
}

/**
 * Plis du papier — un seul curseur : amplitude du relief et profondeur de
 * l'ombre. Le relief lui-même (turbulence éclairée en rasant, multipliée sur
 * la feuille) est partagé avec la carte et la photo : `core/crumple.tsx`.
 */
const CRUMPLE: Record<"light" | "heavy", CrumpleSettings> = {
  light: { freq: "0.013 0.016", octaves: 4, relief: 1.6, depth: 0.3 },
  heavy: { freq: "0.010 0.013", octaves: 5, relief: 2.7, depth: 0.48 },
};

/**
 * Contour d'une feuille arrachée, en `clip-path`. Le long du bord la position
 * est en %, la profondeur de la dent en px : les dents s'étirent avec la
 * largeur de la note, jamais leur morsure. Le bord gauche mord plus fort —
 * c'est par là que la page a quitté le carnet.
 */
function tornEdge(seed: number): string {
  const rnd = seededRandom(seed);
  const pts: string[] = [];
  const bite = (depth: number) => `${Math.round(rnd() * depth * 10) / 10}px`;
  const along = (i: number, n: number) => `${Math.round((i / n) * 1000) / 10}%`;
  const H = 15; // dents sur les bords horizontaux
  const V = 11; // dents sur les bords verticaux

  for (let i = 0; i <= H; i++) pts.push(`${along(i, H)} ${bite(3)}`);
  for (let i = 1; i <= V; i++) pts.push(`calc(100% - ${bite(3)}) ${along(i, V)}`);
  for (let i = H - 1; i >= 0; i--) pts.push(`${along(i, H)} calc(100% - ${bite(3)})`);
  for (let i = V - 1; i >= 1; i--) pts.push(`${bite(5.5)} ${along(i, V)}`);

  return `polygon(${pts.join(", ")})`;
}

export function StoryCard({
  title = "Carnet de route",
  icon,
  place,
  children,
  hand = true,
  crumple = true,
  attach,
  attachAt,
  attachInk,
  attachFinish = "translucent",
  attachAngle,
  tilt,
  style,
}: StoryCardProps) {
  /* useId() ponctue son identifiant (« :r0: », « «r0» » selon la version de
     React) : illisible dans un url() CSS, on ne garde que l'alphanumérique. */
  const fid = `sc${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const key = `${title}${place ?? ""}`;
  const seed = hashStr(key);
  const level = crumple === true ? "light" : crumple || undefined;
  const angle = tilt ?? jitter(`${key}note`, 1.2);

  return (
    <aside
      className={styles.note}
      style={{ ...(angle ? { transform: `rotate(${angle}deg)` } : null), ...style }}
    >
      <div className={styles.sheet}>
        <div className={styles.paper} style={{ clipPath: tornEdge(seed) }}>
          <div className={styles.inner}>
            <h3 className={styles.title}>
              {icon}
              {title}
            </h3>
            <div className={styles.ruled}>
              <p className={`${styles.body} ${hand ? styles.hand : styles.serif}`}>{children}</p>
              {place && <div className={styles.byline}>— {place}</div>}
            </div>
          </div>
          {level && (
            <div className={styles.crumple} style={{ filter: `url(#${fid})` }} aria-hidden="true" />
          )}
        </div>
      </div>
      {level && (
        <svg className={styles.defs} aria-hidden="true" focusable="false">
          <CrumpleFilter id={fid} seed={seed} {...CRUMPLE[level]} />
        </svg>
      )}
      {attach && (
        <Attachments
          kind={attach}
          at={attachAt}
          ink={attachInk}
          finish={attachFinish}
          angle={attachAngle}
          seed={key}
        />
      )}
    </aside>
  );
}
