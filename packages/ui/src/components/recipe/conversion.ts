// Unit conversion — masses, volumes and oven temperatures, written the way the reader's
// language writes them (French by default, the journal's language).
//
// The converter has its own set of units, wider than the recipes' `Unit`: the journal
// writes its recipes in metric, but its readers bring back cups from Chicago, pints from
// London and mustard glasses from their grandmother. Metric codes and the two spoons
// (`tbsp` = 15 ml, `tsp` = 5 ml) mean the same thing on both sides.
//
// The table holds numbers only. Every word — a unit's label and name, a section's heading —
// comes from the catalog (`conversion.*`) in the locale of the `Grammar` a function is given,
// and the grammar decides the rest: the number format, whether a measure takes its plural.

import { grammarOf, type Grammar } from "../../i18n/grammar";
import { uiT, type UiT } from "../../i18n/i18n";
import type { Foodstuff } from "./scaling";

/** What a unit measures — only units of the same dimension convert, save through a density. */
export type Dimension = "mass" | "volume" | "temperature";

/** A unit the converter knows, keyed in English — written in the reader's language (`measureLabel`). */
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
 * How a quantity is written in that unit: `decimal` in the language's decimals, `fraction` in
 * the glyphs a measuring set carries (`FRACTIONS`), `cup` as a cup and its spoons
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
  /**
   * As written after a number, singular then plural: « c. à s. », « verres à moutarde ».
   * @deprecated TODO(i18n): French only — read `measureLabel(code, amount, grammar)`.
   */
  label: [one: string, other: string];
  /**
   * Full name, for a unit list: « cuillère à soupe US ».
   * @deprecated TODO(i18n): French only — read `measureName(code, grammar)`.
   */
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
  /** As written after a number, singular then plural: « noix », « pincées » — content, in the page's language */
  label: [one: string, other: string];
  /** Full name for a unit list — the label if absent */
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

/** A unit without its words: what the table holds — the catalog writes the rest. */
type MeasureUnitShape = Omit<MeasureUnitDef, "label" | "name">;

const UNIT_TABLE: Record<MeasureUnit, MeasureUnitShape> = {
  g: {
    dimension: "mass",
    group: "metric",
    base: 1,
    style: "decimal",
  },
  kg: {
    dimension: "mass",
    group: "metric",
    base: 1000,
    style: "decimal",
  },
  ml: {
    dimension: "volume",
    group: "metric",
    base: 1,
    style: "decimal",
  },
  cl: {
    dimension: "volume",
    group: "metric",
    base: 10,
    style: "decimal",
  },
  dl: {
    dimension: "volume",
    group: "metric",
    base: 100,
    style: "decimal",
  },
  l: {
    dimension: "volume",
    group: "metric",
    base: 1000,
    style: "decimal",
  },

  tsp: {
    dimension: "volume",
    group: "spoons",
    base: 5,
    style: "fraction",
  },
  "dessert-spoon": {
    dimension: "volume",
    group: "spoons",
    base: 10,
    style: "fraction",
  },
  tbsp: {
    dimension: "volume",
    group: "spoons",
    base: 15,
    style: "fraction",
  },
  "us-tsp": {
    dimension: "volume",
    group: "us",
    base: US_FL_OZ / 6,
    style: "fraction",
  },
  "us-tbsp": {
    dimension: "volume",
    group: "us",
    base: US_FL_OZ / 2,
    style: "fraction",
  },
  "au-tbsp": {
    dimension: "volume",
    group: "au",
    base: 20,
    style: "fraction",
  },

  "us-cup": {
    dimension: "volume",
    group: "us",
    base: US_FL_OZ * 8,
    spoon: US_FL_OZ / 2,
    style: "cup",
  },
  "metric-cup": {
    dimension: "volume",
    group: "au",
    base: 250,
    spoon: 15,
    style: "cup",
  },

  "us-fl-oz": {
    dimension: "volume",
    group: "us",
    base: US_FL_OZ,
    style: "decimal",
  },
  "us-pint": {
    dimension: "volume",
    group: "us",
    base: US_FL_OZ * 16,
    style: "fraction",
  },
  "us-quart": {
    dimension: "volume",
    group: "us",
    base: US_FL_OZ * 32,
    style: "fraction",
  },
  "us-gallon": {
    dimension: "volume",
    group: "us",
    base: US_FL_OZ * 128,
    style: "fraction",
  },

  "uk-fl-oz": {
    dimension: "volume",
    group: "uk",
    base: UK_FL_OZ,
    style: "decimal",
  },
  "uk-pint": {
    dimension: "volume",
    group: "uk",
    base: UK_FL_OZ * 20,
    style: "fraction",
  },
  "uk-quart": {
    dimension: "volume",
    group: "uk",
    base: UK_FL_OZ * 40,
    style: "fraction",
  },
  "uk-gallon": {
    dimension: "volume",
    group: "uk",
    base: UK_FL_OZ * 160,
    style: "fraction",
  },

  oz: {
    dimension: "mass",
    group: "us",
    also: ["uk"],
    base: OZ,
    style: "decimal",
  },
  lb: {
    dimension: "mass",
    group: "us",
    also: ["uk"],
    base: LB,
    style: "pound",
  },

  "liqueur-glass": {
    dimension: "volume",
    group: "traditional",
    base: 30,
    approx: true,
    style: "fraction",
  },
  "coffee-cup": {
    dimension: "volume",
    group: "traditional",
    base: 100,
    approx: true,
    style: "fraction",
  },
  "yogurt-pot": {
    dimension: "volume",
    group: "traditional",
    base: 125,
    approx: true,
    style: "fraction",
  },
  teacup: {
    dimension: "volume",
    group: "traditional",
    base: 150,
    approx: true,
    style: "fraction",
  },
  "mustard-glass": {
    dimension: "volume",
    group: "traditional",
    base: 200,
    approx: true,
    style: "fraction",
  },
  "water-glass": {
    dimension: "volume",
    group: "traditional",
    base: 250,
    approx: true,
    style: "fraction",
  },
  bowl: {
    dimension: "volume",
    group: "traditional",
    base: 350,
    approx: true,
    style: "fraction",
  },

  celsius: {
    dimension: "temperature",
    group: "oven",
    base: 1,
    style: "oven",
  },
  fahrenheit: {
    dimension: "temperature",
    group: "oven",
    base: 1,
    style: "oven",
  },
  thermostat: {
    dimension: "temperature",
    group: "oven",
    base: 1,
    prefix: true,
    style: "oven",
  },
  "gas-mark": {
    dimension: "temperature",
    group: "oven",
    base: 1,
    prefix: true,
    style: "oven",
  },
};

/** A code of the table — own keys only: « constructor » is not a unit. */
export function isMeasureUnit(code: string): code is MeasureUnit {
  return Object.prototype.hasOwnProperty.call(UNIT_TABLE, code);
}

/**
 * Both forms of a unit's label, singular then plural, in the locale `t` reads. The catalog
 * writes them `label_one` / `label_other` (`label` alone for a symbol that never agrees): count
 * 1 reads the first, 2 the second, in every language it carries. Which one a quantity takes is
 * the grammar's call (`isPluralMeasure`), not i18next's — "¾ cup" is singular in English, where
 * CLDR files 0.75 under « other ».
 */
function tableLabel(code: MeasureUnit, t: UiT): [one: string, other: string] {
  return [
    t(`conversion.units.${code}.label`, { count: 1 }),
    t(`conversion.units.${code}.label`, { count: 2 }),
  ];
}

/** The form of a label that follows an amount, as the grammar agrees it. */
function label(u: { label: [string, string] }, v: number, grammar: Grammar): string {
  return u.label[grammar.isPluralMeasure(v) ? 1 : 0];
}

/**
 * A unit as written after an amount, agreed to it in the grammar's language: « 2 tasses à
 * thé », « 1,5 c. à s. » — "2 teacups", "¾ US cup".
 */
export function measureLabel(code: MeasureUnit, amount: number, grammar = grammarOf()): string {
  return label({ label: tableLabel(code, uiT(grammar.locale)) }, amount, grammar);
}

/** A unit's full name, for a unit list, in the grammar's language: « cuillère à soupe US » — "US tablespoon". */
export function measureName(code: MeasureUnit, grammar = grammarOf()): string {
  return uiT(grammar.locale)(`conversion.units.${code}.name`);
}

/**
 * The converter's units: what each measures, its section, its size, how a quantity is written
 * in it — and its French words.
 * @deprecated TODO(i18n): `label` and `name` are French only — read the numbers here and the
 * words from `measureLabel` / `measureName`, or `resolveUnit` with the reader's grammar.
 */
export const MEASURE_UNITS: Record<MeasureUnit, MeasureUnitDef> = Object.fromEntries(
  (Object.entries(UNIT_TABLE) as Array<[MeasureUnit, MeasureUnitShape]>).map(([code, def]) => [
    code,
    { ...def, label: tableLabel(code, uiT("fr")), name: measureName(code) },
  ]),
) as Record<MeasureUnit, MeasureUnitDef>;

/** The unit list's sections, in the order the page shows them. */
const GROUP_ORDER: MeasureGroup[] = ["metric", "spoons", "traditional", "us", "uk", "au", "oven"];

/** The unit list's headings, in the order the page shows them, in the grammar's language. */
export function measureGroups(grammar = grammarOf()): Array<[MeasureGroup, string]> {
  const t = uiT(grammar.locale);
  return GROUP_ORDER.map((g) => [g, t(`conversion.groups.${g}`)]);
}

/**
 * The unit list's headings, in the order the page shows them.
 * @deprecated TODO(i18n): French only — read `measureGroups(grammar)`.
 */
export const MEASURE_GROUPS: Array<[MeasureGroup, string]> = measureGroups();

/**
 * The codes of a list split into the page's sections, in their order, headed in the grammar's
 * language — a unit listed under several (`also`) appears in each. Codes the table doesn't
 * know (a foodstuff's own measures) are left out: the caller files them under the foodstuff.
 */
export function groupUnits(
  codes: string[],
  grammar = grammarOf(),
): Array<[heading: string, codes: string[]]> {
  const known = codes.filter(isMeasureUnit);
  return measureGroups(grammar)
    .map(([g, heading]): [string, string[]] => [
      heading,
      known.filter((c) => UNIT_TABLE[c].group === g || UNIT_TABLE[c].also?.includes(g)),
    ])
    .filter(([, list]) => list.length > 0);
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
  /**
   * What joins it to the part before, spaces included — « + » when absent (« ¾ cup US + 2 c. à
   * s. »). English writes a pound and its ounces side by side: "1 lb 4 oz".
   */
  join?: string;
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
 * without butter), then the table, its words in the grammar's language. A foodstuff's
 * measures are content: their words come as the pantry wrote them.
 */
export function resolveUnit(
  code: string,
  food?: Foodstuff,
  grammar = grammarOf(),
): ResolvedUnit | undefined {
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
  const def = UNIT_TABLE[code];
  return {
    ...def,
    label: tableLabel(code, uiT(grammar.locale)),
    name: measureName(code, grammar),
    approx: !!def.approx,
    prefix: !!def.prefix,
  };
}

/** What a code measures, without its words — the foodstuff's own measures are masses. */
function dimensionOf(code: string, food?: Foodstuff): Dimension | undefined {
  if (food?.measures?.some((m) => m.id === code)) return "mass";
  return isMeasureUnit(code) ? UNIT_TABLE[code].dimension : undefined;
}

/**
 * What a target list should offer from `from`: temperatures from a temperature, every
 * mass and volume from a quantity — the foodstuff's own measures included. A volume stays
 * on offer from a mass even without a density: `convert` then says a foodstuff is missing,
 * which tells the reader more than a unit gone from the list.
 */
export function targetUnits(from: string, food?: Foodstuff): string[] {
  const src = dimensionOf(from, food);
  const own = food?.measures?.map((m) => m.id) ?? [];
  const all = [...(Object.keys(UNIT_TABLE) as MeasureUnit[]), ...own];
  if (!src) return all;
  const oven = src === "temperature";
  return all.filter((code) => (dimensionOf(code, food) === "temperature") === oven);
}

// ===== Formatting ===========================================================

/** What joins two parts of a quantity, unless a part says otherwise — a sign, not a word. */
const PLUS = " + ";

/** What writing a quantity takes: the reader's grammar, and the words of its catalog. */
interface Pen {
  grammar: Grammar;
  t: UiT;
}
const penOf = (grammar: Grammar): Pen => ({ grammar, t: uiT(grammar.locale) });

interface Formats {
  num: Record<2 | 3, Intl.NumberFormat>;
  int: Intl.NumberFormat;
}
/** The number formats of each `Intl` locale, made once. */
const FORMATS = new Map<string, Formats>();
function formats(intl: string): Formats {
  let f = FORMATS.get(intl);
  if (!f) {
    const sig = (d: number) => new Intl.NumberFormat(intl, { maximumSignificantDigits: d });
    f = {
      num: { 2: sig(2), 3: sig(3) },
      int: new Intl.NumberFormat(intl, { maximumFractionDigits: 0 }),
    };
    FORMATS.set(intl, f);
  }
  return f;
}

/**
 * Three significant digits, never fewer than the integer part: 0,189 — 14,8 — 237 — 1 250
 * (in English 0.189 — 14.8 — 237 — 1,250). Two when a density went into it: known to two
 * digits, it can't vouch for a third (« 8 g » of flour in a spoon, not « 7,95 g »).
 */
function decimal(v: number, pen: Pen, digits: 2 | 3 = 3): string {
  const f = formats(pen.grammar.intl);
  return Math.abs(v) >= 10 ** digits ? f.int.format(v) : f.num[digits].format(v);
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
/** One of the table's units written after an amount, in the pen's language. */
const unitAfter = (code: MeasureUnit, v: number, pen: Pen) =>
  label({ label: tableLabel(code, pen.t) }, v, pen.grammar);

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
function formatFraction(
  v: number,
  u: ResolvedUnit,
  pen: Pen,
): { parts: ConvertedPart[]; shown: number } {
  const { grammar } = pen;
  const m = nearestMeasurable(v);
  if (m === 0 && v > 0)
    return {
      parts: [{ qty: decimal(v, pen), unit: label(u, v, grammar) }],
      shown: decimalValue(v),
    };
  return { parts: [{ qty: fractionText(m), unit: label(u, m, grammar) }], shown: m };
}

/**
 * A cup as it is actually measured: the largest cup measure that fits, then what is left
 * in tablespoons and teaspoons of that cup's system — « ¾ cup US + 2 c. à s. ». When a
 * cup measure alone lands within 2 %, it stands alone.
 */
function formatCup(
  v: number,
  u: ResolvedUnit,
  pen: Pen,
): { parts: ConvertedPart[]; shown: number } {
  const { grammar } = pen;
  const near = nearestMeasurable(v, CUP_FRACTIONS);
  if (near > 0 && !drifts(near, v))
    return { parts: [{ qty: fractionText(near), unit: label(u, near, grammar) }], shown: near };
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
    return { parts: [{ qty: fractionText(step), unit: label(u, step, grammar) }], shown: step };
  // Less than half a teaspoon: in teaspoon fractions, never a decimal of a cup.
  if (cup === 0 && restTsp === 0) {
    const n = nearestMeasurable((v * u.base) / tsp);
    if (n === 0) return formatFraction(v, u, pen);
    return {
      parts: [{ qty: fractionText(n), unit: unitAfter("tsp", n, pen) }],
      shown: (n * tsp) / u.base,
    };
  }
  // Three teaspoons make a tablespoon, a whole number of tablespoons first. The spoons are
  // the recipes' own (« c. à s. » / « c. à c. », "tbsp" / "tsp") even for a US cup: the reader
  // tops up with the spoons in their drawer, and the 1.4 % between a US and a French spoon
  // stays under the 2 % drift.
  const nTbsp = Math.floor(restTsp / 3 + 1e-9);
  restTsp -= nTbsp * 3;
  const parts: ConvertedPart[] = [];
  if (cup > 0) parts.push({ qty: fractionText(cup), unit: label(u, cup, grammar) });
  if (nTbsp > 0) parts.push({ qty: String(nTbsp), unit: unitAfter("tbsp", nTbsp, pen) });
  if (restTsp > 0) parts.push({ qty: fractionText(restTsp), unit: unitAfter("tsp", restTsp, pen) });
  return { parts, shown: total };
}

/**
 * Pounds, then the ounces left over — « 1 lb + 4 oz », "1 lb 4 oz" (the catalog's
 * `betweenPoundsAndOunces`). Below a pound, decimals.
 */
function formatPound(
  v: number,
  u: ResolvedUnit,
  pen: Pen,
): { parts: ConvertedPart[]; shown: number } {
  if (v < 1)
    return {
      parts: [{ qty: decimal(v, pen), unit: label(u, v, pen.grammar) }],
      shown: decimalValue(v),
    };
  let lb = Math.floor(v);
  let oz = Math.round((v - lb) * 16);
  if (oz === 16) {
    lb += 1;
    oz = 0;
  }
  const parts: ConvertedPart[] = [{ qty: String(lb), unit: label(u, lb, pen.grammar) }];
  if (oz > 0) {
    const ounces: ConvertedPart = { qty: String(oz), unit: unitAfter("oz", oz, pen) };
    // Set only where the language parts from the « + »: absent, it is one.
    const join = pen.t("conversion.betweenPoundsAndOunces");
    parts.push(join === PLUS ? ounces : { ...ounces, join });
  }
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
  pen: Pen,
): { parts: ConvertedPart[]; value: number; shown: number } | undefined {
  const lab = tableLabel(unit, pen.t)[0];
  switch (unit) {
    case "celsius":
    case "fahrenheit": {
      // Oven dials go by fives.
      const value = unit === "celsius" ? c : toFahrenheit(c);
      // `|| 0`: a rounded −0 would print « −0 °C ».
      const shown = Math.round(value / 5) * 5 || 0;
      // The typographic minus, not a hyphen: « −20 °C ».
      const qty = formats(pen.grammar.intl).int.format(shown).replace("-", "−");
      return { parts: [{ qty, unit: lab }], value, shown };
    }
    case "thermostat": {
      const value = c / 30;
      const shown = Math.round(value * 2) / 2;
      if (shown < 1 || shown > 10) return undefined;
      // Between two graduations the French write both: « th. 6-7 » ("thermostat 6–7").
      const qty = Number.isInteger(shown)
        ? String(shown)
        : pen.t("conversion.dialRange", { low: String(shown - 0.5), high: String(shown + 0.5) });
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
 *
 * The parts are written in the grammar's language — its numbers, its words, its plurals:
 * « ¾ cup US + 2 c. à s. » in French, "¾ US cup + 2 tbsp" in English.
 */
export function convert(
  qty: number,
  from: string,
  to: string,
  opts: ConvertOptions = {},
  grammar = grammarOf(),
): Conversion {
  const { food, fan } = opts;
  const pen = penOf(grammar);
  const src = resolveUnit(from, food, grammar);
  const dst = resolveUnit(to, food, grammar);
  if (!src || !dst) return { ok: false, reason: "unknown-unit" };
  if (!Number.isFinite(qty)) return { ok: false, reason: "invalid" };

  if (src.dimension === "temperature" || dst.dimension === "temperature") {
    if (src.dimension !== dst.dimension) return { ok: false, reason: "incompatible" };
    const c = readOven(qty, from as MeasureUnit);
    if (c === undefined) return { ok: false, reason: "out-of-range" };
    const target = fan && to !== "gas-mark" ? c - FAN_OFFSET_C : c;
    const out = formatOven(target, to as MeasureUnit, pen);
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
      ? formatCup(value, dst, pen)
      : dst.style === "pound"
        ? formatPound(value, dst, pen)
        : dst.style === "fraction"
          ? formatFraction(value, dst, pen)
          : {
              parts: [{ qty: decimal(value, pen, digits), unit: label(dst, value, grammar) }],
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

/**
 * The parts written as one line: « ¾ cup US + 2 c. à s. », « th. 6 », "1 lb 4 oz". It writes
 * no word of its own: the parts already carry theirs, in the language `convert` was given.
 */
export function formatConversion(parts: ConvertedPart[]): string {
  return parts
    .map((p, i) => {
      const text = p.prefix ? `${p.unit} ${p.qty}` : `${p.qty} ${p.unit}`;
      return i === 0 ? text : `${p.join ?? PLUS}${text}`;
    })
    .join("");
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

/** A locale's decimal mark and thousands separator, as `Intl` writes them — read once. */
const MARKS = new Map<string, { decimal: string; group: string }>();
function marks(intl: string): { decimal: string; group: string } {
  let m = MARKS.get(intl);
  if (!m) {
    const parts = new Intl.NumberFormat(intl).formatToParts(12345.6);
    const mark = (type: string, or: string) => parts.find((p) => p.type === type)?.value ?? or;
    m = { decimal: mark("decimal", "."), group: mark("group", ",") };
    MARKS.set(intl, m);
  }
  return m;
}

/**
 * A number grouped by thousands with a punctuation mark at its head: "1,500", "12,345,678.5".
 * Not "0,500" nor "1,5" nor "1,5000": a comma that groups nothing is a decimal comma. Undefined
 * for a locale that groups with a space, which nothing can take for a decimal mark.
 */
function thousands(group: string): RegExp | undefined {
  if (group !== "," && group !== ".") return undefined;
  const g = group === "." ? "\\." : ",";
  return new RegExp(`^(-?[1-9]\\d{0,2})((?:${g}\\d{3})+)(?![\\d${g}])`);
}

/**
 * Reads a quantity the way a recipe writes it: « 1,5 », « 1.5 », « ¾ », « 1 ½ », « 3/4 »,
 * « 1 3/4 », « -18 ». Returns `undefined` for anything else.
 *
 * Either decimal mark is read in any language — a reader types what their keyboard and their
 * habits give. Thousands grouped by spaces are read everywhere (« 1 000 »); grouped by commas
 * only where the language groups that way (`grammar.intl`): "1,500" is 1500 on an English page,
 * « 1,500 » is 1.5 on a French one.
 */
export function parseQty(text: string, grammar = grammarOf()): number | undefined {
  // Thousands grouped by a space, as the converter writes them back in French: « 1 000 ».
  let t = text
    .trim()
    .replace(/(\d)[\s\u00a0\u202f](?=\d{3}(?!\d))/g, "$1")
    .replace(/\s+/g, " ");
  if (!t) return undefined;
  const { group } = marks(grammar.intl);
  const grouped = thousands(group);
  if (grouped)
    t = t.replace(grouped, (_, head: string, rest: string) => head + rest.split(group).join(""));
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

/**
 * A quantity as typed, written back with the page's decimal mark: « 1.5 » reads « 1,5 » on a
 * French page, "1,5" reads "1.5" on an English one — a thousands group left as typed ("1,500"),
 * fractions untouched.
 */
export function writeQty(text: string, grammar = grammarOf()): string {
  const t = text.trim();
  const { decimal, group } = marks(grammar.intl);
  const other = decimal === "," ? "." : ",";
  if (other === group && thousands(group)?.test(t)) return t;
  return t.replace(other, decimal);
}
