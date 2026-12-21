import { langOf, type Locale, type TreeNode } from "@atlas-gourmand/ui";
import { contentOf } from "../content/contentOf";
import { countryZone, regionCoords } from "../content/data";
import { sketchProps } from "../content/dishSketches";
import { brokenAllergies, placeLabel, placeNote, placeTree } from "../content/searchModel";
import { DETAILED_COUNTRIES } from "../content/subdivisions";
import type { SearchData, SearchRecipe, SearchSheet } from "../search/engine";
import { gestureTile, ingredientTile, utensilTile } from "./encyclopedia";
import type { SliceOptions } from "./recipe";
import { scriptsOf } from "./scripts";

/*
 * The search's slice (ADR 0013): the published recipes as the search reads and shows them, the
 * encyclopedia's sheets as typed words find them, the ingredients those recipes call for, the
 * « Pays et région » tree, the facets' words — plain data, which the engine
 * (`../search/engine.ts`) runs over without the content.
 */

const cache = new Map<Locale, WeakMap<object, SearchData>>();
const ALL = () => true;

/**
 * What the search page reads, in a locale. `published` keeps it to the recipes the site serves:
 * the cards, the tree, the ingredients, and the recipes each sheet cites. Built once per locale
 * and `published`.
 */
export function searchData(locale: Locale, options: SliceOptions = {}): SearchData {
  const published = options.published ?? ALL;
  let byOptions = cache.get(locale);
  if (!byOptions) cache.set(locale, (byOptions = new WeakMap()));
  let data = byOptions.get(published);
  if (!data) byOptions.set(published, (data = buildSearchData(locale, published)));
  return data;
}

function buildSearchData(locale: Locale, published: (id: string) => boolean): SearchData {
  const content = contentOf(locale);
  const shown = content.recipes.filter((r) => published(r.id));
  const ids = new Set(shown.map((r) => r.id));
  const recipes: SearchRecipe[] = shown.map((r) => {
    const allergies = brokenAllergies(r);
    const short = content.recipePages[r.id]?.short;
    return {
      id: r.id,
      title: r.title,
      ...(r.lang && { lang: r.lang }),
      ...(r.native && { native: r.native }),
      ...(r.stamp && { stamp: r.stamp }),
      subtitle: r.subtitle,
      countryCode: r.countryCode,
      country: r.country,
      ...(r.region !== undefined && { region: r.region }),
      ...(r.regionId !== undefined && { regionId: r.regionId }),
      ...(r.subdivision && { subdivision: r.subdivision }),
      ...(r.subdivisions && { subdivisions: r.subdivisions }),
      ink: r.ink,
      stampShape: r.stampShape,
      sketch: r.sketch,
      ...sketchProps(r.id, content.locale),
      facets: r.facets,
      ...(r.mother && { mother: r.mother }),
      ...(countryZone[r.countryCode] && { zone: countryZone[r.countryCode] }),
      ...(DETAILED_COUNTRIES[r.countryCode] && { detailed: true as const }),
      ...(allergies.length > 0 && { allergies }),
      ...(short && { short }),
    };
  });
  const cites = (mentions: ReadonlyArray<{ id: string }>) =>
    mentions.flatMap((m) => (ids.has(m.id) ? [m.id] : []));
  const sheets: SearchSheet[] = [
    ...content.ingredientSheets.map((i): SearchSheet => ({
      tab: "ingredients",
      tile: ingredientTile(i, content),
      terms: [
        i.name,
        content.pantry[i.ref]?.name,
        i.botany?.species,
        ...i.names.map((n) => n.name),
      ].filter((t): t is string => !!t),
      recipes: cites(i.recipes),
    })),
    ...content.utensilSheets.map((u): SearchSheet => ({
      tab: "utensils",
      tile: utensilTile(u),
      terms: [u.name, u.categoryLabel, ...u.names.map((n) => n.name)],
      recipes: cites(u.recipes),
    })),
    ...content.techniqueSheets.map((t): SearchSheet => ({
      tab: "gestures",
      tile: gestureTile(t),
      terms: [t.name, content.techniqueFamilies[t.family], ...t.names.map((n) => n.name)],
      recipes: cites(t.recipes),
    })),
  ];
  const lang = langOf(content.search.locale);
  const ingredients = [...new Set(shown.flatMap((r) => r.facets.ingredients))]
    .map((ref) => ({ value: ref, label: content.pantry[ref]?.name ?? ref }))
    .sort((a, b) => a.label.localeCompare(b.label, lang));
  // The tree and its words, from the published cards alone.
  const words = { search: content.search, recipes: shown };
  const tree = placeTree(words);
  const keys: string[] = [];
  const walk = (nodes: readonly TreeNode[]) =>
    nodes.forEach((n) => {
      keys.push(n.value);
      walk(n.children ?? []);
    });
  walk(tree);
  const names: Record<string, string> = {};
  const notes: Record<string, string> = {};
  const pins: Record<string, { lat: number; lon: number }> = {};
  for (const key of keys) {
    if (key[0] !== "n") names[key] = placeLabel(key, words);
    const note = placeNote(key, { ...words, countries: content.countries });
    if (note) notes[key] = note;
    // A region is pinned where its recipes are eaten; a detailed country's subdivision where its
    // first recipe lies — a department has no single town to stand for it.
    if (key[0] === "r" && regionCoords[key.slice(2)]) pins[key] = regionCoords[key.slice(2)];
    if (key[0] === "s") {
      const at = content.places.find(
        (p) => ids.has(p.id) && p.subdivisions?.some((s) => s.id === key.slice(2)),
      );
      if (at) pins[key] = { lat: at.lat, lon: at.lon };
    }
  }
  // A country named by a `n:` key alone still needs its name, for its tag.
  for (const key of keys)
    if (key[0] === "n" && !names[`k:${key.slice(2)}`])
      names[`k:${key.slice(2)}`] = placeLabel(`k:${key.slice(2)}`, words);
  const data: Omit<SearchData, "scripts"> = {
    locale: content.locale,
    lang: content.lang,
    search: content.search,
    recipes,
    sheets,
    ingredients,
    places: { tree, names, notes, pins },
  };
  return { ...data, scripts: scriptsOf(data) };
}
