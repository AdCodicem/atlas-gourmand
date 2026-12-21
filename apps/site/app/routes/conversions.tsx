import { measureGroupOf } from "@atlas-gourmand/ui";
import { isoDate } from "@atlas-gourmand/site";
import { Conversions } from "@atlas-gourmand/site/conversions";
import type { Route } from "./+types/conversions";
import { conversionsPage } from "../content.server";
import { head } from "../head";
import { recordHistory, useReaderPrefs } from "../journal";
import { rootData, titled, type PageHandle } from "../page";
import { conversionsWords, langOfRequest } from "../words.server";

/*
 * The conversions page (`/fr/conversions`, `/en/conversions`): `@atlas-gourmand/site`'s, drawn from
 * its slice — the foodstuffs the converter weighs and the memo's six tables, computed by
 * `convert()` at build time, so the tables are in the prerendered HTML (ADR 0013). Indexed once the
 * site is, no JSON-LD. The reader's preferences are followed once hydrated (the oven, the measures
 * read first); a conversion through a US, UK or Australian unit is recorded once in the journal's
 * history, which « Changeur de mesures » reads.
 */

const route = { screen: "convert" } as const;

export const handle: PageHandle = { route };

/** The page's slice in its language, and its own words. */
export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  return { ...conversionsPage(lang), words: conversionsWords(lang) };
}

export const meta: Route.MetaFunction = ({ matches, loaderData }) => {
  if (!loaderData) return [];
  const { lang, words } = rootData(matches);
  return head({
    route,
    lang,
    title: titled(words.site.titles.convert),
    description: loaderData.words.conversions.head.description,
  });
};

/** The systems a conversion went through, each recorded the first time, dated. */
function onConvert(from: string, to: string) {
  const conversions: Partial<Record<"us" | "uk" | "au", string>> = {};
  for (const group of [measureGroupOf(from), measureGroupOf(to)])
    if (group === "us" || group === "uk" || group === "au") conversions[group] = isoDate();
  if (Object.keys(conversions).length > 0) recordHistory({ conversions });
}

export default function ConversionsRoute({ loaderData }: Route.ComponentProps) {
  // Undefined in the prerender: the converter opens as the journal does by default.
  const prefs = useReaderPrefs();
  return (
    <Conversions
      // Its defaults are read when it mounts: drawn anew once the reader's preferences are known.
      key={prefs ? "reader" : "default"}
      data={loaderData.data}
      fan={prefs?.oven === "fan"}
      measures={prefs?.measures}
      onConvert={onConvert}
    />
  );
}
