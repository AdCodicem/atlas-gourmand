import { useId, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  Card,
  convert,
  formatConversion,
  measureName,
  UnitConverter,
  type Grammar,
  type MeasureGroup,
  type MeasureUnit,
} from "@atlas-gourmand/ui";
import type { MeasureSystem } from "@atlas-gourmand/site";
import { useGrammar } from "../i18n";
import { useContent } from "./content";
import shared from "@atlas-gourmand/site/page.module.css";
import s from "./site.module.css";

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
  return c.ok ? c.parts[0].qty : "—";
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

const rowsOf = (units: Array<[MeasureUnit, string]>, grammar: Grammar) =>
  units.map(([u, to]) => [sentence(measureName(u, grammar), grammar), cell(1, u, to, grammar)]);

function Memo({
  title,
  head,
  rows,
  note,
}: {
  title: string;
  head: string[];
  rows: ReactNode[][];
  note: ReactNode;
}) {
  const id = useId();
  return (
    <Card>
      <h3 id={id} className={s.memoTitle}>
        {title}
      </h3>
      <div className={s.memoScroll}>
        <table className={s.memoTable} aria-labelledby={id}>
          <thead>
            <tr>
              {head.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([first, ...rest], i) => (
              <tr key={i}>
                <th scope="row">{first}</th>
                {rest.map((c, j) => (
                  <td key={j}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={s.memoNote}>{note}</p>
    </Card>
  );
}

/** The profile's measure systems, as the converter files them. */
const GROUP_OF: Record<MeasureSystem, MeasureGroup> = {
  fr: "traditional",
  us: "us",
  uk: "uk",
  au: "au",
};

export function Conversions({
  fan = false,
  measures = [],
  onConvert,
}: {
  /** The reader's oven is a fan oven: the converter opens with « Chaleur tournante » ticked */
  fan?: boolean;
  /** The measures the reader reads: the converter lists them first */
  measures?: readonly MeasureSystem[];
  /** A conversion was made — the journal counts the systems used (« Changeur de mesures ») */
  onConvert?: (from: string, to: string) => void;
} = {}) {
  const { t } = useTranslation("conversions");
  const { pantry, lang } = useContent();
  const grammar = useGrammar();
  const weighed = Object.entries(pantry)
    .filter(([, f]) => f.density)
    .sort(([, a], [, b]) => a.name.localeCompare(b.name, lang));
  const byCountry = [t("memo.measure"), t("memo.equivalent")];

  return (
    <main className={shared.container}>
      <header className={s.pageHead}>
        <h1 className={s.h1Page}>{t("head.title")}</h1>
        <p className={s.lead}>{t("head.lead")}</p>
      </header>

      <div className={s.convertLayout}>
        <UnitConverter
          pantry={pantry}
          defaultFood="wheat-flour"
          defaultTo="l"
          titleAs="h2"
          defaultFan={fan}
          firstGroups={measures.map((m) => GROUP_OF[m])}
          onConvert={onConvert}
        />
        <Card dashed tilt={-1} className={s.convertTip}>
          <span className={shared.tip}>{t("tip")}</span>
        </Card>
      </div>

      <section className={shared.section}>
        <h2 className={shared.blockTitle}>{t("memo.title")}</h2>
        <div className={s.memoGrid}>
          <Memo
            title={t("memo.french.title")}
            head={[t("memo.measure"), t("memo.capacity")]}
            rows={FRENCH.map((u) => [
              sentence(measureName(u, grammar), grammar),
              cell(1, u, "ml", grammar),
            ])}
            note={t("memo.french.note")}
          />
          <Memo
            title={t("memo.spoon.title")}
            head={[t("memo.food"), t("memo.perTbsp"), t("memo.perTsp")]}
            rows={weighed.map(([, f]) => [
              sentence(f.name, grammar),
              bare(1, "tbsp", "g", grammar, { food: f }),
              bare(1, "tsp", "g", grammar, { food: f }),
            ])}
            note={t("memo.spoon.note")}
          />
          <Memo
            title={t("memo.oven.title")}
            head={[t("memo.thermostat"), t("memo.celsius")]}
            rows={THERMOSTATS.map((th) => [
              grammar.decimal(th, 0),
              reading(th, "thermostat", "celsius", grammar),
            ])}
            note={t("memo.oven.note")}
          />
          <Memo
            title={t("memo.us.title")}
            head={byCountry}
            rows={rowsOf(US, grammar)}
            note={t("memo.us.note")}
          />
          <Memo
            title={t("memo.uk.title")}
            head={byCountry}
            rows={rowsOf(UK, grammar)}
            note={t("memo.uk.note")}
          />
          <Memo
            title={t("memo.au.title")}
            head={byCountry}
            rows={rowsOf(AU, grammar)}
            note={t("memo.au.note")}
          />
        </div>
      </section>
    </main>
  );
}
