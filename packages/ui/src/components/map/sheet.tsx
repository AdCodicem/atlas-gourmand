import { useId, useMemo, type CSSProperties, type ReactNode } from "react";
import styles from "./sheet.module.css";
import { hasWorldMap, worldMap } from "./geo";
import { latAtY, lonAtX, project, type Box } from "./projection";
import { hashStr, jitter, seededRandom } from "../../seed";

/** Les neuf encres du carnet, telles qu'une épingle ou un pays peut les porter. */
export type MapInk =
  "red" | "blue" | "green" | "purple" | "sepia" | "teal" | "rust" | "black" | "bordeaux";

export const MAP_INKS: readonly MapInk[] = [
  "red",
  "blue",
  "green",
  "purple",
  "sepia",
  "teal",
  "rust",
  "black",
  "bordeaux",
];

export const INK_CLASS: Record<MapInk, string> = {
  red: styles.red,
  blue: styles.blue,
  green: styles.green,
  purple: styles.purple,
  sepia: styles.sepia,
  teal: styles.teal,
  rust: styles.rust,
  black: styles.black,
  bordeaux: styles.bordeaux,
};

export const sheetStyles = styles;

/**
 * Encres bonnes à teinter un pays : les neuf, moins le charbon. C'est la seule
 * qui sorte de la règle des 52 % de luminosité (readme) ; en trait ou en tête
 * d'épingle elle tient, mais étalée sur un pays entier elle vire à l'aplat gris
 * et écrase tout ce qu'on pose dessus.
 */
const COUNTRY_INKS = MAP_INKS.filter((i) => i !== "black");

/**
 * L'encre d'un pays, tirée de son code ISO : deux pays voisins ne se teintent
 * pas pareil, et un pays donné garde sa couleur d'une session à l'autre comme
 * d'un écran à l'autre. Elle ne dit rien de ses recettes — l'épingle, elle,
 * porte l'encre de la sienne.
 */
export function countryInk(cc: string): MapInk {
  return COUNTRY_INKS[hashStr(cc) % COUNTRY_INKS.length];
}

/** Inclinaison d'une punaise plantée à la main : toujours la même pour un lieu. */
export function pinAngle(seed: string): number {
  return jitter(`${seed}pin`, 8);
}

/* ===== Quadrillage ======================================================= */

/** Pas possibles du quadrillage, en degrés — du plus large au plus fin. */
const STEPS = [30, 20, 10, 5, 2, 1] as const;

const label = (v: number, pos: string, neg: string) =>
  v === 0 ? "0°" : `${Math.abs(v)}°${v < 0 ? neg : pos}`;

/**
 * Méridiens et parallèles du cadrage courant. Les lignes de Natural Earth sont
 * courbes : chacune est échantillonnée, pas tracée d'un trait. Le pas se resserre
 * avec le zoom — au monde entier tous les 30°, sur une région tous les degrés —
 * pour qu'il y ait toujours de quoi se repérer, jamais de quoi encombrer.
 */
function graticule(camera: Camera) {
  const [vx, vy, vw, vh] = camera.viewBox;
  const wx0 = (vx - camera.tx) / camera.scale;
  const wx1 = (vx + vw - camera.tx) / camera.scale;
  const north = Math.min(89, latAtY((vy - camera.ty) / camera.scale));
  const south = Math.max(-89, latAtY((vy + vh - camera.ty) / camera.scale));
  // La longitude que couvre une abscisse dépend de la latitude où on la lit :
  // on se règle sur le bord le plus proche du pôle, là où les méridiens se
  // serrent, sinon la fenêtre serait tronquée d'un côté.
  const edge = Math.abs(north) > Math.abs(south) ? north : south;
  const west = Math.max(-180, lonAtX(wx0, edge));
  const east = Math.min(180, lonAtX(wx1, edge));

  const span = Math.max(east - west, north - south);
  const step = STEPS.find((s) => s <= span / 5) ?? 1;
  const N = 24;

  const meridians: Array<{ lon: number; d: string }> = [];
  for (let lon = Math.ceil(west / step) * step; lon <= east; lon += step) {
    const pts: string[] = [];
    for (let i = 0; i <= N; i++) {
      const lat = south + ((north - south) * i) / N;
      pts.push(
        project(lon, lat)
          .map((v) => v.toFixed(1))
          .join(" "),
      );
    }
    meridians.push({ lon, d: "M" + pts.join("L") });
  }

  const parallels: Array<{ lat: number; d: string }> = [];
  for (let lat = Math.ceil(south / step) * step; lat <= north; lat += step) {
    const pts: string[] = [];
    for (let i = 0; i <= N; i++) {
      const lon = west + ((east - west) * i) / N;
      pts.push(
        project(lon, lat)
          .map((v) => v.toFixed(1))
          .join(" "),
      );
    }
    parallels.push({ lat, d: "M" + pts.join("L") });
  }

  return { meridians, parallels, north };
}

/** Élargit un cadre jusqu'au format d'affichage, sans jamais le rogner. */
export function fitBox(b: Box, ratio: number): Box {
  const [x, y, w, h] = b;
  if (w / h > ratio) {
    const nh = w / ratio;
    return [x, y - (nh - h) / 2, w, nh];
  }
  const nw = h * ratio;
  return [x - (nw - w) / 2, y, nw, h];
}

export interface Camera {
  /** Cadre fixe du `viewBox` — le monde entier, au format de la feuille */
  viewBox: Box;
  scale: number;
  tx: number;
  ty: number;
  /** Repère monde → pourcentages de la feuille */
  toSheet(pt: readonly [number, number]): [number, number];
}

/** Le déplacement qui amène `frame` au centre de `viewBox`. */
export function cameraOf(viewBox: Box, frame: Box): Camera {
  const scale = viewBox[2] / frame[2];
  const tx = viewBox[0] + viewBox[2] / 2 - scale * (frame[0] + frame[2] / 2);
  const ty = viewBox[1] + viewBox[3] / 2 - scale * (frame[1] + frame[3] / 2);
  return {
    viewBox,
    scale,
    tx,
    ty,
    toSheet: ([x, y]) => [
      ((x * scale + tx - viewBox[0]) / viewBox[2]) * 100,
      ((y * scale + ty - viewBox[1]) / viewBox[3]) * 100,
    ],
  };
}

/**
 * La géographie elle-même : les pays, puis le quadrillage par-dessus — sous les
 * terres il ne se verrait que sur la mer, et la carte perdrait ses repères dès
 * qu'on entre dans un continent. Décorative au sens de l'accessibilité : tout ce
 * qui se navigue au clavier est en HTML par-dessus.
 */
export function MapCanvas({
  camera,
  visited,
  focus,
  tint,
  degrees,
  onCountry,
}: {
  camera: Camera;
  /** Codes ISO2 des pays qui portent au moins une recette */
  visited?: ReadonlySet<string>;
  /** Code ISO2 du pays au centre de la vue */
  focus?: string;
  /** Encre imposée à tous les pays visités — sinon chacun tient la sienne */
  tint?: MapInk;
  /** Taille des graduations en unités du `viewBox` — omise, elles ne sont pas écrites */
  degrees?: number;
  /** Sans lui, les pays ne réagissent pas au clic */
  onCountry?: (code: string) => void;
}) {
  const { viewBox, scale, tx, ty } = camera;
  const countries = hasWorldMap() ? Object.entries(worldMap()) : [];
  const grid = useMemo(() => graticule(camera), [camera]);
  const toVB = (pt: readonly [number, number]) => [pt[0] * scale + tx, pt[1] * scale + ty];

  return (
    <svg className={styles.map} viewBox={viewBox.join(" ")} aria-hidden="true">
      <g
        className={styles.cam}
        style={{
          transform: `translate(${tx.toFixed(3)}px, ${ty.toFixed(3)}px) scale(${scale.toFixed(4)})`,
        }}
      >
        {countries.map(([cc, c]) => (
          <path
            key={cc}
            className={[styles.country, visited?.has(cc) && INK_CLASS[tint ?? countryInk(cc)]]
              .filter(Boolean)
              .join(" ")}
            data-visited={visited?.has(cc) || undefined}
            data-focus={cc === focus || undefined}
            data-live={onCountry ? "" : undefined}
            transform={`translate(${c.x} ${c.y}) scale(${c.k})`}
            d={c.d}
            vectorEffect="non-scaling-stroke"
            onClick={onCountry && visited?.has(cc) ? () => onCountry(cc) : undefined}
          />
        ))}
        <path
          className={styles.graticule}
          d={[...grid.meridians, ...grid.parallels].map((l) => l.d).join("")}
          vectorEffect="non-scaling-stroke"
        />
      </g>

      {/* Les graduations se lisent le long des bords de la feuille — méridiens
          en haut, parallèles à droite — et sont hors du cadrage, sans quoi elles
          glisseraient avec la carte. */}
      {degrees !== undefined && (
        <g className={styles.degrees} style={{ fontSize: `${degrees}px` }}>
          {grid.meridians.map(({ lon }) => {
            const [x] = toVB(project(lon, grid.north));
            if (x < viewBox[0] + degrees * 1.6 || x > viewBox[0] + viewBox[2] - degrees * 1.6) {
              return null;
            }
            return (
              <text key={`m${lon}`} x={x} y={viewBox[1] + degrees * 1.5} textAnchor="middle">
                {label(lon, "E", "O")}
              </text>
            );
          })}
          {grid.parallels.map(({ lat }) => {
            const [, y] = toVB(project(0, lat));
            if (y < viewBox[1] + degrees * 2.4 || y > viewBox[1] + viewBox[3] - degrees)
              return null;
            return (
              /* Les parallèles se lisent au bord DROIT : le coin bas-gauche est
                 à la rose des vents. */
              <text
                key={`p${lat}`}
                x={viewBox[0] + viewBox[2] - degrees * 0.5}
                y={y + degrees * 0.35}
                textAnchor="end"
              >
                {label(lat, "N", "S")}
              </text>
            );
          })}
        </g>
      )}
    </svg>
  );
}

/**
 * La punaise, plantée dans le papier. Elle est ancrée par sa pointe : le petit
 * cercle d'ombre du bas marque le lieu au point près, la tête se lit au-dessus
 * sans le couvrir, et l'inclinaison tourne autour de la pointe — c'est la main
 * qui a poussé de travers, le lieu n'a pas bougé.
 *
 * `clip` remplace la tête par une pince à mémo : de quoi tenir une photo.
 * Matière photoréaliste d'un objet posé dans le carnet — même écart documenté
 * que les fixations de `Polaroid` (readme, VISUAL FOUNDATIONS).
 */
export function PinMark({
  ink,
  angle = 0,
  clip,
  className,
}: {
  ink?: MapInk;
  /** Angle d'accroche en degrés, autour de la pointe */
  angle?: number;
  /** Pince à mémo au lieu de la tête ronde */
  clip?: boolean;
  className?: string;
}) {
  /* useId() ponctue son identifiant : illisible dans un url(), on ne garde que
     l'alphanumérique. */
  const uid = `pn${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <span
      className={[styles.mark, ink && INK_CLASS[ink], className].filter(Boolean).join(" ")}
      aria-hidden="true"
    >
      <svg viewBox="0 0 18 24" focusable="false">
        <defs>
          {clip ? (
            <linearGradient id={uid} x1="0.1" y1="0" x2="0.85" y2="1">
              <stop offset="0" style={{ stopColor: "var(--pin-metal-hi)" }} />
              <stop offset="0.45" style={{ stopColor: "var(--pin-metal-mid)" }} />
              <stop offset="1" style={{ stopColor: "var(--pin-metal-lo)" }} />
            </linearGradient>
          ) : (
            <radialGradient id={uid} cx="0.36" cy="0.28" r="0.8">
              <stop offset="0" style={{ stopColor: "var(--pin-hi)" }} />
              <stop offset="0.55" style={{ stopColor: "var(--pin-mid)" }} />
              <stop offset="1" style={{ stopColor: "var(--pin-lo)" }} />
            </radialGradient>
          )}
        </defs>
        {/* L'ombre de contact reste plaquée au papier : elle ne tourne pas. */}
        <ellipse className={styles.contact} cx="9" cy="23.3" rx="3" ry="1.05" />
        <g transform={`rotate(${angle} 9 23.3)`}>
          <path
            className={styles.needle}
            d={clip ? "M8.2 13.6 9 23.3 9.8 13.6Z" : "M8.2 12.2 9 23.3 9.8 12.2Z"}
          />
          {clip ? (
            /* La pince déborde la boîte de l'épingle : c'est une mâchoire, elle
               doit être plus large que la photo n'est étroite. */
            <>
              <rect x="-2.4" y="6.2" width="22.8" height="8" rx="1.6" fill={`url(#${uid})`} />
              <path className={styles.slit} d="M-0.4 8.5H18.4" />
              <path className={styles.gleam} d="M-0.8 11.6H8.4" />
              <rect
                className={styles.rim}
                x="-2.4"
                y="6.2"
                width="22.8"
                height="8"
                rx="1.6"
                fill="none"
              />
            </>
          ) : (
            <>
              <circle cx="9" cy="7.3" r="6" fill={`url(#${uid})`} />
              <circle className={styles.rim} cx="9" cy="7.3" r="5.75" fill="none" />
              <ellipse
                className={styles.gloss}
                cx="6.7"
                cy="5"
                rx="2.1"
                ry="1.25"
                transform="rotate(-33 6.7 5)"
              />
            </>
          )}
        </g>
      </svg>
    </span>
  );
}

/**
 * La rose des vents, dans un coin de la feuille. Elle ne suit pas le zoom :
 * une rose est imprimée sur le papier, elle ne grandit pas quand on approche
 * la carte de ses yeux. Trait fin, quatre points principaux et quatre
 * intermédiaires, le nord seul nommé — de quoi orienter, pas de quoi décorer.
 */
export function CompassRose({ className }: { className?: string }) {
  return (
    <span className={[styles.rose, className].filter(Boolean).join(" ")} aria-hidden="true">
      {/* Le cadre serre le dessin — du N aux pointes — pour que le coin de la
          feuille soit vraiment le coin de la rose : une marge vide dans le
          `viewBox` la ferait flotter loin du bord. */}
      <svg viewBox="8 3 48 57" focusable="false">
        <circle className={styles.roseRing} cx="32" cy="36" r="21.5" />
        <circle className={styles.roseRing} cx="32" cy="36" r="16.5" />
        {[45, 135, 225, 315].map((a) => (
          <g key={a} transform={`rotate(${a} 32 36)`}>
            <path className={styles.roseLight} d="M32 21.5 33.4 34.6 32 36Z" />
            <path className={styles.roseDark} d="M32 21.5 30.6 34.6 32 36Z" />
          </g>
        ))}
        {[0, 90, 180, 270].map((a) => (
          <g key={a} transform={`rotate(${a} 32 36)`}>
            <path className={styles.roseLight} d="M32 13 34 34 32 36Z" />
            <path className={styles.roseDark} d="M32 13 30 34 32 36Z" />
          </g>
        ))}
        <circle className={styles.roseHub} cx="32" cy="36" r="1.7" />
        <text className={styles.roseN} x="32" y="10.6" textAnchor="middle">
          N
        </text>
      </svg>
    </span>
  );
}

/* ===== Usure du papier =================================================== */

/** Usure du papier — `true` vaut "light". */
export type MapWear = boolean | "light" | "heavy";

/**
 * Les plis de la carte. Leur position dérive de la graine : une carte donnée
 * se plie toujours au même endroit, jamais d'aléatoire au rendu.
 */
export function foldVars(seed: string): CSSProperties {
  const rng = seededRandom(hashStr(seed));
  return {
    "--fold-1": `${24 + rng() * 2.2}%`,
    "--fold-2": `${49 + rng() * 2.2}%`,
    "--fold-3": `${74 + rng() * 2.2}%`,
    "--fold-h": `${48 + rng() * 3}%`,
  } as CSSProperties;
}

/** Froissage — un seul curseur : amplitude du relief, profondeur de l'ombre. */
const CRUMPLE = {
  light: { freq: "0.019 0.024", octaves: 4, relief: 1.5, depth: 0.3 },
  heavy: { freq: "0.014 0.018", octaves: 5, relief: 2.6, depth: 0.46 },
} as const;

/**
 * Relief du papier chiffonné, repris de `StoryCard` : `turbulence` (et non
 * `fractalNoise`) parce que ses passages par zéro forment des arêtes — ce sont
 * les plis. Éclairé en rasant, il donne creux sombres et crêtes claires, que la
 * couche du dessus multiplie sur la carte. Une carte qu'on plie et replie ne
 * garde pas que ses huit plis droits : elle se chiffonne entre eux.
 */
function CrumpleFilter({
  id,
  seed,
  level,
}: {
  id: string;
  seed: number;
  level: "light" | "heavy";
}) {
  const { freq, octaves, relief, depth } = CRUMPLE[level];
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%">
      <feTurbulence
        type="turbulence"
        baseFrequency={freq}
        numOctaves={octaves}
        seed={seed % 9973}
        result="folds"
      />
      <feDiffuseLighting
        in="folds"
        surfaceScale={relief}
        diffuseConstant="1.12"
        lightingColor="#ffffff"
        result="lit"
      >
        <feDistantLight azimuth="228" elevation="58" />
      </feDiffuseLighting>
      <feComponentTransfer in="lit" result="soft">
        <feFuncR type="linear" slope={depth} intercept={1 - depth} />
        <feFuncG type="linear" slope={depth} intercept={1 - depth} />
        <feFuncB type="linear" slope={depth} intercept={1 - depth} />
      </feComponentTransfer>
      <feComposite in="soft" in2="SourceGraphic" operator="in" />
    </filter>
  );
}

export function Wear({ level, seed = "" }: { level: MapWear; seed?: string }): ReactNode {
  const fid = `wr${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  if (!level) return null;
  const heavy = level === "heavy";
  return (
    <>
      <span className={styles.crumple} style={{ filter: `url(#${fid})` }} aria-hidden="true" />
      <span
        className={[styles.wear, heavy && styles.heavy].filter(Boolean).join(" ")}
        aria-hidden="true"
      />
      <svg className={styles.defs} aria-hidden="true" focusable="false">
        <CrumpleFilter id={fid} seed={hashStr(seed)} level={heavy ? "heavy" : "light"} />
      </svg>
    </>
  );
}
