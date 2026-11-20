import { useId, type CSSProperties, type ReactNode } from "react";
import styles from "./Stamp.module.css";
import { STAMP_MOTIFS, resolveCuratedMotifId, lookupCountryMap, type StampMotifId } from "./motifs";
import { normalizeName } from "../../countryIndex";
import { hashStr } from "../../seed";
import { tiltRotate } from "../../display";
import { useUiTranslation, type Lang } from "../../i18n/i18n";
import { PSEUDO, pseudoWords } from "../../i18n/pseudo";

export type StampShape =
  | "round"
  | "rect"
  | "oval"
  | "hex"
  | "triangle"
  | "diamond"
  | "octagon"
  | "trapezoid"
  | "postage"
  | "banner";
export type StampInk =
  "red" | "blue" | "green" | "purple" | "sepia" | "teal" | "rust" | "black" | "bordeaux";

export const STAMP_SHAPES: StampShape[] = [
  "round",
  "rect",
  "oval",
  "hex",
  "triangle",
  "diamond",
  "octagon",
  "trapezoid",
  "postage",
  "banner",
];

/**
 * "Visa" stamp — the journal's visual signature. Every stamp must carry
 * an illustrated motif of the country: a drawing from the internal
 * library, else the country's silhouette (if `@atlas-gourmand/ui/country-maps`
 * is imported), else a compass rose. The texts are constrained inside the
 * borders (downsizing + compression), and follow the border on complex
 * shapes (inscribed arcs, edges of the triangle). The ink wear is
 * deterministic: it grows from `seed` (or, without one, from the printed
 * country/region), no two stamps are ever worn alike, yet each stamp stays
 * stable across renders — and, given a seed, across languages.
 * @startingPoint section="Stamps" subtitle="10 shapes × 9 inks, country motif, worn ink at 2 levels" viewport="820x560"
 */
export interface StampProps {
  /** Shape: "round" (default) | "rect" | "oval" | "hex" | "triangle" | "diamond" | "octagon" | "trapezoid" | "postage" | "banner" */
  shape?: StampShape;
  /** Ink: "red" | "blue" | "green" | "purple" | "sepia" | "teal" | "rust" | "black" | "bordeaux" — a single ink per stamp */
  ink?: StampInk;
  /** The country's identity: ISO 3166-1 alpha-2 code, any case (e.g. "VN") — picks the motif */
  countryCode: string;
  /**
   * Country as printed, in capitals — the visited country's own name, in its own language and
   * script, as a stamp struck there would print it (« VIỆT NAM », « 日本 », « المغرب »)
   */
  country: string;
  /** BCP 47 language of the printed `country` (« vi », « ja », « ar ») */
  countryLang?: string;
  /**
   * A second name for the country, printed after the first: English under a script that isn't
   * Latin (« JAPAN »), a co-official language (« PIRUW »). On a straight line it takes a line of
   * its own; along an arc or an edge it follows the first, after a dot.
   */
  countryAlt?: string;
  /** BCP 47 language of `countryAlt` */
  countryAltLang?: string;
  /** Region/city as printed — the place's own name too (« HÀ NỘI », « 東京 ») */
  region?: string;
  /** BCP 47 language of the printed `region` */
  regionLang?: string;
  /**
   * How the stamp is named aloud, in the reader's language — the printed names are the place's:
   * `{ country: "Japon", region: "Tokyo" }`. Default: the printed names.
   */
  readAs?: { country: string; region?: string };
  /** Illustrated motif — library id; default: the country's motif, then its map silhouette, then the compass rose */
  motif?: StampMotifId;
  /**
   * Fictional visa-style code (e.g. "HAN · VN") — defaults to one derived from the `seed` when
   * given (its first three letters · the ISO code), else from the printed country/region; "" hides it
   */
  code?: string;
  /**
   * A stable id the stamp's randomness grows from — the region's id, the recipe's id. Given, it is
   * the only input of the wear, the ghost strike, the « N° » and the default code, so the stamp is
   * the same in every language; without it they derive from the printed country/region, as before.
   */
  seed?: string;
  /** Corner radius of the straight-edged shapes (rect, hex, triangle, diamond, octagon, trapezoid, banner). Default depends on the shape */
  radius?: number;
  /** Desired width in px (default depends on the shape) — capped by the container's width */
  size?: number;
  /** Rotation in degrees — use --tilt-1..3 (−3 to 2) */
  tilt?: number;
  /** Worn ink: true = "light" (default) | "heavy" (heavy wear + ghost double strike) | false = clean render */
  worn?: boolean | "light" | "heavy";
  /** "Stamp strike" animation on appearance */
  animate?: boolean;
  /** Replaces the illustrated motif with a custom symbol (an icon) — it gets the same ink wear */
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

/** A run of printed text in one language — a stamp may print two (« 日本 · JAPAN »). */
interface Seg {
  text: string;
  lang?: string;
}
type Printed = string | Seg[];
const segsOf = (t: Printed): Seg[] => (typeof t === "string" ? [{ text: t }] : t);
const plainOf = (t: Printed) =>
  segsOf(t)
    .map((s) => s.text)
    .join("");

/**
 * `translate="no"` on an SVG run — a global attribute, SVG's included, that React's SVG typings
 * don't list.
 */
const NO_TRANSLATE = { translate: "no" } as Record<string, string>;

/** Scripts whose letters join: spacing them out would break the word apart. */
const JOINED = /[\u0600-\u06ff\u0750-\u077f]/;

/**
 * How wide a glyph runs, in em, by script — a Han character or a Hangul block fills its square, an
 * Arabic letter joins its neighbors narrowly, a capital Latin letter takes about `factor`.
 */
function glyphEm(ch: string, factor: number): number {
  if (/[\u1100-\u11ff\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff]/.test(ch)) return 1;
  if (JOINED.test(ch)) return 0.5;
  if (/[\u0e00-\u0eff]/.test(ch)) return 0.6; // Thai, Lao
  if (/[\u1200-\u139f]/.test(ch)) return 0.85; // Ethiopic
  if (/[\u0900-\u097f]/.test(ch)) return 0.7; // Devanagari
  if (/\s/.test(ch)) return 0.3;
  return factor;
}

/**
 * Font size that fits within `budget` px (glyph widths by script + letter-spacing);
 * if the estimate comes close to the budget, `textLength` compresses the
 * rendering to guarantee zero overflow whatever font is loaded.
 */
function fitText(text: string, maxFs: number, budget: number, ls: number, factor = 0.72) {
  const chars = [...text];
  const n = Math.max(1, chars.length);
  const em = Math.max(
    0.5,
    chars.reduce((sum, ch) => sum + glyphEm(ch, factor), 0),
  );
  const fs = Math.max(5.5, Math.min(maxFs, (budget - ls * (n - 1)) / em));
  const est = em * fs + ls * (n - 1);
  return {
    fontSize: Math.round(fs * 10) / 10,
    textLength: est > budget * 0.95 ? budget : undefined,
  };
}

/** The runs of a printed line, each in its language; a joined script is never spaced out. */
function Runs({ segs }: { segs: Seg[] }) {
  return (
    <>
      {segs.map((s, i) => (
        <tspan
          key={i}
          lang={s.lang}
          // A run that names its language is a place's own name: never translated.
          {...(s.lang ? NO_TRANSLATE : {})}
          style={JOINED.test(s.text) ? { letterSpacing: 0 } : undefined}
        >
          {s.text}
        </tspan>
      ))}
    </>
  );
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
  text: Printed;
  maxFs: number;
  budget: number;
  ls?: number;
  factor?: number;
  style: CSSProperties;
  anchor?: "middle" | "end";
}) {
  const { fontSize, textLength } = fitText(plainOf(text), maxFs, budget, ls, factor);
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
      <Runs segs={segsOf(text)} />
    </text>
  );
}

/**
 * The country on a straight line: its name, and under it — a line of its own, smaller — its second
 * name when it has one (« 日本 » over « JAPAN »).
 */
function CountryLines({
  x,
  y,
  first,
  second,
  maxFs,
  budget,
  ls,
  style,
}: {
  x: number;
  y: number;
  first: Seg;
  second?: Seg;
  maxFs: number;
  budget: number;
  ls: number;
  style: CSSProperties;
}) {
  if (!second)
    return (
      <FitText x={x} y={y} text={[first]} maxFs={maxFs} budget={budget} ls={ls} style={style} />
    );
  return (
    <>
      <FitText
        x={x}
        y={y - maxFs * 0.32}
        text={[first]}
        maxFs={maxFs * 0.82}
        budget={budget}
        ls={ls}
        style={style}
      />
      <FitText
        x={x}
        y={y + maxFs * 0.42}
        text={[second]}
        maxFs={maxFs * 0.5}
        budget={budget}
        ls={ls * 0.8}
        style={style}
      />
    </>
  );
}

/** Text along a path (inscribed arc or shape edge), size constrained. */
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
  text: Printed;
  maxFs: number;
  budget: number;
  ls?: number;
  style: CSSProperties;
}) {
  const { fontSize } = fitText(plainOf(text), maxFs, budget, ls);
  return (
    <>
      <path id={id} d={d} fill="none" />
      <text fill="currentColor" style={{ ...style, fontSize, letterSpacing: ls }}>
        <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
          <Runs segs={segsOf(text)} />
        </textPath>
      </text>
    </>
  );
}

/** Solid 4-pointed star — ring separator. */
const star = (x: number, y: number, r: number) => (
  <path
    d={`M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z`}
    fill="currentColor"
    stroke="none"
  />
);

/** Wear settings per level: stroke displacement, speckle, pressure. */
const WEAR = {
  light: { disp: 1.4, grain: [2.5, -0.35], press: [1.2, 0.25] },
  heavy: { disp: 2.2, grain: [3, -0.7], press: [1.6, -0.05] },
  ghost: { disp: 5, grain: [3.4, -1.45], press: [2.2, -0.5] },
} as const;

/**
 * "Worn ink" filter — three layered noises, all deterministic (the seed is
 * the stamp's: its `seed`, else its country/region): stroke displacement
 * (rough edges, bleed without blur), fine speckle (the paper absorbs poorly in
 * places) and broad paler patches (uneven pressure of the stamp strike).
 */
function WearFilter({
  id,
  seed,
  level,
  k = 1,
}: {
  id: string;
  seed: number;
  level: keyof typeof WEAR;
  /** px per viewBox unit — brings grain and bleed back to the rendered scale when the filter applies outside the SVG (custom symbol, in CSS pixels) */
  k?: number;
}) {
  const { disp, grain, press } = WEAR[level];
  const freq = (f: number) => Math.round((f / k) * 1e5) / 1e5;
  return (
    <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency={freq(0.055)}
        numOctaves={2}
        seed={seed % 9973}
        result="rough"
      />
      <feDisplacementMap
        in="SourceGraphic"
        in2="rough"
        scale={disp * k}
        xChannelSelector="R"
        yChannelSelector="G"
        result="ink"
      />
      <feTurbulence
        type="fractalNoise"
        baseFrequency={freq(0.32)}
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
        baseFrequency={freq(0.008)}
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

/** Fictional visa-style code: 3 letters of the city · the country's initials. */
function defaultCode(country: string, region: string | undefined, lang: Lang): string {
  const up = (s: string) =>
    normalizeName(s)
      .toLocaleUpperCase(lang)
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
  if (!r) return cc;
  return `${r.slice(0, 3)} · ${cc}`;
}

/**
 * The code a seed gives — its first three letters · the ISO code: « HAN · VN » from `hanoi`,
 * « PHO · VN » from `pho-bo`. Neither depends on a displayed name, so it is the same in every
 * language.
 */
function seededCode(seed: string, countryCode: string): string {
  const r = normalizeName(seed)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  const cc = countryCode.toUpperCase();
  return r ? `${r.slice(0, 3)} · ${cc}` : cc;
}

const rnd = (v: number) => Math.round(v * 10) / 10;

/** Polygon with rounded corners (quadratic curves at the vertices). */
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

/** Scalloped postage-stamp edge (semicircular bumps pointing outward). */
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
  trapezoid: 195,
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
  trapezoid: [240, 170],
  postage: [200, 240],
  banner: [260, 182],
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
  trapezoid: 4,
};
/** Motif area per shape: translate(x y) scale(s) of a 100×100 frame. */
const MOTIF_BOX: Record<StampShape, { x: number; y: number; s: number }> = {
  round: { x: 54, y: 54, s: 0.92 },
  rect: { x: 16, y: 23, s: 1.14 },
  oval: { x: 85, y: 35, s: 0.9 },
  hex: { x: 60, y: 63, s: 0.8 },
  triangle: { x: 74.5, y: 101, s: 0.51 },
  diamond: { x: 68, y: 53, s: 0.64 },
  octagon: { x: 57, y: 61, s: 0.86 },
  trapezoid: { x: 78, y: 29, s: 0.84 },
  postage: { x: 50, y: 73, s: 1 },
  banner: { x: 87, y: 25, s: 0.86 },
};

export function Stamp({
  shape = "round",
  ink = "red",
  countryCode,
  country = "",
  countryLang,
  countryAlt,
  countryAltLang,
  region = "",
  regionLang,
  readAs,
  motif,
  code,
  seed: seedProp,
  radius,
  size,
  tilt = 0,
  worn = true,
  animate = false,
  children,
  style,
}: StampProps) {
  const { t, lang, locale } = useUiTranslation();
  const uid = useId().replace(/[^a-zA-Z0-9-]/g, "");
  const wornLevel = worn === false ? undefined : worn === true ? "light" : worn;
  const cls = `${styles.stamp}${wornLevel ? ` ${styles.worn}` : ""}${animate ? ` ${styles.animate}` : ""}`;
  const cc = "currentColor";

  // The code picks the motif. The `seed` alone, when given, grows the wear, the ghost strike, the
  // number and the default code — the same stamp in every language; otherwise the printed name
  // does, as it always has.
  const curatedId = motif ?? resolveCuratedMotifId(countryCode);
  const mapD = curatedId ? undefined : lookupCountryMap(countryCode);
  const motifId: StampMotifId = curatedId ?? "compass";
  const seed = hashStr(seedProp ?? normalizeName(country + (region || "")));
  // The default code is made of letters the page shows: the pseudo-locale mirrors them like
  // every other word (a code the caller writes is the caller's).
  const derived =
    seedProp !== undefined
      ? seededCode(seedProp, countryCode)
      : defaultCode(country, region || undefined, lang);
  const codeText = code ?? (locale === PSEUDO ? pseudoWords(derived) : derived);
  // What the stamp prints, each run in its language: the country (and its second name — a line of
  // its own where the line is straight, after a dot along an arc), the region with the code.
  const first: Seg = { text: country, lang: countryLang };
  const second: Seg | undefined = countryAlt
    ? { text: countryAlt, lang: countryAltLang }
    : undefined;
  const countryRun: Seg[] = second ? [first, { text: " · " }, second] : [first];
  const sub: Seg[] = [
    ...(region ? [{ text: region, lang: regionLang }] : []),
    ...(region && codeText ? [{ text: " · " }] : []),
    ...(codeText ? [{ text: codeText }] : []),
  ];
  const spoken = readAs ?? { country, region: region || undefined };
  const visaNo = t("stamp.number", { number: 1000 + (seed % 9000) });

  const [vw, vh] = VIEWBOX[shape];
  const box = MOTIF_BOX[shape];
  const rad = radius ?? DEFAULT_RADIUS[shape];
  const w = size || DEFAULT_W[shape];
  const h = Math.round(w * (vh / vw));
  /** px per viewBox unit — the stamp's rendering scale. */
  const k = w / vw;

  const motifArt = () => {
    if (children) return null;
    const tf = `translate(${box.x} ${box.y}) scale(${box.s})`;
    if (mapD) {
      return (
        <g data-motif="country-map" transform={tf}>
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

  // Offset/rotation of the ghost double strike — derived from the seed
  // so that each stamp bounces differently.
  const ghostDx = 2.5 + (seed % 5);
  const ghostDy = -(1.5 + ((seed >> 3) % 4));
  const ghostRot = (((seed >> 5) % 7) - 3) * 0.4;
  // The custom symbol lives outside the SVG: its rotation around the stamp's
  // center boils down to an in-place rotation + a translation, in CSS px.
  const gr = (ghostRot * Math.PI) / 180;
  const mx = box.x + 50 * box.s - vw / 2;
  const my = box.y + 50 * box.s - vh / 2;
  const childDx = (ghostDx + mx * Math.cos(gr) - my * Math.sin(gr) - mx) * k;
  const childDy = (ghostDy + mx * Math.sin(gr) + my * Math.cos(gr) - my) * k;

  /**
   * Custom symbol — outside the SVG (arbitrary React), so worn by a CSS filter:
   * same seed and same settings as the stamp, save for the pixel scale.
   */
  const customSymbol = (variant: "ink" | "ghost") => (
    <span
      key={variant}
      className={styles.center}
      aria-hidden={variant === "ghost" || undefined}
      style={{
        left: `${(((box.x + 50 * box.s) / vw) * 100).toFixed(1)}%`,
        top: `${(((box.y + 50 * box.s) / vh) * 100).toFixed(1)}%`,
        width: `${((100 * box.s) / vw) * 100}%`,
        height: `${((100 * box.s) / vh) * 100}%`,
        filter: wornLevel ? `url(#${uid}${variant === "ghost" ? "cghost" : "cwear"})` : undefined,
        ...(variant === "ghost" && {
          opacity: 0.3,
          transform: `translate(-50%, -50%) translate(${rnd(childDx)}px, ${rnd(childDy)}px) rotate(${ghostRot}deg)`,
        }),
      }}
    >
      {children}
    </span>
  );
  const ghostSymbol = customSymbol("ghost");
  const inkSymbol = customSymbol("ink");

  const wrap = (svg: ReactNode) => (
    <span
      className={cls}
      role="img"
      aria-label={
        spoken.region
          ? t("stamp.labelRegion", { country: spoken.country, region: spoken.region })
          : t("stamp.label", { country: spoken.country })
      }
      data-shape={shape}
      style={{
        // `size` is a desired size, not a floor: in a narrower container
        // the stamp shrinks and the viewBox ratio holds the height.
        width: w,
        maxWidth: "100%",
        aspectRatio: `${vw} / ${vh}`,
        color: INKS[ink] ?? ink,
        transform: tilt ? tiltRotate(tilt) : undefined,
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
              {children && <WearFilter id={`${uid}cwear`} seed={seed} level={wornLevel} k={k} />}
              {children && wornLevel === "heavy" && (
                <WearFilter id={`${uid}cghost`} seed={seed + 101} level="ghost" k={k} />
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
        <>
          {wornLevel === "heavy" && ghostSymbol}
          {inkSymbol}
        </>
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
          d="M134 26 V134"
          fill="none"
          stroke={cc}
          strokeWidth="1.5"
          strokeDasharray="1 7"
          strokeLinecap="round"
        />
        <CountryLines
          x={190}
          y={47}
          first={first}
          second={second}
          maxFs={19}
          budget={108}
          ls={1.5}
          style={T}
        />
        {region && (
          <FitText
            x={190}
            y={67}
            text={[{ text: region, lang: regionLang }]}
            maxFs={11}
            budget={106}
            ls={2.2}
            style={T2}
          />
        )}
        <circle cx="150" cy="87" r="2" fill={cc} />
        <path
          d="M152 87 H222"
          fill="none"
          stroke={cc}
          strokeWidth="1.5"
          strokeDasharray="3 6"
          strokeLinecap="round"
        />
        <path
          d="M219 82 L228 87 L219 92"
          fill="none"
          stroke={cc}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <FitText x={190} y={109} text={visaNo} maxFs={10} budget={106} ls={2} style={T2} />
        <FitText x={190} y={126} text={codeText} maxFs={7.5} budget={106} ls={1.5} style={T2} />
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
          text={countryRun}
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
          id={`${uid}t`}
          d="M 42,100 A 58,58 0 0 1 158,100"
          text={countryRun}
          maxFs={12}
          budget={150}
          ls={2.5}
          style={T}
        />
        {motifArt()}
        <PathText
          id={`${uid}s`}
          d="M 31,100 A 69,69 0 0 0 169,100"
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
          d="M 44.7,142.6 L 100.5,46.3"
          text={countryRun}
          maxFs={11.5}
          budget={100}
          ls={1.8}
          style={T}
        />
        <PathText
          id={`${uid}r`}
          d="M 99.5,46.3 L 155.3,142.6"
          text={sub}
          maxFs={8.5}
          budget={100}
          ls={1.5}
          style={T2}
        />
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
        <CountryLines
          x={100}
          y={131}
          first={first}
          second={second}
          maxFs={14}
          budget={100}
          ls={1.5}
          style={T}
        />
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
          id={`${uid}t`}
          d="M 38,100 A 62,62 0 0 1 162,100"
          text={countryRun}
          maxFs={13}
          budget={160}
          ls={2.5}
          style={T}
        />
        {star(27, 100, 3)}
        {star(173, 100, 3)}
        {motifArt()}
        <PathText
          id={`${uid}s`}
          d="M 26,100 A 74,74 0 0 0 174,100"
          text={sub}
          maxFs={9.5}
          budget={160}
          ls={1.8}
          style={T2}
        />
      </>,
    );
  }

  if (shape === "trapezoid") {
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
        {motifArt()}
        <CountryLines
          x={120}
          y={128}
          first={first}
          second={second}
          maxFs={15}
          budget={150}
          ls={1.8}
          style={T}
        />
        <FitText x={120} y={145} text={sub} maxFs={9.5} budget={160} ls={1.8} style={T2} />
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
        <CountryLines
          x={100}
          y={56}
          first={first}
          second={second}
          maxFs={17}
          budget={136}
          ls={1.8}
          style={T}
        />
        {motifArt()}
        <FitText x={100} y={194} text={sub} maxFs={9.5} budget={136} ls={1.8} style={T2} />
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
          height="128"
          rx={rad}
          fill="none"
          stroke={cc}
          strokeWidth="3.5"
        />
        <rect x="25" y="19" width="210" height="110" fill="none" stroke={cc} strokeWidth="1.5" />
        {motifArt()}
        <FitText x={130} y={124} text={sub} maxFs={9} budget={190} ls={1.8} style={T2} />
        <path
          d="M46 150 H16 L27 161 L16 172 H46"
          fill="none"
          stroke={cc}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M214 150 H244 L233 161 L244 172 H214"
          fill="none"
          stroke={cc}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect x="44" y="146" width="172" height="30" fill="none" stroke={cc} strokeWidth="3" />
        <CountryLines
          x={130}
          y={166.5}
          first={first}
          second={second}
          maxFs={15}
          budget={150}
          ls={2.5}
          style={T}
        />
      </>,
    );
  }

  // round (default)
  return wrap(
    <>
      <circle cx="100" cy="100" r="93" fill="none" stroke={cc} strokeWidth="3.5" />
      <circle cx="100" cy="100" r="68" fill="none" stroke={cc} strokeWidth="1.5" />
      <PathText
        id={`${uid}t`}
        d="M 24,100 A 76,76 0 0 1 176,100"
        text={countryRun}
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
    </>,
  );
}

/**
 * What a stamp prints, as the visited place writes it — what a card or a page hands to the stamp it
 * shows, beside the names the reader reads (`readAs`).
 */
export type StampPrint = Pick<
  StampProps,
  "country" | "countryLang" | "countryAlt" | "countryAltLang" | "region" | "regionLang"
>;
