import { useCallback, useEffect } from "react";
import { data } from "react-router";
import { AllergyNote, isoDate, useAllergyWarning, useOvenWords } from "@atlas-gourmand/site";
import { AddToList, EncyclopediaSheet } from "@atlas-gourmand/site/encyclopedia";
import type { Route } from "./+types/sheet";
import { sheetPage } from "../content.server";
import { head } from "../head";
import { scriptLinks } from "../scripts";
import { rootData, titled, type PageHandle } from "../page";
import { tabOfPath } from "../paths";
import { recordHistory, useReaderPrefs } from "../journal";
import { pourItems } from "../basket";
import { langOfRequest, sheetWords } from "../words.server";

/*
 * A sheet of the encyclopedia, under its tab at its slug in each language
 * (`/fr/encyclopedie/ingredients/coriandre-longue`): `@atlas-gourmand/site`'s sheet, drawn from
 * its slice, which the loader builds at build time and the page carries (ADR 0013). Only what the
 * site has: « Dans le carnet » names the published recipes alone, then « Voir les N recettes », a
 * link to the search for its name; « Où le trouver » its words, then, for an ingredient, the form
 * that adds it to the list by hand (M07) — no partners' address book: they are fictional. Once hydrated, it names one of its reader's
 * allergens first, its previews too, writes its temperatures for their oven, and counts in their
 * journal as opened — the first time —, for the labels (« Rat de bibliothèque », « Herboriste »). Its geography draws
 * the outlines the page carries — the countries its map's frame shows —, or, framed on the world,
 * the outlines the root's `MapDataProvider` fetches once hydrated (ADR 0017): the page's script
 * imports no map.
 */

/** The page is the sheet the loader found: the language menus lead to it in the other language. */
export const handle: PageHandle<Route.ComponentProps["loaderData"]> = {
  route: (page) => page && { screen: "encyclopedia", view: { tab: page.tab, item: page.id } },
};

/** The sheet at this slug under its tab, in the page's language, with the encyclopedia's words. */
export function loader({ request, params }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  const tab = tabOfPath(new URL(request.url).pathname, lang);
  const page = tab && sheetPage(tab, lang, params.slug);
  if (!page) throw data(null, { status: 404 });
  return { ...page, words: sheetWords(lang) };
}

export const meta: Route.MetaFunction = ({ matches, loaderData }) => {
  if (!loaderData) return [];
  const { lang, slugs } = rootData(matches);
  const { tab, id, data: sheet, jsonLd } = loaderData;
  return [
    // The faces of the other scripts the page writes, before anything else of its head (#62).
    ...scriptLinks(loaderData.scripts),
    ...head({
      route: { screen: "encyclopedia", view: { tab, item: id } },
      lang,
      slugs,
      title: titled(`${sheet.sheet.name} · ${sheet.encyclopedia}`),
      description: sheet.sheet.lede,
      jsonLd,
    }),
  ];
};

export default function SheetRoute({ loaderData }: Route.ComponentProps) {
  const { tab, id, data: sheet } = loaderData;
  const prefs = useReaderPrefs();
  const breaksOf = useCallback((ref: string) => sheet.breaks[ref] ?? [], [sheet]);
  const warn = useAllergyWarning(breaksOf, prefs?.allergies ?? []);
  const ovenWords = useOvenWords(prefs?.oven);
  // Opened — never a preview: it counts once in the journal, dated.
  useEffect(() => {
    recordHistory({ sheets: [{ tab, id, date: isoDate() }] });
  }, [tab, id]);
  return (
    <EncyclopediaSheet
      key={id}
      data={sheet}
      outlines={loaderData.outlines}
      seeAllHref={loaderData.seeAll}
      warning={tab === "ingredients" && <AllergyNote warning={warn?.(id)} />}
      peekWarning={warn}
      addToList={sheet.tab === "ingredients" && <AddToList data={sheet} onAdd={pourItems} />}
      ovenWords={prefs ? ovenWords : undefined}
    />
  );
}
