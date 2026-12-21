import {
  convert,
  formatConversion,
  grammarOf,
  measureName,
  type Foodstuff,
  type Grammar,
  type Lang,
  type Locale,
  type MeasureUnit,
} from "@atlas-gourmand/ui";
import { contentOf } from "../content/contentOf";

/*
 * What the conversions page reads (M07): the foodstuffs the converter weighs, and the memo tables
 * — computed here by `convert()`, at build time, in the page's language, never typed in. Their
 * titles, headings and notes are the `conversions` namespace's.
 */

/** What the converter takes of a foodstuff: its name and agreements, its density, its measures. */
export type ConversionFood = Pick<
  Foodstuff,
  "name" | "plural" | "whole" | "caliber" | "aisle" | "density" | "densityNote" | "measures"
>;

/** The memo's tables, in the page's order. */
export const MEMO_TABLES = ["french", "spoon", "oven", "us", "uk", "au"] as const;
export type MemoTable = (typeof MEMO_TABLES)[number];

/** A table's rows, each a row heading then its cells, written. */
export type MemoRows = string[][];

/** What the conversions page reads, in one language. */
export interface ConversionsData {
  locale: Locale;
  lang: Lang;
  /** The foodstuffs with a density or measures of their own, by ref */
  pantry: Record<string, ConversionFood>;
  /** Each memo table's rows */
  tables: Record<MemoTable, MemoRows>;
}

type ConvertOptions = Parameters<typeof convert>[3];

/** One conversion as a table cell writes it: « ≈ 200 ml », « 125 g ». */
function cell(qty: number, from: string, to: string, grammar: Grammar, opts?: ConvertOptions) {
  const c = convert(qty, from, to, opts, grammar);
  if (!c.ok) return "—";
  return `${c.approx ? "≈ " : ""}${formatConversion(c.parts)}`;
}
/** Without the « ≈ »: for a column whose heading already says it's approximate. */
function bare(qty: number, from: string, to: string, grammar: Grammar, opts?: ConvertOptions) {
  const c = convert(qty, from, to, opts, grammar);
  return c.ok ? formatConversion(c.parts) : "—";
}
/** The number alone, for a column whose heading names the unit: « 175 », « 6-7 », « ½ ». */
function reading(qty: number, from: string, to: string, grammar: Grammar) {
  const c = convert(qty, from, to, {}, grammar);
  return c.ok ? (c.parts[0]?.qty ?? "—") : "—";
}
/** A name opening a table row: its first letter in capitals, as the reader's language writes it. */
const sentence = (text: string, grammar: Grammar) =>
  text.charAt(0).toLocaleUpperCase(grammar.intl) + text.slice(1);

/** The French measures, spoons first, then the old household ones, smallest first. */
const FRENCH: MeasureUnit[] = [
  "tsp",
  "dessert-spoon",
  "tbsp",
  "liqueur-glass",
  "coffee-cup",
  "yogurt-pot",
  "teacup",
  "mustard-glass",
  "water-glass",
  "bowl",
];

/** Each country's measures, and the metric unit it reads best in. */
const US: Array<[MeasureUnit, string]> = [
  ["us-tsp", "ml"],
  ["us-tbsp", "ml"],
  ["us-cup", "ml"],
  ["us-fl-oz", "ml"],
  ["us-pint", "ml"],
  ["us-quart", "l"],
  ["us-gallon", "l"],
  ["oz", "g"],
  ["lb", "g"],
];
const UK: Array<[MeasureUnit, string]> = [
  ["uk-fl-oz", "ml"],
  ["uk-pint", "ml"],
  ["uk-quart", "l"],
  ["uk-gallon", "l"],
  ["oz", "g"],
  ["lb", "g"],
];
const AU: Array<[MeasureUnit, string]> = [
  ["au-tbsp", "ml"],
  ["metric-cup", "ml"],
];
/** A French dial runs from th. 1 to th. 10. */
const THERMOSTATS = Array.from({ length: 10 }, (_, i) => i + 1);

const rowsOf = (units: Array<[MeasureUnit, string]>, grammar: Grammar): MemoRows =>
  units.map(([u, to]) => [sentence(measureName(u, grammar), grammar), cell(1, u, to, grammar)]);

/** A foodstuff as the converter weighs it — its aisle kept, since a `Foodstuff` has one. */
function conversionFood(f: Foodstuff): ConversionFood {
  return {
    name: f.name,
    ...(f.plural !== undefined && { plural: f.plural }),
    ...(f.whole !== undefined && { whole: f.whole }),
    ...(f.caliber !== undefined && { caliber: f.caliber }),
    aisle: f.aisle,
    ...(f.density !== undefined && { density: f.density }),
    ...(f.densityNote !== undefined && { densityNote: f.densityNote }),
    ...(f.measures !== undefined && { measures: f.measures }),
  };
}

/** What the conversions page reads, in a locale. */
export function conversionsData(locale: Locale): ConversionsData {
  const content = contentOf(locale);
  const grammar = grammarOf(locale);
  const foods = Object.entries(content.pantry).filter(([, f]) => f.density || f.measures?.length);
  const weighed = foods
    .filter(([, f]) => f.density)
    .sort(([, a], [, b]) => a.name.localeCompare(b.name, content.lang));
  return {
    locale: content.locale,
    lang: content.lang,
    pantry: Object.fromEntries(foods.map(([ref, f]) => [ref, conversionFood(f)])),
    tables: {
      french: FRENCH.map((u) => [
        sentence(measureName(u, grammar), grammar),
        cell(1, u, "ml", grammar),
      ]),
      spoon: weighed.map(([, f]) => [
        sentence(f.name, grammar),
        bare(1, "tbsp", "g", grammar, { food: f }),
        bare(1, "tsp", "g", grammar, { food: f }),
      ]),
      oven: THERMOSTATS.map((th) => [
        grammar.decimal(th, 0),
        String(reading(th, "thermostat", "celsius", grammar)),
      ]),
      us: rowsOf(US, grammar),
      uk: rowsOf(UK, grammar),
      au: rowsOf(AU, grammar),
    },
  };
}
