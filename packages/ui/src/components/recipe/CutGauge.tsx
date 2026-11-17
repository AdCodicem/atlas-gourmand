import { useId, type CSSProperties, type ReactNode } from "react";
import { grammarOf, type Grammar } from "../../i18n/grammar";
import { uiT, useUiTranslation, type UiT } from "../../i18n/i18n";
import styles from "./CutGauge.module.css";

/** The piece a cut gives: a die, a stick, a thin square, a bevelled chunk. */
export type CutShape = "cube" | "stick" | "plate" | "bevel";

/** A measure in millimeters: one value, or the range a cut allows, `[min, max]`. */
export type CutMeasure = number | readonly [number, number];

/**
 * A cut drawn as a workshop sketch — life size, on whatever graph paper its host lays down.
 * @startingPoint section="Recipe" subtitle="A cut drawn life size: section hatched, dimensions by hand" viewport="420x200"
 */
export interface CutGaugeProps {
  /**
   * "cube" (brunoise, macédoine, mirepoix) | "stick" (julienne) | "plate" (paysanne) |
   * "bevel" (roll cut)
   */
  shape: CutShape;
  /** The section's side — a cube's side, a stick's section, a plate's face, a bevel's thickness */
  section: CutMeasure;
  /** stick, bevel: the length, measured along the bottom edge */
  length?: CutMeasure;
  /** plate: its thickness */
  thickness?: CutMeasure;
  /** bevel: the oblique faces' angle to the bottom edge, in degrees (default 45) */
  angle?: number;
  /**
   * true (default): the dimensions, the views' names and the angle, written by hand |
   * false: the piece alone — a thumbnail, a comparison plate
   */
  dimensions?: boolean;
  /** Accessible description — default: the shape and its measures, in the page's language */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * Life size: one millimeter of the cut is one CSS millimeter (96 px to 25.4 mm) — true on a
 * common desktop screen, an approximation elsewhere, and the same everywhere, so cuts compare.
 */
export const CUT_MM = 96 / 25.4;

const PAD = 8;
/** Patrick Hand reads small: never under 17px. */
const HAND = 17;
const handWidth = (text: string) => text.length * HAND * 0.48;

const hi = (m: CutMeasure) => (typeof m === "number" ? m : m[1]);
const lo = (m: CutMeasure) => (typeof m === "number" ? m : m[0]);

/** A length in millimeters, in the unit a dimension writes it in: mm under a centimeter, else cm. */
const inUnit = (mm: number, unit: "mm" | "cm", grammar: Grammar) =>
  grammar.decimal(unit === "mm" ? mm : mm / 10, 3);
const unitOf = (mm: number): "mm" | "cm" => (mm < 10 ? "mm" : "cm");

/**
 * A measure as a dimension writes it: a range by its upper bound, approximate — the dashed
 * outline shows the lower one —, a fixed value as is. Under a centimeter in mm, beyond in cm;
 * the decimal mark is the grammar's (« 1,5 cm », "1.5 cm").
 */
export function formatCutMeasure(m: CutMeasure, grammar = grammarOf()): string {
  const v = hi(m);
  const unit = unitOf(v);
  const text = `${inUnit(v, unit, grammar)} ${unit}`;
  return typeof m === "number" ? text : `≈ ${text}`;
}

/**
 * A measure written in full, both bounds of a range in the upper one's unit: « 1 à 2 mm »,
 * « 0,5 à 1,5 cm » — "1–2 mm" —, a fixed value as is. For a text that cites a cut; the drawing
 * writes its dimensions with `formatCutMeasure`.
 */
export function formatCutRange(m: CutMeasure, grammar = grammarOf()): string {
  if (typeof m === "number") return formatCutMeasure(m, grammar);
  const unit = unitOf(m[1]);
  return uiT(grammar.locale)("cutGauge.range", {
    low: inUnit(m[0], unit, grammar),
    high: inUnit(m[1], unit, grammar),
    unit,
  });
}

/** The accessible description, sentence by interpolation: « Bâtonnet : section ≈ 2 mm, longueur ≈ 5 cm ». */
function describeCut(
  { shape, section, length, thickness, angle = 45 }: CutGaugeProps,
  t: UiT,
  grammar: Grammar,
) {
  const measure = (m: CutMeasure) => formatCutMeasure(m, grammar);
  const parts = [
    t(
      shape === "plate"
        ? "cutGauge.measures.side"
        : shape === "bevel"
          ? "cutGauge.measures.thickness"
          : "cutGauge.measures.section",
      { measure: measure(section) },
    ),
  ];
  if (length !== undefined) parts.push(t("cutGauge.measures.length", { measure: measure(length) }));
  if (thickness !== undefined)
    parts.push(t("cutGauge.measures.thickness", { measure: measure(thickness) }));
  if (shape === "bevel") parts.push(t("cutGauge.measures.angle", { angle }));
  return t("cutGauge.description", {
    shape: t(`cutGauge.shapes.${shape}`),
    measures: parts.join(", "),
  });
}

/** A dimension under what it measures; a short one writes from its left end, a long one centers. */
function DimH({ x1, x2, y, text }: { x1: number; x2: number; y: number; text: string }) {
  const short = x2 - x1 < 40;
  return (
    <>
      <path
        className={styles.dim}
        d={`M${x1} ${y}H${x2}M${x1 - 3} ${y + 3}l6 -6M${x2 - 3} ${y + 3}l6 -6M${x1} ${y - 5}v10M${x2} ${y - 5}v10`}
      />
      <text
        className={styles.hand}
        x={short ? x1 - 2 : (x1 + x2) / 2}
        y={y + 19}
        textAnchor={short ? "start" : "middle"}
      >
        {text}
      </text>
    </>
  );
}

/** A height, on the right of what it measures. */
function DimV({ x, y1, y2, text }: { x: number; y1: number; y2: number; text: string }) {
  return (
    <>
      <path
        className={styles.dim}
        d={`M${x} ${y1}V${y2}M${x - 3} ${y1 + 3}l6 -6M${x - 3} ${y2 + 3}l6 -6M${x - 5} ${y1}h10M${x - 5} ${y2}h10`}
      />
      <text className={styles.hand} x={x + 9} y={(y1 + y2) / 2 + 6}>
        {text}
      </text>
    </>
  );
}

/** Two dashed projection lines along the top and bottom edges: « this view is the end of that one ». */
function Rappel({ x1, x2, y, h }: { x1: number; x2: number; y: number; h: number }) {
  return (
    <path className={styles.rappel} d={`M${x1 + 2} ${y}H${x2 - 2}M${x1 + 2} ${y + h}H${x2 - 2}`} />
  );
}

interface Drawing {
  width: number;
  height: number;
  body: ReactNode;
}

/** Everything placed in px from millimeters — the size is part of the drawing. */
function draw(props: CutGaugeProps, hatch: string, t: UiT, grammar: Grammar): Drawing {
  const { shape, section, length = 0, thickness = 0, angle = 45, dimensions = true } = props;
  const s = CUT_MM;
  const sec = hi(section) * s;
  const secLo = lo(section) * s;
  const formatCut = (m: CutMeasure) => formatCutMeasure(m, grammar);
  const secText = formatCut(section);
  // The cut face, hatched as a section is drawn.
  const face = (x: number, y: number, w: number, h: number) => (
    <>
      <rect className={styles.paper} x={x} y={y} width={w} height={h} />
      <rect x={x} y={y} width={w} height={h} fill={`url(#${hatch})`} />
      <rect className={styles.line} x={x} y={y} width={w} height={h} />
    </>
  );
  // The smallest piece allowed, dashed inside the largest — when there is room to see it.
  const tolerance = (x: number, y: number) =>
    sec - secLo >= 6 && (
      <rect
        className={styles.tolerance}
        x={x + (sec - secLo) / 2}
        y={y + (sec - secLo) / 2}
        width={secLo}
        height={secLo}
      />
    );
  const view = (x: number, y: number, text: string) => (
    <text className={styles.view} x={x} y={y - 8}>
      {text}
    </text>
  );

  if (shape === "cube") {
    const x = PAD;
    const y = dimensions ? PAD + 4 : PAD;
    return {
      width: dimensions
        ? Math.max(x + sec + 16 + handWidth(secText), x - 2 + handWidth(secText)) + PAD
        : sec + 2 * PAD,
      height: y + sec + (dimensions ? 36 : PAD),
      body: (
        <>
          {face(x, y, sec, sec)}
          {tolerance(x, y)}
          {dimensions && (
            <>
              <DimH x1={x} x2={x + sec} y={y + sec + 10} text={secText} />
              <DimV x={x + sec + 7} y1={y} y2={y + sec} text={secText} />
            </>
          )}
        </>
      ),
    };
  }

  if (shape === "stick") {
    const len = hi(length) * s;
    const lenText = formatCut(length);
    const x = PAD;
    const y = dimensions ? PAD + 20 : PAD;
    // Room between the views for the face's own dimension, written from its left end.
    const sx = dimensions ? x + Math.max(sec + 26, handWidth(secText) + 6) : x + sec + 26;
    return {
      width: sx + len + (dimensions ? 16 + handWidth(secText) : 0) + PAD,
      height: y + sec + (dimensions ? 36 : PAD),
      body: (
        <>
          {face(x, y, sec, sec)}
          {tolerance(x, y)}
          <Rappel x1={x + sec} x2={sx} y={y} h={sec} />
          <rect className={styles.line} x={sx} y={y} width={len} height={sec} />
          {dimensions && (
            <>
              {view(x, y, t("cutGauge.views.face"))}
              {view(sx, y, t("cutGauge.views.side"))}
              <DimH x1={x} x2={x + sec} y={y + sec + 10} text={secText} />
              <DimH x1={sx} x2={sx + len} y={y + sec + 10} text={lenText} />
              <DimV x={sx + len + 7} y1={y} y2={y + sec} text={secText} />
            </>
          )}
        </>
      ),
    };
  }

  if (shape === "plate") {
    const th = hi(thickness) * s;
    const thText = formatCut(thickness);
    const x = PAD;
    const y = dimensions ? PAD + 20 : PAD;
    const ex = x + sec + 26;
    return {
      width: dimensions
        ? Math.max(ex + th + 16 + handWidth(secText), ex - 2 + handWidth(thText)) + PAD
        : ex + th + PAD,
      height: y + sec + (dimensions ? 36 : PAD),
      body: (
        <>
          <rect className={`${styles.paper} ${styles.line}`} x={x} y={y} width={sec} height={sec} />
          <Rappel x1={x + sec} x2={ex} y={y} h={sec} />
          {face(ex, y, th, sec)}
          {dimensions && (
            <>
              {view(x, y, t("cutGauge.views.face"))}
              {view(ex, y, t("cutGauge.views.edge"))}
              <DimH x1={x} x2={x + sec} y={y + sec + 10} text={secText} />
              <DimH x1={ex} x2={ex + th} y={y + sec + 10} text={thText} />
              <DimV x={ex + th + 7} y1={y} y2={y + sec} text={secText} />
            </>
          )}
        </>
      ),
    };
  }

  // bevel: seen from the side, two oblique faces a quarter turn apart; the length is the
  // bottom edge's, the piece leans beyond it at the top.
  const len = hi(length) * s;
  const x = PAD;
  const y = dimensions ? PAD + 4 : PAD;
  const rad = (angle * Math.PI) / 180;
  const k = sec / Math.tan(rad);
  const vy = y + sec;
  const r = Math.min(14, sec * 0.6);
  const outline = `M${x + k} ${y}L${x + len + k} ${y}L${x + len} ${vy}L${x} ${vy}Z`;
  return {
    width: x + len + k + (dimensions ? 16 + handWidth(secText) : 0) + PAD,
    height: vy + (dimensions ? 36 : PAD),
    body: (
      <>
        <path className={styles.paper} d={outline} />
        <path d={outline} fill={`url(#${hatch})`} className={styles.faint} />
        <path className={styles.line} d={outline} />
        {dimensions && (
          <>
            <DimH x1={x} x2={x + len} y={vy + 10} text={formatCut(length)} />
            <DimV x={x + len + k + 7} y1={y} y2={vy} text={secText} />
            {/* The angle, inside the bottom-left corner, written like any dimension */}
            <path
              className={styles.dim}
              d={`M${x + r} ${vy}A${r} ${r} 0 0 0 ${x + r * Math.cos(rad)} ${vy - r * Math.sin(rad)}`}
            />
            <text className={`${styles.hand} ${styles.halo}`} x={x + r + 3} y={vy - 3}>
              {angle}°
            </text>
          </>
        )}
      </>
    ),
  };
}

/**
 * The gauge's size in px at life size — for a host that frames it (a tile that must go wide).
 * The dimensions are written in the grammar's language, and their length counts.
 */
export function cutGaugeSize(
  props: CutGaugeProps,
  grammar = grammarOf(),
): { width: number; height: number } {
  const { width, height } = draw(props, "", uiT(grammar.locale), grammar);
  return { width: Math.ceil(width), height: Math.ceil(height) };
}

export function CutGauge(props: CutGaugeProps) {
  const { label, className, style } = props;
  const { t, grammar } = useUiTranslation();
  // useId's colons would break the url(#…) reference.
  const hatch = `cut-hatch${useId().replace(/:/g, "")}`;
  const { width, height, body } = draw(props, hatch, t, grammar);
  const w = Math.ceil(width);
  const h = Math.ceil(height);
  return (
    <svg
      className={[styles.root, className].filter(Boolean).join(" ")}
      style={style}
      viewBox={`0 0 ${w} ${h}`}
      width={w}
      height={h}
      role="img"
      aria-label={label ?? describeCut(props, t, grammar)}
    >
      <defs>
        <pattern
          id={hatch}
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line className={styles.hatch} x1="0" y1="0" x2="0" y2="4" />
        </pattern>
      </defs>
      {body}
    </svg>
  );
}
