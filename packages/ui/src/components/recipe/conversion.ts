// Unit conversion — masses, volumes and oven temperatures, written the French way.
//
// The converter has its own set of units, wider than the recipes' `Unit`: the journal
// writes its recipes in metric, but its readers bring back cups from Chicago, pints from
// London and mustard glasses from their grandmother. Metric codes and the two spoons
// (`tbsp` = 15 ml, `tsp` = 5 ml) mean the same thing on both sides.

import type { Foodstuff } from "./scaling";

/** What a unit measures — only units of the same dimension convert, save through a density. */
export type Dimension = "mass" | "volume" | "temperature";

/** A unit the converter knows, keyed in English — written in French on the page (`MEASURE_UNITS`). */
export type MeasureUnit =
  // metric — the same codes as the recipes' `MetricUnit`
  | "g"
  | "kg"
  | "ml"
  | "cl"
  | "dl"
  | "l"
  // spoons — `tbsp`/`tsp` are the recipes' own, 15 and 5 ml
  | "tsp"
  | "dessert-spoon"
  | "tbsp"
  // US customary
  | "us-tsp"
  | "us-tbsp"
  | "us-cup"
  | "us-fl-oz"
  | "us-pint"
  | "us-quart"
  | "us-gallon"
  // British imperial
  | "uk-fl-oz"
  | "uk-pint"
  | "uk-quart"
  | "uk-gallon"
  // avoirdupois masses, shared by the US and the UK
  | "oz"
  | "lb"
  // Australian
  | "au-tbsp"
  | "metric-cup"
  // the old French household measures
  | "liqueur-glass"
  | "coffee-cup"
  | "yogurt-pot"
  | "teacup"
  | "mustard-glass"
  | "water-glass"
  | "bowl"
  // oven
  | "celsius"
  | "fahrenheit"
  | "thermostat"
  | "gas-mark";

/** How the unit list is split up on the page: the metric system, then one section per country. */
export type MeasureGroup = "metric" | "spoons" | "traditional" | "us" | "uk" | "au" | "oven";

/**
 * How a quantity is written in that unit: `decimal` in French decimals, `fraction` in the
 * glyphs a measuring set carries (`FRACTIONS`), `cup` as a cup and its spoons
 * (« ¾ cup US + 2 c. à s. »), `pound` as pounds and ounces, `oven` on the dial's step.
 */
type Style = "decimal" | "fraction" | "cup" | "pound" | "oven";

export interface MeasureUnitDef {
  dimension: Dimension;
  group: MeasureGroup;
  /** Other sections the unit is listed under — ounces and pounds are the same in the US and the UK */
  also?: MeasureGroup[];
  /** Grams (mass) or milliliters (volume) in one unit — unused for temperatures */
  base: number;
  /** As written after a number, singular then plural: « c. à s. », « verres à moutarde » */
  label: [one: string, other: string];
  /** Full French name, for a unit list: « cuillère à soupe US » */
  name: string;
  /** A household measure whose capacity varies from one cupboard to the next: the result reads « ≈ » */
  approx?: boolean;
  /** Written before the number: « th. 6 », « gas mark 4 » */
  prefix?: boolean;
  /** For a cup: milliliters in the tablespoon of its own system, that tops it up */
  spoon?: number;
  style: Style;
}

/** A measure only one foodstuff knows: a stick of butter, a pinch of salt, a large egg. */
export interface FoodMeasure {
  /** English key, unique within the foodstuff (`stick`, `knob`, `pinch`, `large`) */
  id: string;
  /** As written after a number, singular then plural: « noix », « pincées » */
  label: [one: string, other: string];
  /** Full French name for a unit list — the label if absent */
  name?: string;
  /** Grams in one measure */
  grams: number;
  /** A measure taken by hand or by eye rather than by a scale: the result reads « ≈ » */
  approx?: boolean;
  /**
   * The label already names the foodstuff — « 2 gros œufs », never « 2 gros œufs d'œuf »:
   * nothing is added after the quantity.
   */
  namesFood?: boolean;
  /** How the weight was taken, shown beside a result that uses it: « coquille comprise » */
  note?: string;
}

/** US customary fluid ounce, exact by definition: 1/128 of a 231 in³ gallon. */
const US_FL_OZ = 29.5735295625;
/** Imperial fluid ounce, exact by definition: 1/160 of a 4.54609 l gallon. */
const UK_FL_OZ = 28.4130625;
/** International avoirdupois ounce and pound, exact by definition. */
const OZ = 28.349523125;
const LB = 453.59237;

export const MEASURE_UNITS: Record<MeasureUnit, MeasureUnitDef> = {
  g: {
    dimension: "mass",
    group: "metric",
    base: 1,
    label: ["g", "g"],
    name: "gramme",
    style: "decimal",
  },
  kg: {
    dimension: "mass",
    group: "metric",
    base: 1000,
    label: ["kg", "kg"],
    name: "kilogramme",
    style: "decimal",
  },
  ml: {
    dimension: "volume",
    group: "metric",
    base: 1,
    label: ["ml", "ml"],
    name: "millilitre",
    style: "decimal",
  },
  cl: {
    dimension: "volume",
    group: "metric",
    base: 10,
    label: ["cl", "cl"],
    name: "centilitre",
    style: "decimal",
  },
  dl: {
    dimension: "volume",
    group: "metric",
    base: 100,
    label: ["dl", "dl"],
    name: "décilitre",
    style: "decimal",
  },
  l: {
    dimension: "volume",
    group: "metric",
    base: 1000,
    label: ["l", "l"],
    name: "litre",
    style: "decimal",
  },

  tsp: {
    dimension: "volume",
    group: "spoons",
    base: 5,
    label: ["c. à c.", "c. à c."],
    name: "cuillère à café",
    style: "fraction",
  },
  "dessert-spoon": {
    dimension: "volume",
    group: "spoons",
    base: 10,
    label: ["c. à dessert", "c. à dessert"],
    name: "cuillère à dessert",
    style: "fraction",
  },
  tbsp: {
    dimension: "volume",
    group: "spoons",
    base: 15,
    label: ["c. à s.", "c. à s."],
    name: "cuillère à soupe",
    style: "fraction",
  },
  "us-tsp": {
    dimension: "volume",
    group: "us",
    base: US_FL_OZ / 6,
    label: ["c. à c. US", "c. à c. US"],
    name: "cuillère à café US",
    style: "fraction",
  },
  "us-tbsp": {
    dimension: "volume",
    group: "us",
    base: US_FL_OZ / 2,
    label: ["c. à s. US", "c. à s. US"],
    name: "cuillère à soupe US",
    style: "fraction",
  },
  "au-tbsp": {
    dimension: "volume",
    group: "au",
    base: 20,
    label: ["c. à s. australienne", "c. à s. australiennes"],
    name: "cuillère à soupe australienne",
    style: "fraction",
  },

  "us-cup": {
    dimension: "volume",
    group: "us",
    base: US_FL_OZ * 8,
    label: ["cup US", "cups US"],
    name: "cup américaine",
    spoon: US_FL_OZ / 2,
    style: "cup",
  },
  "metric-cup": {
    dimension: "volume",
    group: "au",
    base: 250,
    label: ["cup métrique", "cups métriques"],
    name: "cup métrique",
    spoon: 15,
    style: "cup",
  },

  "us-fl-oz": {
    dimension: "volume",
    group: "us",
    base: US_FL_OZ,
    label: ["fl oz US", "fl oz US"],
    name: "once liquide US",
    style: "decimal",
  },
  "us-pint": {
    dimension: "volume",
    group: "us",
    base: US_FL_OZ * 16,
    label: ["pint US", "pints US"],
    name: "pint US",
    style: "fraction",
  },
  "us-quart": {
    dimension: "volume",
    group: "us",
    base: US_FL_OZ * 32,
    label: ["quart US", "quarts US"],
    name: "quart US",
    style: "fraction",
  },
  "us-gallon": {
    dimension: "volume",
    group: "us",
    base: US_FL_OZ * 128,
    label: ["gallon US", "gallons US"],
    name: "gallon US",
    style: "fraction",
  },

  "uk-fl-oz": {
    dimension: "volume",
    group: "uk",
    base: UK_FL_OZ,
    label: ["fl oz UK", "fl oz UK"],
    name: "once liquide UK",
    style: "decimal",
  },
  "uk-pint": {
    dimension: "volume",
    group: "uk",
    base: UK_FL_OZ * 20,
    label: ["pint UK", "pints UK"],
    name: "pint UK",
    style: "fraction",
  },
  "uk-quart": {
    dimension: "volume",
    group: "uk",
    base: UK_FL_OZ * 40,
    label: ["quart UK", "quarts UK"],
    name: "quart UK",
    style: "fraction",
  },
  "uk-gallon": {
    dimension: "volume",
    group: "uk",
    base: UK_FL_OZ * 160,
    label: ["gallon UK", "gallons UK"],
    name: "gallon UK",
    style: "fraction",
  },

  oz: {
    dimension: "mass",
    group: "us",
    also: ["uk"],
    base: OZ,
    label: ["oz", "oz"],
    name: "once",
    style: "decimal",
  },
  lb: {
    dimension: "mass",
    group: "us",
    also: ["uk"],
    base: LB,
    label: ["lb", "lb"],
    name: "livre anglaise",
    style: "pound",
  },

  "liqueur-glass": {
    dimension: "volume",
    group: "traditional",
    base: 30,
    label: ["verre à liqueur", "verres à liqueur"],
    name: "verre à liqueur",
    approx: true,
    style: "fraction",
  },
  "coffee-cup": {
    dimension: "volume",
    group: "traditional",
    base: 100,
    label: ["tasse à café", "tasses à café"],
    name: "tasse à café",
    approx: true,
    style: "fraction",
  },
  "yogurt-pot": {
    dimension: "volume",
    group: "traditional",
    base: 125,
    label: ["pot de yaourt", "pots de yaourt"],
    name: "pot de yaourt",
    approx: true,
    style: "fraction",
  },
  teacup: {
    dimension: "volume",
    group: "traditional",
    base: 150,
    label: ["tasse à thé", "tasses à thé"],
    name: "tasse à thé",
    approx: true,
    style: "fraction",
  },
  "mustard-glass": {
    dimension: "volume",
    group: "traditional",
    base: 200,
    label: ["verre à moutarde", "verres à moutarde"],
    name: "verre à moutarde",
    approx: true,
    style: "fraction",
  },
  "water-glass": {
    dimension: "volume",
    group: "traditional",
    base: 250,
    label: ["grand verre", "grands verres"],
    name: "grand verre à eau",
    approx: true,
    style: "fraction",
  },
  bowl: {
    dimension: "volume",
    group: "traditional",
    base: 350,
    label: ["bol", "bols"],
    name: "bol",
    approx: true,
    style: "fraction",
  },

  celsius: {
    dimension: "temperature",
    group: "oven",
    base: 1,
    label: ["°C", "°C"],
    name: "degré Celsius",
    style: "oven",
  },
  fahrenheit: {
    dimension: "temperature",
    group: "oven",
    base: 1,
    label: ["°F", "°F"],
    name: "degré Fahrenheit",
    style: "oven",
  },
  thermostat: {
    dimension: "temperature",
    group: "oven",
    base: 1,
    label: ["th.", "th."],
    name: "thermostat",
    prefix: true,
    style: "oven",
  },
  "gas-mark": {
    dimension: "temperature",
    group: "oven",
    base: 1,
    label: ["gas mark", "gas mark"],
    name: "gas mark britannique",
    prefix: true,
    style: "oven",
  },
};

/** A code of the table — own keys only: « constructor » is not a unit. */
export function isMeasureUnit(code: string): code is MeasureUnit {
  return Object.prototype.hasOwnProperty.call(MEASURE_UNITS, code);
}

/** The unit list's headings, in the order the page shows them. */
export const MEASURE_GROUPS: Array<[MeasureGroup, string]> = [
  ["metric", "Métrique"],
  ["spoons", "Cuillères"],
  ["traditional", "Mesures d'autrefois"],
  ["us", "États-Unis"],
  ["uk", "Royaume-Uni"],
  ["au", "Australie"],
  ["oven", "Four"],
];

/**
 * The codes of a list split into the page's sections, in their order — a unit listed under
 * several (`also`) appears in each. Codes the table doesn't know (a foodstuff's own
 * measures) are left out: the caller files them under the foodstuff.
 */
export function groupUnits(codes: string[]): Array<[heading: string, codes: string[]]> {
  const known = codes.filter(isMeasureUnit);
  return MEASURE_GROUPS.map(([g, heading]): [string, string[]] => [
    heading,
    known.filter((c) => MEASURE_UNITS[c].group === g || MEASURE_UNITS[c].also?.includes(g)),
  ]).filter(([, list]) => list.length > 0);
}

/**
 * Gas marks, defined in Fahrenheit: 25 °F per mark from 275 °F at mark 1, and the two
 * fractional marks below it. Celsius equivalents are derived, never stored.
 */
export const GAS_MARKS: Array<[mark: number, fahrenheit: number]> = [
  [0.25, 225],
  [0.5, 250],
  [1, 275],
  [2, 300],
  [3, 325],
  [4, 350],
  [5, 375],
  [6, 400],
  [7, 425],
  [8, 450],
  [9, 475],
];

/** What a fan oven takes off a temperature written for a conventional one. */
export const FAN_OFFSET_C = 20;

/** One piece of a written quantity: « ¾ » « cup US », then « 2 » « c. à s. ». */
export interface ConvertedPart {
  qty: string;
  unit: string;
  /** The unit is written before the number: « th. 6 » */
  prefix?: boolean;
}

export type Conversion =
  | {
      ok: true;
      /** The quantity as it is measured — several parts when a cup needs its spoons */
      parts: ConvertedPart[];
      /** Unrounded value, in the target unit */
      value: number;
      /** Household measure, density or rounding in the way: written « ≈ » */
      approx: boolean;
      /** A density went into it — the foodstuff's `densityNote` is worth showing */
      usedDensity: boolean;
    }
  | {
      ok: false;
      /**
       * `needs-food`: mass ↔ volume without a foodstuff; `no-density`: the foodstuff has no
       * density; `incompatible`: a temperature against a quantity; `out-of-range`: past the
       * ends of a thermostat or gas-mark dial; `invalid`: an unreadable or negative quantity;
       * `unknown-unit`: a code neither the table nor the foodstuff knows.
       */
      reason:
        "needs-food" | "no-density" | "incompatible" | "out-of-range" | "invalid" | "unknown-unit";
    };

export interface ConvertOptions {
  /** The foodstuff being measured — its density bridges mass and volume, its own measures join the list */
  food?: Foodstuff;
  /** Fan oven: the temperature loses `FAN_OFFSET_C` — ignored when converting to a gas mark */
  fan?: boolean;
}

/** A unit as the converter resolves it: from the table, or from the foodstuff's own measures. */
export interface ResolvedUnit {
  dimension: Dimension;
  /** The table's group — absent for a foodstuff's own measure */
  group?: MeasureGroup;
  base: number;
  label: [string, string];
  name: string;
  approx: boolean;
  prefix: boolean;
  spoon?: number;
  style: Style;
  /** A foodstuff's measure whose label already names it: « gros œuf » */
  namesFood?: boolean;
  /** A foodstuff's measure note: « coquille comprise » */
  note?: string;
}

/**
 * Looks a code up — the foodstuff's own measures first (a stick of butter means nothing
 * without butter), then the table.
 */
export function resolveUnit(code: string, food?: Foodstuff): ResolvedUnit | undefined {
  const own = food?.measures?.find((m) => m.id === code);
  if (own)
    return {
      dimension: "mass",
      base: own.grams,
      label: own.label,
      name: own.name ?? own.label[0],
      approx: !!own.approx,
      prefix: false,
      style: "fraction",
      namesFood: own.namesFood,
      note: own.note,
    };
  if (!isMeasureUnit(code)) return undefined;
  const def = MEASURE_UNITS[code];
  return { ...def, approx: !!def.approx, prefix: !!def.prefix };
}

/**
 * What a target list should offer from `from`: temperatures from a temperature, every
 * mass and volume from a quantity — the foodstuff's own measures included. A volume stays
 * on offer from a mass even without a density: `convert` then says a foodstuff is missing,
 * which tells the reader more than a unit gone from the list.
 */
export function targetUnits(from: string, food?: Foodstuff): string[] {
  const src = resolveUnit(from, food);
  const own = food?.measures?.map((m) => m.id) ?? [];
  const all = [...(Object.keys(MEASURE_UNITS) as MeasureUnit[]), ...own];
  if (!src) return all;
  const oven = src.dimension === "temperature";
  return all.filter((code) => (resolveUnit(code, food)!.dimension === "temperature") === oven);
}

// ===== Formatting ===========================================================

const NUM = [2, 3].map((d) => new Intl.NumberFormat("fr-FR", { maximumSignificantDigits: d }));
const INT = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/**
 * Three significant digits, never fewer than the integer part: 0,189 — 14,8 — 237 — 1 250.
 * Two when a density went into it: known to two digits, it can't vouch for a third
 * (« 8 g » of flour in a spoon, not « 7,95 g »).
 */
function decimal(v: number, digits: 2 | 3 = 3): string {
  return Math.abs(v) >= 10 ** digits ? INT.format(v) : NUM[digits - 2].format(v);
}
function decimalValue(v: number, digits: 2 | 3 = 3): number {
  if (v === 0) return 0;
  if (Math.abs(v) >= 10 ** digits) return Math.round(v);
  const p = 10 ** (digits - 1 - Math.floor(Math.log10(Math.abs(v))));
  return Math.round(v * p) / p;
}

/** What a measuring set carries: quarters, thirds and eighths. */
const FRACTIONS: Array<[number, string]> = [
  [0, ""],
  [1 / 8, "⅛"],
  [1 / 4, "¼"],
  [1 / 3, "⅓"],
  [1 / 2, "½"],
  [2 / 3, "⅔"],
  [3 / 4, "¾"],
  [1, ""],
];
/** A set of cups stops at the quarter: an eighth of a cup is two tablespoons. */
const CUP_FRACTIONS = FRACTIONS.filter(([f]) => f !== 1 / 8);
/** Nearest measurable amount — whole part plus one of the set's fractions. */
function nearestMeasurable(v: number, set = FRACTIONS): number {
  const whole = Math.floor(v);
  let best = whole;
  for (const [f] of set) if (Math.abs(whole + f - v) < Math.abs(best - v)) best = whole + f;
  return best;
}
function fractionText(v: number): string {
  const whole = Math.floor(v + 1e-9);
  const frac = v - whole;
  const glyph = FRACTIONS.find(([f]) => Math.abs(f - frac) < 1e-6)?.[1] ?? "";
  if (!glyph) return String(Math.round(v));
  return whole === 0 ? glyph : `${whole} ${glyph}`;
}
/** 1.5 stays singular in French, as in `scaleQty`. */
function label(u: { label: [string, string] }, v: number): string {
  return v < 2 ? u.label[0] : u.label[1];
}

/** A measurable amount drifts too far from the exact one past 2 %: it earns a « ≈ ». */
const DRIFT = 0.02;
function drifts(shown: number, exact: number): boolean {
  if (exact === 0) return shown !== 0;
  return Math.abs(shown - exact) / Math.abs(exact) > DRIFT;
}

/**
 * Below an eighth, a fraction has nothing left to show: the smallest quantities go back to
 * decimals rather than read « 0 ».
 */
function formatFraction(v: number, u: ResolvedUnit): { parts: ConvertedPart[]; shown: number } {
  const m = nearestMeasurable(v);
  if (m === 0 && v > 0)
    return { parts: [{ qty: decimal(v), unit: label(u, v) }], shown: decimalValue(v) };
  return { parts: [{ qty: fractionText(m), unit: label(u, m) }], shown: m };
}

/**
 * A cup as it is actually measured: the largest cup measure that fits, then what is left
 * in tablespoons and teaspoons of that cup's system — « ¾ cup US + 2 c. à s. ». When a
 * cup measure alone lands within 2 %, it stands alone.
 */
function formatCup(v: number, u: ResolvedUnit): { parts: ConvertedPart[]; shown: number } {
  const near = nearestMeasurable(v, CUP_FRACTIONS);
  if (near > 0 && !drifts(near, v))
    return { parts: [{ qty: fractionText(near), unit: label(u, near) }], shown: near };
  // Spoons of the cup's own system: a US cup holds 16 US tablespoons, a metric cup 16 ⅔ of 15 ml.
  const tsp = (u.spoon ?? 15) / 3;
  // Largest cup measure not above the quantity (a hair of tolerance for the float noise).
  const whole = Math.floor(v + 1e-9);
  let cup = whole;
  for (const [f] of CUP_FRACTIONS) if (f < 1 && whole + f <= v + 1e-9) cup = whole + f;
  let restTsp = Math.round((((v - cup) * u.base) / tsp) * 2) / 2;
  // Rounded up, the spoons can land exactly on the next cup measure: then it stands alone.
  const total = cup + (restTsp * tsp) / u.base;
  const step = nearestMeasurable(total, CUP_FRACTIONS);
  if (step > cup && Math.abs(step - total) < 1e-6)
    return { parts: [{ qty: fractionText(step), unit: label(u, step) }], shown: step };
  // Less than half a teaspoon: in teaspoon fractions, never a decimal of a cup.
  if (cup === 0 && restTsp === 0) {
    const n = nearestMeasurable((v * u.base) / tsp);
    if (n === 0) return formatFraction(v, u);
    return { parts: [{ qty: fractionText(n), unit: "c. à c." }], shown: (n * tsp) / u.base };
  }
  // Three teaspoons make a tablespoon, a whole number of tablespoons first. The spoons are
  // written « c. à s. » / « c. à c. » even for a US cup: the reader tops up with the spoons
  // in their drawer, and the 1.4 % between a US and a French spoon stays under the 2 % drift.
  const nTbsp = Math.floor(restTsp / 3 + 1e-9);
  restTsp -= nTbsp * 3;
  const parts: ConvertedPart[] = [];
  if (cup > 0) parts.push({ qty: fractionText(cup), unit: label(u, cup) });
  if (nTbsp > 0) parts.push({ qty: String(nTbsp), unit: "c. à s." });
  if (restTsp > 0) parts.push({ qty: fractionText(restTsp), unit: "c. à c." });
  return { parts, shown: total };
}

/** Pounds, then the ounces left over — « 1 lb + 4 oz ». Below a pound, decimals. */
function formatPound(v: number, u: ResolvedUnit): { parts: ConvertedPart[]; shown: number } {
  if (v < 1) return { parts: [{ qty: decimal(v), unit: label(u, v) }], shown: decimalValue(v) };
  let lb = Math.floor(v);
  let oz = Math.round((v - lb) * 16);
  if (oz === 16) {
    lb += 1;
    oz = 0;
  }
  const parts: ConvertedPart[] = [{ qty: String(lb), unit: "lb" }];
  if (oz > 0) parts.push({ qty: String(oz), unit: "oz" });
  return { parts, shown: lb + oz / 16 };
}

// ===== Oven =================================================================

const toCelsius = (f: number) => ((f - 32) * 5) / 9;
const toFahrenheit = (c: number) => (c * 9) / 5 + 32;

/** Degrees Celsius from any oven reading — undefined past the ends of a gas-mark dial. */
function readOven(v: number, unit: MeasureUnit): number | undefined {
  switch (unit) {
    case "celsius":
      return v;
    case "fahrenheit":
      return toCelsius(v);
    case "thermostat":
      // French dials are graduated 30 °C a step, from th. 1 to th. 10: th. 6 = 180 °C.
      return v < 1 || v > 10 ? undefined : v * 30;
    default: {
      // gas mark: between two known marks, the scale runs straight
      const first = GAS_MARKS[0];
      const last = GAS_MARKS[GAS_MARKS.length - 1];
      if (v < first[0] || v > last[0]) return undefined;
      for (let i = 1; i < GAS_MARKS.length; i++) {
        const [m1, f1] = GAS_MARKS[i - 1];
        const [m2, f2] = GAS_MARKS[i];
        if (v <= m2) return toCelsius(f1 + ((v - m1) / (m2 - m1)) * (f2 - f1));
      }
      return undefined;
    }
  }
}

function formatOven(
  c: number,
  unit: MeasureUnit,
): { parts: ConvertedPart[]; value: number; shown: number } | undefined {
  const lab = MEASURE_UNITS[unit].label[0];
  switch (unit) {
    case "celsius":
    case "fahrenheit": {
      // Oven dials go by fives.
      const value = unit === "celsius" ? c : toFahrenheit(c);
      // `|| 0`: a rounded −0 would print « −0 °C ».
      const shown = Math.round(value / 5) * 5 || 0;
      // The typographic minus, not a hyphen: « −20 °C ».
      return { parts: [{ qty: INT.format(shown).replace("-", "−"), unit: lab }], value, shown };
    }
    case "thermostat": {
      const value = c / 30;
      const shown = Math.round(value * 2) / 2;
      if (shown < 1 || shown > 10) return undefined;
      // Between two graduations the French write both: « th. 6-7 ».
      const qty = Number.isInteger(shown) ? String(shown) : `${shown - 0.5}-${shown + 0.5}`;
      return { parts: [{ qty, unit: lab, prefix: true }], value, shown };
    }
    default: {
      const f = toFahrenheit(c);
      // The nearest mark, as long as the reading is within half a step of the dial.
      const first = GAS_MARKS[0][1];
      const last = GAS_MARKS[GAS_MARKS.length - 1][1];
      if (f < first - 12.5 || f > last + 12.5) return undefined;
      let best = GAS_MARKS[0];
      for (const g of GAS_MARKS) if (Math.abs(g[1] - f) < Math.abs(best[1] - f)) best = g;
      const value = readOvenMark(f);
      return {
        parts: [{ qty: fractionText(best[0]), unit: lab, prefix: true }],
        value,
        shown: best[0],
      };
    }
  }
}
/** The mark a Fahrenheit reading falls on, unrounded — for `value`. */
function readOvenMark(f: number): number {
  for (let i = 1; i < GAS_MARKS.length; i++) {
    const [m1, f1] = GAS_MARKS[i - 1];
    const [m2, f2] = GAS_MARKS[i];
    if (f <= f2 || i === GAS_MARKS.length - 1) return m1 + ((f - f1) / (f2 - f1)) * (m2 - m1);
  }
  return GAS_MARKS[0][0];
}

// ===== Conversion ===========================================================

/**
 * Converts a quantity from one unit to another and writes it the way it is measured.
 *
 * Mass and volume only meet through the foodstuff's `density` (g/ml): 100 g of wheat
 * flour is ≈ 0,19 l, but 100 g of honey is ≈ 0,07 l. The foodstuff's own `measures`
 * (a stick of butter, a pinch of salt) resolve like any unit. Temperatures only convert
 * among themselves, `fan` taking `FAN_OFFSET_C` off for a fan oven.
 *
 * The result reads « ≈ » whenever the page can't vouch for it to the gram: a household
 * measure, a density, or a rounding that drifts more than 2 % from the exact value.
 */
export function convert(
  qty: number,
  from: string,
  to: string,
  opts: ConvertOptions = {},
): Conversion {
  const { food, fan } = opts;
  const src = resolveUnit(from, food);
  const dst = resolveUnit(to, food);
  if (!src || !dst) return { ok: false, reason: "unknown-unit" };
  if (!Number.isFinite(qty)) return { ok: false, reason: "invalid" };

  if (src.dimension === "temperature" || dst.dimension === "temperature") {
    if (src.dimension !== dst.dimension) return { ok: false, reason: "incompatible" };
    const c = readOven(qty, from as MeasureUnit);
    if (c === undefined) return { ok: false, reason: "out-of-range" };
    const target = fan && to !== "gas-mark" ? c - FAN_OFFSET_C : c;
    const out = formatOven(target, to as MeasureUnit);
    if (!out) return { ok: false, reason: "out-of-range" };
    return {
      ok: true,
      parts: out.parts,
      value: out.value,
      // A degree off on a dial doesn't show; a tenth of a mark does.
      approx: Math.abs(out.shown - out.value) >= (dst.style === "oven" && dst.prefix ? 0.1 : 1),
      usedDensity: false,
    };
  }

  if (qty < 0) return { ok: false, reason: "invalid" };
  let amount = qty * src.base;
  let usedDensity = false;
  if (src.dimension !== dst.dimension) {
    if (!food) return { ok: false, reason: "needs-food" };
    if (!food.density) return { ok: false, reason: "no-density" };
    // grams → milliliters divides by the density, milliliters → grams multiplies
    amount = src.dimension === "mass" ? amount / food.density : amount * food.density;
    usedDensity = true;
  }
  const value = amount / dst.base;
  const digits = usedDensity ? 2 : 3;
  const out =
    dst.style === "cup"
      ? formatCup(value, dst)
      : dst.style === "pound"
        ? formatPound(value, dst)
        : dst.style === "fraction"
          ? formatFraction(value, dst)
          : {
              parts: [{ qty: decimal(value, digits), unit: label(dst, value) }],
              shown: decimalValue(value, digits),
            };
  return {
    ok: true,
    parts: out.parts,
    value,
    approx: src.approx || dst.approx || usedDensity || drifts(out.shown, value),
    usedDensity,
  };
}

/** The parts written as one line: « ¾ cup US + 2 c. à s. », « th. 6 ». */
export function formatConversion(parts: ConvertedPart[]): string {
  return parts.map((p) => (p.prefix ? `${p.unit} ${p.qty}` : `${p.qty} ${p.unit}`)).join(" + ");
}

const GLYPHS: Record<string, number> = {
  "⅛": 1 / 8,
  "¼": 1 / 4,
  "⅓": 1 / 3,
  "⅜": 3 / 8,
  "½": 1 / 2,
  "⅝": 5 / 8,
  "⅔": 2 / 3,
  "¾": 3 / 4,
  "⅞": 7 / 8,
};

/**
 * Reads a quantity the way a recipe writes it: « 1,5 », « 1.5 », « ¾ », « 1 ½ », « 3/4 »,
 * « 1 3/4 », « -18 ». Returns `undefined` for anything else.
 */
export function parseQty(text: string): number | undefined {
  // French thousands grouping, as the converter writes it back: « 1 000 » is a thousand.
  const t = text
    .trim()
    .replace(/(\d)[\s\u00a0\u202f](?=\d{3}(?!\d))/g, "$1")
    .replace(/\s+/g, " ");
  if (!t) return undefined;
  const m =
    /^(-)?(?:(\d+(?:[.,]\d+)?)(?: ?([⅛¼⅓⅜½⅝⅔¾⅞])| (\d+)\/(\d+))?|([⅛¼⅓⅜½⅝⅔¾⅞])|(\d+)\/(\d+))$/.exec(
      t,
    );
  if (!m) return undefined;
  const [, neg, num, glyph, fn, fd, loneGlyph, ln, ld] = m;
  let v: number;
  if (loneGlyph) v = GLYPHS[loneGlyph];
  else if (ln) {
    if (Number(ld) === 0) return undefined;
    v = Number(ln) / Number(ld);
  } else {
    // A mixed number carries no decimal: « 1,5 ½ » means nothing.
    if ((glyph || fn) && /[.,]/.test(num)) return undefined;
    v = Number(num.replace(",", "."));
    if (glyph) v += GLYPHS[glyph];
    if (fn) {
      if (Number(fd) === 0) return undefined;
      v += Number(fn) / Number(fd);
    }
  }
  return neg ? -v : v;
}
