import { useId, type ReactNode } from "react";
import {
  Card,
  convert,
  formatConversion,
  MEASURE_UNITS,
  UnitConverter,
  type MeasureUnit,
} from "@atlas-gourmand/ui";
import { pantry } from "./data";
import s from "./site.module.css";

/** One conversion as a table cell writes it: « ≈ 200 ml », « 125 g ». */
function cell(qty: number, from: string, to: string, opts?: Parameters<typeof convert>[3]) {
  const c = convert(qty, from, to, opts);
  if (!c.ok) return "—";
  return `${c.approx ? "≈ " : ""}${formatConversion(c.parts)}`;
}
/** Without the « ≈ »: for a column whose heading already says it's approximate. */
function bare(qty: number, from: string, to: string, opts?: Parameters<typeof convert>[3]) {
  const c = convert(qty, from, to, opts);
  return c.ok ? formatConversion(c.parts) : "—";
}
/** The number alone, for a column whose heading names the unit: « 175 », « 6-7 », « ½ ». */
function reading(qty: number, from: string, to: string) {
  const c = convert(qty, from, to);
  return c.ok ? c.parts[0].qty : "—";
}
const sentence = (t: string) => t.charAt(0).toLocaleUpperCase("fr") + t.slice(1);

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

const rowsOf = (units: Array<[MeasureUnit, string]>) =>
  units.map(([u, to]) => [sentence(MEASURE_UNITS[u].name), cell(1, u, to)]);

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

export function Conversions() {
  const weighed = Object.entries(pantry)
    .filter(([, f]) => f.density)
    .sort(([, a], [, b]) => a.name.localeCompare(b.name, "fr"));

  return (
    <main className={s.container}>
      <header className={s.pageHead}>
        <h1 className={s.h1Page}>Les mesures du monde</h1>
        <p className={s.lead}>
          Une recette de Chicago en cups, un gâteau de grand-mère au verre à moutarde, un four
          anglais au gas mark : ramène tout à ta balance et à ton thermostat.
        </p>
      </header>

      <div className={s.convertLayout}>
        <UnitConverter pantry={pantry} defaultFood="wheat-flour" defaultTo="l" titleAs="h2" />
        <Card dashed tilt={-1} className={s.convertTip}>
          <span className={s.tip}>
            Astuce du carnet : pèse plutôt que de mesurer. Selon la main qui la remplit, une cup de
            farine varie d'un bon quart.
          </span>
        </Card>
      </div>

      <section className={s.section}>
        <h2 className={s.blockTitle}>Le mémento</h2>
        <div className={s.memoGrid}>
          <Memo
            title="Cuillères, tasses et verres"
            head={["Mesure", "Contenance"]}
            rows={FRENCH.map((u) => [sentence(MEASURE_UNITS[u].name), cell(1, u, "ml")])}
            note={<>Les cuillères se mesurent rases, les tasses et les verres à ras bord.</>}
          />
          <Memo
            title="Une cuillère de…"
            head={["Aliment", "1 c. à s.", "1 c. à c."]}
            rows={weighed.map(([, f]) => [
              sentence(f.name),
              bare(1, "tbsp", "g", { food: f }),
              bare(1, "tsp", "g", { food: f }),
            ])}
            note={
              <>
                En grammes, à quelques grammes près. Les poudres sont versées à la cuillère puis
                arasées, jamais tassées.
              </>
            }
          />
          <Memo
            title="Le four"
            head={["Thermostat", "°C"]}
            rows={THERMOSTATS.map((th) => [String(th), reading(th, "thermostat", "celsius")])}
            note={<>Four à chaleur tournante : retire 20 °C.</>}
          />
          <Memo
            title="Mesures américaines"
            head={["Mesure", "Équivalent"]}
            rows={rowsOf(US)}
            note={
              <>
                Un stick de beurre pèse 113 g : c'est une demi-cup. Les onces et les livres sont les
                mêmes qu'au Royaume-Uni.
              </>
            }
          />
          <Memo
            title="Mesures britanniques"
            head={["Mesure", "Équivalent"]}
            rows={rowsOf(UK)}
            note={
              <>
                Une pint anglaise contient un cinquième de plus que l'américaine : 20 fl oz contre
                16, et des fl oz un peu plus petits. La cuillère à soupe britannique d'aujourd'hui
                fait 15 ml, comme la nôtre ; les vieux livres la comptent parfois à 17,7 ml.
              </>
            }
          />
          <Memo
            title="Mesures australiennes"
            head={["Mesure", "Équivalent"]}
            rows={rowsOf(AU)}
            note={
              <>
                La cup métrique sert aussi en Nouvelle-Zélande et au Canada. La cuillère à café
                australienne fait 5 ml, comme la nôtre.
              </>
            }
          />
        </div>
      </section>
    </main>
  );
}
