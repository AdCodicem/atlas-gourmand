import { useId } from "react";
import { useTranslation } from "react-i18next";
import { Card, UnitConverter, type MeasureGroup, type Pantry } from "@atlas-gourmand/ui";
import type { MeasureSystem } from "../journal";
import type { ConversionsData, MemoRows, MemoTable } from "../slices/conversions";
import shared from "./page.module.css";
import s from "./conversions.module.css";

export type { ConversionFood, ConversionsData, MemoRows, MemoTable } from "../slices/conversions";

/** One printed table of the memo: its title, its headings, its rows, its note. */
function Memo({
  title,
  head,
  rows,
  note,
}: {
  title: string;
  head: string[];
  rows: MemoRows;
  note: string;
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

export interface ConversionsProps {
  /** The page's slice: the foodstuffs the converter weighs, the memo's tables */
  data: ConversionsData;
  /** The reader's oven is a fan oven: the converter opens with « Chaleur tournante » ticked */
  fan?: boolean;
  /** The measures the reader reads: the converter lists them first */
  measures?: readonly MeasureSystem[];
  /** A conversion was made — the journal counts the systems used (« Changeur de mesures ») */
  onConvert?: (from: string, to: string) => void;
}

/**
 * « Les mesures du monde »: the converter over the foodstuffs it can weigh, and the memo's six
 * tables, computed at build time — never typed in.
 */
export function Conversions({ data, fan = false, measures = [], onConvert }: ConversionsProps) {
  const { t } = useTranslation("conversions");
  const byCountry = [t("memo.measure"), t("memo.equivalent")];
  const head: Record<MemoTable, string[]> = {
    french: [t("memo.measure"), t("memo.capacity")],
    spoon: [t("memo.food"), t("memo.perTbsp"), t("memo.perTsp")],
    oven: [t("memo.thermostat"), t("memo.celsius")],
    us: byCountry,
    uk: byCountry,
    au: byCountry,
  };
  const tables = Object.keys(head) as MemoTable[];

  return (
    <main id="contenu" className={shared.container}>
      <header className={shared.pageHead}>
        <h1 className={shared.h1Page}>{t("head.title")}</h1>
        <p className={shared.lead}>{t("head.lead")}</p>
      </header>

      <div className={s.convertLayout}>
        <UnitConverter
          pantry={data.pantry as Pantry}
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
          {tables.map((id) => (
            <Memo
              key={id}
              title={t(`memo.${id}.title`)}
              head={head[id]}
              rows={data.tables[id]}
              note={t(`memo.${id}.note`)}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
