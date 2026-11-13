import { useId, useState, type CSSProperties } from "react";
import { Checkbox } from "../core/Checkbox";
import { Input } from "../core/Input";
import { Select } from "../core/Select";
import {
  convert,
  FAN_OFFSET_C,
  groupUnits,
  MEASURE_UNITS,
  parseQty,
  resolveUnit,
  targetUnits,
  type Conversion,
  type MeasureUnit,
} from "./conversion";
import type { Foodstuff, Pantry } from "./scaling";
import styles from "./UnitConverter.module.css";

/**
 * Unit converter — masses, volumes and oven temperatures, from US cups to mustard glasses.
 *
 * A mass only becomes a volume through a foodstuff's `density`: the list of foodstuffs is
 * drawn from the pantry, and only those carrying a density or measures of their own
 * (a stick of butter, a pinch of salt) are offered.
 * @startingPoint section="Recipe" subtitle="Masses, volumes and oven temperatures, US cups to mustard glasses" viewport="720x420"
 */
export interface UnitConverterProps {
  /** Foodstuff catalog — those without a density nor measures of their own stay out of the list */
  pantry?: Pantry;
  /** Quantity on first render, as it would be typed (default « 100 ») */
  defaultQty?: string;
  /** Unit converted from on first render (default `g`) */
  defaultFrom?: MeasureUnit | (string & {});
  /** Unit converted to on first render (default `us-cup`) */
  defaultTo?: MeasureUnit | (string & {});
  /** Foodstuff `ref` selected on first render — none by default */
  defaultFood?: string;
  /** Default « Convertisseur » */
  title?: string;
  /** The title's heading level, to fit the page's outline — default `h3` */
  titleAs?: "h2" | "h3" | "h4";
  style?: CSSProperties;
}

/** « Farine de blé »: a list entry takes sentence case, the catalog keeps its lowercase. */
const sentence = (s: string) => s.charAt(0).toLocaleUpperCase("fr") + s.slice(1);
/**
 * « de farine », « d'huile » — elided before a vowel, and before the mute h of the few
 * foodstuffs that have one: an aspirated h keeps its « de » (« de haricots », « de hareng »).
 */
const of = (name: string) =>
  /^([aeiouàâéèêëîïôœû]|h(uile|erbe|uître|ydromel))/i.test(name) ? `d'${name}` : `de ${name}`;

/** The target a source falls back to: the other scale for a temperature, cups for grams. */
function fallbackTo(from: string, food?: Foodstuff): string {
  if (resolveUnit(from, food)?.dimension === "temperature")
    return from === "fahrenheit" ? "celsius" : "fahrenheit";
  return from === "g" ? "us-cup" : "g";
}

const REASONS: Record<Exclude<Conversion, { ok: true }>["reason"], string> = {
  "needs-food":
    "Choisis un aliment : 100 g de farine et 100 g de miel ne prennent pas la même place.",
  "no-density": "Le carnet ne connaît pas encore la densité de cet aliment.",
  "out-of-range": "Hors du cadran : aucun four ne se règle jusque-là.",
  incompatible: "Une température ne se convertit qu'en température.",
  invalid: "Écris une quantité : 100, 1,5, ¾ ou 1 ½.",
  "unknown-unit": "Cette mesure n'existe pas pour cet aliment.",
};

export function UnitConverter({
  pantry = {},
  defaultQty = "100",
  defaultFrom = "g",
  defaultTo = "us-cup",
  defaultFood = "",
  title = "Convertisseur",
  titleAs: Title = "h3",
  style,
}: UnitConverterProps) {
  const [text, setText] = useState(defaultQty);
  const [ref, setRef] = useState(defaultFood);
  // The defaults are checked like a choice: a unit the foodstuff doesn't know falls back to
  // the gram, a target of the wrong family to that family's default.
  const [from, setFrom] = useState<string>(() =>
    resolveUnit(defaultFrom, pantry[defaultFood]) ? defaultFrom : "g",
  );
  const [to, setTo] = useState<string>(() =>
    targetUnits(from, pantry[defaultFood]).includes(defaultTo)
      ? defaultTo
      : fallbackTo(from, pantry[defaultFood]),
  );
  const [fan, setFan] = useState(false);
  const resultId = useId();

  const foods = Object.entries(pantry)
    .filter(([, f]) => f.density || f.measures?.length)
    .sort(([, a], [, b]) => a.name.localeCompare(b.name, "fr"));
  const food: Foodstuff | undefined = ref ? pantry[ref] : undefined;
  const src = resolveUnit(from, food);
  const oven = src?.dimension === "temperature";

  // Every unit in the table, then the foodstuff's own under its name.
  // One section per system or country — ounces and pounds under both the US and the UK —,
  // then the foodstuff's own measures under its name.
  const options = (codes: string[]) => [
    ...groupUnits(codes).flatMap(([group, list]) =>
      list.map((code) => ({ value: code, label: sentence(resolveUnit(code)!.name), group })),
    ),
    ...(food?.measures ?? [])
      .filter((m) => codes.includes(m.id))
      .map((m) => ({
        value: m.id,
        label: sentence(m.name ?? m.label[0]),
        group: sentence(food!.name),
      })),
  ];
  const all = [
    ...(Object.keys(MEASURE_UNITS) as string[]),
    ...(food?.measures?.map((m) => m.id) ?? []),
  ];
  const targets = targetUnits(from, food);

  /** A unit that only the old foodstuff knew falls back to the gram. */
  const pickFood = (next: string) => {
    const f = next ? pantry[next] : undefined;
    const known = (code: string) => !!resolveUnit(code, f);
    const nextFrom = known(from) ? from : "g";
    setRef(next);
    setFrom(nextFrom);
    if (!known(to)) setTo(fallbackTo(nextFrom, f));
  };
  /** The target follows when the source changes family: a temperature only goes to a temperature. */
  const pickFrom = (next: string) => {
    setFrom(next);
    if (!targetUnits(next, food).includes(to)) setTo(fallbackTo(next, food));
  };
  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  const qty = parseQty(text);
  const result: Conversion | undefined =
    text.trim() === ""
      ? undefined
      : qty === undefined
        ? { ok: false, reason: "invalid" }
        : convert(qty, from, to, { food, fan });

  // What was typed, read back: « 100 g de farine de blé », « th. 6 ».
  const typed = text.trim().replace(".", ",");
  const srcLabel = src ? (qty !== undefined && qty >= 2 ? src.label[1] : src.label[0]) : "";
  const source = src?.prefix ? `${srcLabel} ${typed}` : `${typed} ${srcLabel}`;
  const fanOn = oven && fan && to !== "gas-mark";
  // How the numbers were taken: the density's note, the foodstuff's measures' own.
  const notes = result?.ok
    ? [
        result.usedDensity ? food?.densityNote : undefined,
        src?.note,
        resolveUnit(to, food)?.note,
      ].filter((n, i, all): n is string => !!n && all.indexOf(n) === i)
    : [];

  return (
    <section className={styles.converter} style={style}>
      {title && <Title className={styles.title}>{title}</Title>}
      <div className={styles.form}>
        <div className={styles.qty}>
          <Input
            label="Quantité"
            inputMode="decimal"
            autoComplete="off"
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-describedby={resultId}
          />
        </div>
        <div className={styles.from}>
          <Select
            label="De"
            value={from}
            onChange={(e) => pickFrom(e.target.value)}
            options={options(all)}
          />
        </div>
        <button
          type="button"
          className={styles.swap}
          aria-label="Inverser les unités"
          title="Inverser les unités"
          onClick={swap}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 17l-18 0" />
            <path d="M6 10l-3 -3l3 -3" />
            <path d="M3 7l18 0" />
            <path d="M18 20l3 -3l-3 -3" />
          </svg>
        </button>
        <div className={styles.to}>
          <Select
            label="Vers"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            options={options(targets)}
          />
        </div>
        <div className={styles.extra}>
          {oven ? (
            to !== "gas-mark" && (
              <Checkbox checked={fan} onChange={(e) => setFan(e.target.checked)}>
                Four à chaleur tournante (−{FAN_OFFSET_C} °C)
              </Checkbox>
            )
          ) : (
            <Select
              label="Aliment"
              value={ref}
              onChange={(e) => pickFood(e.target.value)}
              options={[
                { value: "", label: "Aucun aliment" },
                ...foods.map(([key, f]) => ({ value: key, label: sentence(f.name) })),
              ]}
            />
          )}
        </div>
      </div>

      <output id={resultId} className={styles.result} aria-live="polite">
        {result?.ok ? (
          <>
            <span className={styles.source}>
              {source}
              {food && !oven && !src?.namesFood && ` ${of(food.name)}`}
              {fanOn && ", en chaleur tournante"}
              <span className={styles.srOnly}> :</span>
            </span>{" "}
            <span className={styles.value}>
              {result.approx && <span className={styles.approx}>≈ </span>}
              {result.parts.map((p, i) => (
                <span key={i} className={styles.part}>
                  {i > 0 && <span className={styles.plus}> + </span>}
                  {p.prefix ? (
                    <>
                      <em>{p.unit}</em> {p.qty}
                    </>
                  ) : (
                    <>
                      {p.qty} <em>{p.unit}</em>
                    </>
                  )}
                </span>
              ))}
            </span>{" "}
            {notes.map((n) => (
              <span key={n} className={styles.note}>
                {sentence(n)}.
              </span>
            ))}
          </>
        ) : result ? (
          <span className={styles.reason}>{REASONS[result.reason]}</span>
        ) : (
          <span className={styles.reason}>{REASONS.invalid}</span>
        )}
      </output>
    </section>
  );
}
