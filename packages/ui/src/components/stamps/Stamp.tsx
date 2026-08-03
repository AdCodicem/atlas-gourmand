import { useId, type CSSProperties, type ReactNode } from "react";
import styles from "./Stamp.module.css";
import {
  STAMP_MOTIFS,
  resolveCuratedMotifId,
  lookupCountryMap,
  normalizeName,
  type StampMotifId,
} from "./motifs";

export type StampShape =
  | "round"
  | "rect"
  | "oval"
  | "hex"
  | "triangle"
  | "diamond"
  | "octagon"
  | "trapeze"
  | "postage"
  | "banner";
export type StampInk =
  | "red"
  | "blue"
  | "green"
  | "purple"
  | "sepia"
  | "teal"
  | "rust"
  | "black"
  | "bordeaux";

export const STAMP_SHAPES: StampShape[] = [
  "round",
  "rect",
  "oval",
  "hex",
  "triangle",
  "diamond",
  "octagon",
  "trapeze",
  "postage",
  "banner",
];

/**
 * Tampon « visa » — signature visuelle du carnet. Chaque tampon porte
 * obligatoirement un motif illustré du pays : dessin de la bibliothèque
 * interne, sinon silhouette du pays (si `@atlas-gourmand/ui/country-maps`
 * est importé), sinon rose des vents. Les textes sont contraints dans les
 * bordures (réduction + compression), et suivent la bordure sur les formes
 * complexes (arcs inscrits, bords du triangle). L'usure de l'encre est
 * déterministe : la graine dérive du pays/région, deux tampons ne sont
 * jamais usés pareil mais chaque tampon est stable entre rendus.
 * @startingPoint section="Tampons" subtitle="10 formes × 9 encres, motif du pays, encre usée à 2 niveaux" viewport="820x560"
 */
export interface StampProps {
  /** Forme : "round" (défaut) | "rect" | "oval" | "hex" | "triangle" | "diamond" | "octagon" | "trapeze" | "postage" | "banner" */
  shape?: StampShape;
  /** Encre : "red" | "blue" | "green" | "purple" | "sepia" | "teal" | "rust" | "black" | "bordeaux" — une seule encre par tampon */
  ink?: StampInk;
  /** Pays, en capitales sur le tampon (ex: "Việt Nam") */
  country: string;
  /** Région/ville (ex: "Hanoï") */
  region?: string;
  /** Date manuscrite (ex: "12 mars 2026") */
  date?: string;
  /** Motif illustré — id de la bibliothèque ; défaut : motif du pays, puis silhouette carte, puis rose des vents */
  motif?: StampMotifId;
  /** Mention douanière détournée (ex: "DÉGUSTÉ SUR PLACE") — défaut : choisie automatiquement, stable par pays */
  mention?: string;
  /** Code fictif façon visa (ex: "HAN · VN") — défaut dérivé du pays/région ; "" pour le masquer */
  code?: string;
  /** Rayon d'angle des formes à bords droits (rect, hex, triangle, diamond, octagon, trapeze, banner). Défaut selon la forme */
  radius?: number;
  /** Largeur px (défaut selon la forme) */
  size?: number;
  /** Rotation degrés — utiliser --tilt-1..3 (−3 à 2) */
  tilt?: number;
  /** Encre usée : true = "light" (défaut) | "heavy" (usure marquée + double frappe fantôme) | false = rendu net */
  worn?: boolean | "light" | "heavy";
  /** Animation « coup de tampon » à l'apparition */
  animate?: boolean;
  /** Remplace le motif illustré par un symbole custom (icône Lucide) */
  children?: ReactNode;
  style?: CSSProperties;
}

const INKS: Record<StampInk, string> = {
  red: "var(--visa-red)",
  blue: "var(--visa-blue)",
  green: "var(--visa-green)",
  purple: "var(--visa-purple)",
  sepia: "var(--visa-sepia)",
  teal: "var(--visa-teal)",
  rust: "var(--visa-rust)",
  black: "var(--visa-black)",
  bordeaux: "var(--visa-bordeaux)",
};
const SOFT_INKS: Record<StampInk, string> = {
  red: "var(--visa-red-soft)",
  blue: "var(--visa-blue-soft)",
  green: "var(--visa-green-soft)",
  purple: "var(--visa-purple-soft)",
  sepia: "var(--visa-sepia-soft)",
  teal: "var(--visa-teal-soft)",
  rust: "var(--visa-rust-soft)",
  black: "var(--visa-black-soft)",
  bordeaux: "var(--visa-bordeaux-soft)",
};
const T: CSSProperties = {
  fontFamily: "var(--font-body)",
  fontWeight: 700,
  textTransform: "uppercase",
};
const T2: CSSProperties = { ...T, fontWeight: 600 };
const HAND: CSSProperties = { fontFamily: "var(--font-hand)", fontWeight: 400 };

const MENTIONS = [
  "DÉGUSTÉ SUR PLACE",
  "ESCALE GOURMANDE",
  "ARRIVÉE EN CUISINE",
  "SAVEURS EXPLORÉES",
  "CARNET DE ROUTE",
  "GOÛTÉ ET APPROUVÉ",
];

function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/**
 * Taille de police pour tenir dans `budget` px (≈ `factor` em/glyphe +
 * interlettrage) ; si l'estimation frôle le budget, `textLength` comprime le
 * rendu pour garantir zéro débordement quelle que soit la police chargée.
 */
function fitText(text: string, maxFs: number, budget: number, ls: number, factor = 0.72) {
  const n = Math.max(1, text.length);
  const fs = Math.max(5.5, Math.min(maxFs, (budget - ls * (n - 1)) / (n * factor)));
  const est = n * fs * factor + ls * (n - 1);
  return {
    fontSize: Math.round(fs * 10) / 10,
    textLength: est > budget * 0.95 ? budget : undefined,
  };
}

function FitText({
  x,
  y,
  text,
  maxFs,
  budget,
  ls = 0,
  factor,
  style,
  anchor = "middle",
}: {
  x: number;
  y: number;
  text: string;
  maxFs: number;
  budget: number;
  ls?: number;
  factor?: number;
  style: CSSProperties;
  anchor?: "middle" | "end";
}) {
  const { fontSize, textLength } = fitText(text, maxFs, budget, ls, factor);
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill="currentColor"
      textLength={textLength}
      lengthAdjust={textLength ? "spacingAndGlyphs" : undefined}
      style={{ ...style, fontSize, letterSpacing: ls }}
    >
      {text}
    </text>
  );
}

/** Texte le long d'un chemin (arc inscrit ou bord de forme), taille contrainte. */
function PathText({
  id,
  d,
  text,
  maxFs,
  budget,
  ls = 0,
  style,
}: {
  id: string;
  d: string;
  text: string;
  maxFs: number;
  budget: number;
  ls?: number;
  style: CSSProperties;
}) {
  const { fontSize } = fitText(text, maxFs, budget, ls);
  return (
    <>
      <path id={id} d={d} fill="none" />
      <text fill="currentColor" style={{ ...style, fontSize, letterSpacing: ls }}>
        <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
          {text}
        </textPath>
      </text>
    </>
  );
}

/** Étoile pleine à 4 branches — séparateur d'anneau. */
const star = (x: number, y: number, r: number) => (
  <path
    d={`M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z`}
    fill="currentColor"
    stroke="none"
  />
);

/** Réglages d'usure par niveau : déplacement des traits, mouchetis, pression. */
const WEAR = {
  light: { disp: 1.4, grain: [2.5, -0.35], press: [1.2, 0.25] },
  heavy: { disp: 2.2, grain: [3, -0.7], press: [1.6, -0.05] },
  ghost: { disp: 5, grain: [3.4, -1.45], press: [2.2, -0.5] },
} as const;

/**
 * Filtre « encre usée » — trois bruits superposés, tous déterministes (la
 * graine dérive du pays/région) : déplacement des traits (bords rugueux,
 * bavure sans flou), mouchetis fin (le papier absorbe mal par endroits) et
 * nappes larges plus pâles (pression inégale du coup de tampon).
 */
function WearFilter({ id, seed, level }: { id: string; seed: number; level: keyof typeof WEAR }) {
  const { disp, grain, press } = WEAR[level];
  return (
    <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.055"
        numOctaves={2}
        seed={seed % 9973}
        result="rough"
      />
      <feDisplacementMap
        in="SourceGraphic"
        in2="rough"
        scale={disp}
        xChannelSelector="R"
        yChannelSelector="G"
        result="ink"
      />
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.32"
        numOctaves={3}
        seed={(seed + 31) % 9973}
        result="grain"
      />
      <feComponentTransfer in="grain" result="grainA">
        <feFuncA type="linear" slope={grain[0]} intercept={grain[1]} />
      </feComponentTransfer>
      <feComposite in="ink" in2="grainA" operator="in" result="inked" />
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.008"
        numOctaves={2}
        seed={(seed + 67) % 9973}
        result="press"
      />
      <feComponentTransfer in="press" result="pressA">
        <feFuncA type="linear" slope={press[0]} intercept={press[1]} />
      </feComponentTransfer>
      <feComposite in="inked" in2="pressA" operator="in" />
    </filter>
  );
}

/** Code fictif façon visa : 3 lettres de la ville · initiales du pays. */
function defaultCode(country: string, region?: string): string {
  const up = (s: string) =>
    normalizeName(s)
      .toUpperCase()
      .replace(/[^A-Z ]/g, "");
  const c = up(country).trim();
  const cc = c.includes(" ")
    ? c
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .slice(0, 3)
    : c.slice(0, 2);
  const r = up(region || country).replace(/\s+/g, "");
  return `${r.slice(0, 3)} · ${cc}`;
}

const rnd = (v: number) => Math.round(v * 10) / 10;

/** Polygone à angles arrondis (quadratiques aux sommets). */
function roundedPolyPath(pts: Array<[number, number]>, r: number): string {
  if (r <= 0) return "M" + pts.map(([x, y]) => `${rnd(x)} ${rnd(y)}`).join("L") + "Z";
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const prev = pts[(i + n - 1) % n];
    const next = pts[(i + 1) % n];
    const l1 = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    const l2 = Math.hypot(next[0] - p[0], next[1] - p[1]);
    const rr = Math.min(r, l1 / 2, l2 / 2);
    const ax = p[0] - ((p[0] - prev[0]) / l1) * rr;
    const ay = p[1] - ((p[1] - prev[1]) / l1) * rr;
    const bx = p[0] + ((next[0] - p[0]) / l2) * rr;
    const by = p[1] + ((next[1] - p[1]) / l2) * rr;
    d +=
      (i === 0 ? `M${rnd(ax)} ${rnd(ay)}` : `L${rnd(ax)} ${rnd(ay)}`) +
      `Q${rnd(p[0])} ${rnd(p[1])} ${rnd(bx)} ${rnd(by)}`;
  }
  return d + "Z";
}

/** Bord dentelé de timbre-poste (bosses demi-circulaires vers l'extérieur). */
function scallopRect(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  nx: number,
  ny: number,
): string {
  const gx = (w - nx * 2 * r) / (nx + 1);
  const gy = (h - ny * 2 * r) / (ny + 1);
  let d = `M ${x} ${y} h ${gx}`;
  for (let i = 0; i < nx; i++) d += ` a ${r} ${r} 0 0 1 ${2 * r} 0 h ${gx}`;
  d += ` v ${gy}`;
  for (let i = 0; i < ny; i++) d += ` a ${r} ${r} 0 0 1 0 ${2 * r} v ${gy}`;
  d += ` h ${-gx}`;
  for (let i = 0; i < nx; i++) d += ` a ${r} ${r} 0 0 1 ${-2 * r} 0 h ${-gx}`;
  d += ` v ${-gy}`;
  for (let i = 0; i < ny; i++) d += ` a ${r} ${r} 0 0 1 0 ${-2 * r} v ${-gy}`;
  return d + " Z";
}

const polyPts = (angles: number[], r: number): Array<[number, number]> =>
  angles.map((a) => {
    const t = ((a - 90) * Math.PI) / 180;
    return [100 + r * Math.cos(t), 100 + r * Math.sin(t)];
  });
const hexPts = (r: number) => polyPts([0, 60, 120, 180, 240, 300], r);
const octPts = (r: number) => polyPts([-22.5, 22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5], r);

const DEFAULT_W: Record<StampShape, number> = {
  round: 160,
  rect: 210,
  oval: 220,
  hex: 160,
  triangle: 175,
  diamond: 170,
  octagon: 165,
  trapeze: 195,
  postage: 155,
  banner: 215,
};
const VIEWBOX: Record<StampShape, [number, number]> = {
  round: [200, 200],
  rect: [260, 160],
  oval: [260, 160],
  hex: [200, 200],
  triangle: [200, 170],
  diamond: [200, 200],
  octagon: [200, 200],
  trapeze: [240, 170],
  postage: [200, 240],
  banner: [260, 190],
};
const DEFAULT_RADIUS: Record<StampShape, number> = {
  round: 0,
  oval: 0,
  postage: 0,
  rect: 7,
  banner: 4,
  hex: 3,
  triangle: 4,
  diamond: 3,
  octagon: 3,
  trapeze: 4,
};
/** Zone du motif par forme : translate(x y) scale(s) d'un repère 100×100. */
const MOTIF_BOX: Record<StampShape, { x: number; y: number; s: number }> = {
  round: { x: 65, y: 56, s: 0.7 },
  rect: { x: 22, y: 32, s: 0.9 },
  oval: { x: 99, y: 44, s: 0.62 },
  hex: { x: 71, y: 82, s: 0.58 },
  triangle: { x: 77.5, y: 70, s: 0.45 },
  diamond: { x: 74, y: 46, s: 0.52 },
  octagon: { x: 71, y: 84, s: 0.58 },
  trapeze: { x: 92, y: 42, s: 0.56 },
  postage: { x: 69, y: 92, s: 0.62 },
  banner: { x: 105, y: 46, s: 0.5 },
};

export function Stamp({
  shape = "round",
  ink = "red",
  country = "",
  region = "",
  date,
  motif,
  mention,
  code,
  radius,
  size,
  tilt = 0,
  worn = true,
  animate = false,
  children,
  style,
}: StampProps) {
  const uid = useId().replace(/[^a-zA-Z0-9-]/g, "");
  const wornLevel = worn === false ? undefined : worn === true ? "light" : worn;
  const cls = `${styles.stamp}${wornLevel ? ` ${styles.worn}` : ""}${animate ? ` ${styles.animate}` : ""}`;
  const cc = "currentColor";

  const curatedId = motif ?? resolveCuratedMotifId(country);
  const mapD = curatedId ? undefined : lookupCountryMap(country);
  const motifId: StampMotifId = curatedId ?? "boussole";
  const seed = hashStr(normalizeName(country + (region || "")));
  const mentionText = mention ?? MENTIONS[seed % MENTIONS.length];
  const codeText = code ?? defaultCode(country, region || undefined);
  const sub = [region, codeText].filter(Boolean).join(" · ");
  const visaNo = `N° ${1000 + (seed % 9000)}`;

  const [vw, vh] = VIEWBOX[shape];
  const box = MOTIF_BOX[shape];
  const rad = radius ?? DEFAULT_RADIUS[shape];
  const w = size || DEFAULT_W[shape];
  const h = Math.round(w * (vh / vw));

  const motifArt = () => {
    if (children) return null;
    const tf = `translate(${box.x} ${box.y}) scale(${box.s})`;
    if (mapD) {
      return (
        <g data-motif="carte-monde" transform={tf}>
          <path
            d={mapD}
            fill={SOFT_INKS[ink] ?? "none"}
            stroke={cc}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
        </g>
      );
    }
    return (
      <g
        data-motif={motifId}
        transform={tf}
        fill="none"
        stroke={cc}
        strokeWidth={3.1}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {STAMP_MOTIFS[motifId].art}
      </g>
    );
  };

  // Décalage/rotation de la double frappe fantôme — dérivés de la graine
  // pour que chaque tampon rebondisse différemment.
  const ghostDx = 2.5 + (seed % 5);
  const ghostDy = -(1.5 + ((seed >> 3) % 4));
  const ghostRot = (((seed >> 5) % 7) - 3) * 0.4;

  const wrap = (svg: ReactNode) => (
    <span
      className={cls}
      role="img"
      aria-label={`Tampon ${country}${region ? `, ${region}` : ""}`}
      data-shape={shape}
      style={{
        color: INKS[ink] ?? ink,
        width: w,
        height: h,
        transform: tilt ? `rotate(${tilt}deg)` : undefined,
        ...style,
      }}
    >
      <svg viewBox={`0 0 ${vw} ${vh}`} width={w} height={h}>
        {wornLevel ? (
          <>
            <defs>
              <g id={`${uid}art`}>{svg}</g>
              <WearFilter id={`${uid}wear`} seed={seed} level={wornLevel} />
              {wornLevel === "heavy" && (
                <WearFilter id={`${uid}ghost`} seed={seed + 101} level="ghost" />
              )}
            </defs>
            {wornLevel === "heavy" && (
              <use
                href={`#${uid}art`}
                filter={`url(#${uid}ghost)`}
                opacity={0.3}
                transform={`translate(${ghostDx} ${ghostDy}) rotate(${ghostRot} ${vw / 2} ${vh / 2})`}
              />
            )}
            <use href={`#${uid}art`} filter={`url(#${uid}wear)`} />
          </>
        ) : (
          svg
        )}
      </svg>
      {children && (
        <span
          className={styles.center}
          style={{
            left: `${(((box.x + 50 * box.s) / vw) * 100).toFixed(1)}%`,
            top: `${(((box.y + 50 * box.s) / vh) * 100).toFixed(1)}%`,
            width: `${((100 * box.s) / vw) * 100}%`,
            height: `${((100 * box.s) / vh) * 100}%`,
          }}
        >
          {children}
        </span>
      )}
    </span>
  );

  if (shape === "rect") {
    return wrap(
      <>
        <rect
          x="5"
          y="5"
          width="250"
          height="150"
          rx={rad}
          fill="none"
          stroke={cc}
          strokeWidth="3.5"
        />
        <rect
          x="14"
          y="14"
          width="232"
          height="132"
          rx={rad * 0.45}
          fill="none"
          stroke={cc}
          strokeWidth="1.5"
        />
        {motifArt()}
        <path
          d="M116 26 V134"
          fill="none"
          stroke={cc}
          strokeWidth="1.5"
          strokeDasharray="1 7"
          strokeLinecap="round"
        />
        <FitText x={181} y={34} text={mentionText} maxFs={7.5} budget={116} ls={1.8} style={T2} />
        <FitText x={181} y={62} text={country} maxFs={19} budget={118} ls={1.5} style={T} />
        {region && (
          <FitText x={181} y={82} text={region} maxFs={11} budget={116} ls={2.2} style={T2} />
        )}
        <circle cx="139" cy="100" r="2" fill={cc} />
        <path
          d="M141 100 H215"
          fill="none"
          stroke={cc}
          strokeWidth="1.5"
          strokeDasharray="3 6"
          strokeLinecap="round"
        />
        <path
          d="M212 95 L221 100 L212 105"
          fill="none"
          stroke={cc}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {date ? (
          <FitText x={181} y={124} text={date} maxFs={15} budget={116} factor={0.55} style={HAND} />
        ) : (
          <FitText x={181} y={122} text={visaNo} maxFs={10} budget={116} ls={2} style={T2} />
        )}
        <FitText x={181} y={139} text={codeText} maxFs={7.5} budget={116} ls={1.5} style={T2} />
      </>,
    );
  }

  if (shape === "oval") {
    return wrap(
      <>
        <ellipse cx="130" cy="80" rx="124" ry="74" fill="none" stroke={cc} strokeWidth="3.5" />
        <ellipse cx="130" cy="80" rx="105" ry="55" fill="none" stroke={cc} strokeWidth="1.5" />
        <PathText
          id={`${uid}t`}
          d="M 18,80 A 112,62 0 0 1 242,80"
          text={country}
          maxFs={11}
          budget={200}
          ls={2.5}
          style={T}
        />
        <PathText
          id={`${uid}b`}
          d="M 14,80 A 116,66 0 0 0 246,80"
          text={sub}
          maxFs={9}
          budget={200}
          ls={2}
          style={T2}
        />
        {star(20, 80, 3.5)}
        {star(240, 80, 3.5)}
        {motifArt()}
        {date ? (
          <FitText x={130} y={119} text={date} maxFs={13} budget={130} factor={0.55} style={HAND} />
        ) : (
          <FitText
            x={130}
            y={117}
            text={mentionText}
            maxFs={6.5}
            budget={130}
            ls={1.2}
            style={T2}
          />
        )}
      </>,
    );
  }

  if (shape === "hex") {
    return wrap(
      <>
        <path d={roundedPolyPath(hexPts(94), rad)} fill="none" stroke={cc} strokeWidth="3.5" />
        <path
          d={roundedPolyPath(hexPts(83), rad * 0.7)}
          fill="none"
          stroke={cc}
          strokeWidth="1.5"
        />
        <PathText
          id={`${uid}m`}
          d="M 37,100 A 63,63 0 0 1 163,100"
          text={mentionText}
          maxFs={7.5}
          budget={150}
          ls={1.6}
          style={T2}
        />
        <FitText x={100} y={76} text={country} maxFs={15} budget={130} ls={1.5} style={T} />
        {motifArt()}
        {date && (
          <FitText x={100} y={152} text={date} maxFs={12} budget={96} factor={0.55} style={HAND} />
        )}
        <PathText
          id={`${uid}s`}
          d="M 34,100 A 66,66 0 0 0 166,100"
          text={sub}
          maxFs={9}
          budget={150}
          ls={1.8}
          style={T2}
        />
      </>,
    );
  }

  if (shape === "triangle") {
    const outer: Array<[number, number]> = [
      [100, 10],
      [188, 162],
      [12, 162],
    ];
    const inner: Array<[number, number]> = [
      [100, 25.2],
      [174.8, 154.4],
      [25.2, 154.4],
    ];
    return wrap(
      <>
        <path d={roundedPolyPath(outer, rad)} fill="none" stroke={cc} strokeWidth="3.5" />
        <path d={roundedPolyPath(inner, rad * 0.7)} fill="none" stroke={cc} strokeWidth="1.5" />
        {star(100, 42, 3)}
        {motifArt()}
        <PathText
          id={`${uid}l`}
          d="M 46.4,143.6 L 102.2,47.3"
          text={country}
          maxFs={11.5}
          budget={100}
          ls={1.8}
          style={T}
        />
        <PathText
          id={`${uid}r`}
          d="M 97.8,47.3 L 153.6,143.6"
          text={sub}
          maxFs={8.5}
          budget={100}
          ls={1.5}
          style={T2}
        />
        {date && (
          <FitText
            x={100}
            y={138}
            text={date}
            maxFs={11.5}
            budget={110}
            factor={0.55}
            style={HAND}
          />
        )}
      </>,
    );
  }

  if (shape === "diamond") {
    const outer: Array<[number, number]> = [
      [100, 6],
      [194, 100],
      [100, 194],
      [6, 100],
    ];
    const inner: Array<[number, number]> = [
      [100, 17.3],
      [182.7, 100],
      [100, 182.7],
      [17.3, 100],
    ];
    return wrap(
      <>
        <path d={roundedPolyPath(outer, rad)} fill="none" stroke={cc} strokeWidth="3.5" />
        <path d={roundedPolyPath(inner, rad * 0.7)} fill="none" stroke={cc} strokeWidth="1.5" />
        {star(100, 36, 3.5)}
        {motifArt()}
        <FitText x={100} y={112} text={country} maxFs={14} budget={126} ls={1.5} style={T} />
        {date && (
          <FitText
            x={100}
            y={128}
            text={date}
            maxFs={10.5}
            budget={96}
            factor={0.55}
            style={HAND}
          />
        )}
        <PathText
          id={`${uid}s`}
          d="M 44,100 A 56,56 0 0 0 156,100"
          text={sub}
          maxFs={8.5}
          budget={130}
          ls={1.5}
          style={T2}
        />
      </>,
    );
  }

  if (shape === "octagon") {
    return wrap(
      <>
        <path d={roundedPolyPath(octPts(94), rad)} fill="none" stroke={cc} strokeWidth="3.5" />
        <path
          d={roundedPolyPath(octPts(83), rad * 0.7)}
          fill="none"
          stroke={cc}
          strokeWidth="1.5"
        />
        <PathText
          id={`${uid}m`}
          d="M 32,100 A 68,68 0 0 1 168,100"
          text={mentionText}
          maxFs={7.5}
          budget={160}
          ls={1.6}
          style={T2}
        />
        <FitText x={100} y={78} text={country} maxFs={15} budget={139} ls={1.5} style={T} />
        {star(27, 100, 3)}
        {star(173, 100, 3)}
        {motifArt()}
        {date && (
          <FitText x={100} y={154} text={date} maxFs={12} budget={99} factor={0.55} style={HAND} />
        )}
        <PathText
          id={`${uid}s`}
          d="M 30,100 A 70,70 0 0 0 170,100"
          text={sub}
          maxFs={9.5}
          budget={160}
          ls={1.8}
          style={T2}
        />
      </>,
    );
  }

  if (shape === "trapeze") {
    const outer: Array<[number, number]> = [
      [52, 8],
      [188, 8],
      [232, 162],
      [8, 162],
    ];
    const inner: Array<[number, number]> = [
      [60, 20],
      [180, 20],
      [216, 150],
      [24, 150],
    ];
    return wrap(
      <>
        <path d={roundedPolyPath(outer, rad)} fill="none" stroke={cc} strokeWidth="3.5" />
        <path d={roundedPolyPath(inner, rad * 0.7)} fill="none" stroke={cc} strokeWidth="1.5" />
        <FitText x={120} y={36} text={mentionText} maxFs={7.5} budget={115} ls={1.6} style={T2} />
        {motifArt()}
        <FitText x={120} y={112} text={country} maxFs={15} budget={150} ls={1.8} style={T} />
        <FitText x={120} y={130} text={sub} maxFs={9.5} budget={160} ls={1.8} style={T2} />
        {date && (
          <FitText x={120} y={146} text={date} maxFs={12} budget={170} factor={0.55} style={HAND} />
        )}
      </>,
    );
  }

  if (shape === "postage") {
    return wrap(
      <>
        <path
          d={scallopRect(14, 14, 172, 212, 6, 7, 9)}
          fill="none"
          stroke={cc}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <rect x="26" y="26" width="148" height="188" fill="none" stroke={cc} strokeWidth="1.5" />
        <FitText x={100} y={46} text={mentionText} maxFs={7.5} budget={136} ls={1.6} style={T2} />
        <FitText x={100} y={70} text={country} maxFs={17} budget={136} ls={1.8} style={T} />
        {motifArt()}
        <FitText x={100} y={180} text={sub} maxFs={9.5} budget={136} ls={1.8} style={T2} />
        {date && (
          <FitText x={100} y={202} text={date} maxFs={14} budget={136} factor={0.55} style={HAND} />
        )}
      </>,
    );
  }

  if (shape === "banner") {
    return wrap(
      <>
        <rect
          x="16"
          y="10"
          width="228"
          height="114"
          rx={rad}
          fill="none"
          stroke={cc}
          strokeWidth="3.5"
        />
        <rect x="25" y="19" width="210" height="96" fill="none" stroke={cc} strokeWidth="1.5" />
        <FitText x={130} y={38} text={mentionText} maxFs={7.5} budget={190} ls={1.8} style={T2} />
        {motifArt()}
        <FitText x={130} y={110} text={sub} maxFs={9} budget={190} ls={1.8} style={T2} />
        <path
          d="M46 136 H16 L27 147 L16 158 H46"
          fill="none"
          stroke={cc}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M214 136 H244 L233 147 L244 158 H214"
          fill="none"
          stroke={cc}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect x="44" y="132" width="172" height="30" fill="none" stroke={cc} strokeWidth="3" />
        <FitText x={130} y={152.5} text={country} maxFs={15} budget={150} ls={2.5} style={T} />
        {date && (
          <FitText
            x={228}
            y={182}
            text={date}
            maxFs={14.5}
            budget={140}
            factor={0.55}
            style={HAND}
            anchor="end"
          />
        )}
      </>,
    );
  }

  // round (défaut)
  return wrap(
    <>
      <circle cx="100" cy="100" r="93" fill="none" stroke={cc} strokeWidth="3.5" />
      <circle cx="100" cy="100" r="68" fill="none" stroke={cc} strokeWidth="1.5" />
      <PathText
        id={`${uid}t`}
        d="M 24,100 A 76,76 0 0 1 176,100"
        text={country}
        maxFs={15}
        budget={190}
        ls={3}
        style={T}
      />
      <PathText
        id={`${uid}b`}
        d="M 18,100 A 82,82 0 0 0 182,100"
        text={sub}
        maxFs={11}
        budget={200}
        ls={2.5}
        style={T2}
      />
      {star(21, 100, 4)}
      {star(179, 100, 4)}
      {motifArt()}
      {date ? (
        <FitText x={100} y={153} text={date} maxFs={14} budget={110} factor={0.55} style={HAND} />
      ) : (
        <FitText x={100} y={151} text={mentionText} maxFs={7} budget={110} ls={1.2} style={T2} />
      )}
    </>,
  );
}
