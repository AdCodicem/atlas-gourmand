import {
  countValues,
  filterByFacets,
  foldText,
  indexTree,
  shownNativeName,
  type FacetDef,
  type FacetSelection,
  type Lang,
  type Locale,
  type NativeName,
  type StampInk,
  type StampPrint,
  type StampShape,
  type SuggestionGroup,
  type TreeIndex,
  type TreeNode,
  type WorldZone,
} from "@atlas-gourmand/ui";
// Types alone: the engine runs in the browser over a slice, never over the content.
import type { RecipeFacets, Season } from "../content/data";
import type { DishSketch } from "../content/dishSketches";
import type { SearchWords, ValueFacet } from "../content/searchTexts";
import type { EncyclopediaTile, GestureTile } from "../slices/encyclopedia";
import type { EncyclopediaTab } from "../paths";
import type { Script } from "../slices/scripts";
import { EMPTY, PANEL_FACETS, searchStructures, type SortId } from "./model";
import { interpolate, writeMinutes } from "./words";

/*
 * The faceted search's engine: what the screens run over the search's slice (`searchData`) — the
 * facets, the places, the typed words, the sorts, the tags, the families, the suggestions and the
 * filters written in an address. It imports nothing of the content but its types: a recipe's zone,
 * a detailed country, an allergy read from the pantry are in the slice, never looked up, so the
 * site's client bundle carries the engine without a word of content.
 */

/* ===== The slice ===== */

/** A recipe as the search reads and shows it — its card's words, its facets, where it lies. */
export interface SearchRecipe {
  id: string;
  title: string;
  lang?: string;
  native?: NativeName;
  stamp?: StampPrint;
  subtitle: string;
  countryCode: string;
  country: string;
  region?: string;
  regionId?: string;
  /** Its department in a detailed country (« FR-59 ») */
  subdivision?: string;
  /** That department and its region, top rung first, named */
  subdivisions?: Array<{ id: string; name: string }>;
  ink: StampInk;
  stampShape: StampShape;
  /** The striped placeholder's words, until the dish's sketch exists */
  sketch: string;
  image?: DishSketch;
  imageAlt?: string;
  facets: RecipeFacets;
  /** The recipe it declines */
  mother?: string;
  /** Its country's culinary zone — the tree's first rung */
  zone?: WorldZone;
  /** Whether its country is detailed (ADR 0016): its tree nests subdivisions, not regions */
  detailed?: true;
  /** The allergies its key ingredients break that a card doesn't enter by hand (`no-mustard`…) */
  allergies?: string[];
  /** The few words its family's vignettes write after its name (« au poulet ») */
  short?: string;
}

/** A sheet of the encyclopedia as the search finds and shows it. */
export type SearchSheet = {
  /** The names typed words match — its name, the pantry's, its species, its names elsewhere… */
  terms: string[];
  /** The published recipes it cites — a match brings them up too */
  recipes: string[];
} & (
  | { tab: Exclude<EncyclopediaTab, "gestures">; tile: EncyclopediaTile }
  | { tab: "gestures"; tile: GestureTile }
);

/** The « Pays et région » tree, with what it writes and where its map pins. */
export interface SearchPlaces {
  tree: TreeNode[];
  /** Every key's name: a zone, a country, a region, a subdivision */
  names: Record<string, string>;
  /** What a row writes beside its name: the country an overseas region belongs to */
  notes: Record<string, string>;
  /** Where the facet's map pins a region or a subdivision */
  pins: Record<string, { lat: number; lon: number }>;
}

/** What the search page reads, in one language (ADR 0013). */
export interface SearchData {
  locale: Locale;
  lang: Lang;
  /** The facets' words: their values, the panels, the sorts, the tags… */
  search: SearchWords;
  /** The published recipes, in the journal's order */
  recipes: SearchRecipe[];
  /** The sheets of the three tabs, citing the published recipes alone */
  sheets: SearchSheet[];
  /** The ingredients the recipes call for, by their pantry names, alphabetical */
  ingredients: Array<{ value: string; label: string }>;
  places: SearchPlaces;
  /** The scripts its words write beyond the journal's faces (#62) */
  scripts: Script[];
}

/* ===== What a slice gives, once ===== */

interface SearchLists {
  names: ReadonlyMap<string, string>;
  placeIndex: TreeIndex;
  /** Every place of the tree, in the tree's order */
  placeKeys: string[];
}

const lists = new WeakMap<object, SearchLists>();

/** The slice's lookups, built once per slice. */
export function searchLists(data: Pick<SearchData, "ingredients" | "places">): SearchLists {
  let found = lists.get(data);
  if (!found) {
    const placeIndex = indexTree(data.places.tree);
    found = {
      names: new Map(data.ingredients.map((x) => [x.value, x.label])),
      placeIndex,
      placeKeys: [...placeIndex.children.keys()],
    };
    lists.set(data, found);
  }
  return found;
}

/** An ingredient's name, by its pantry ref. */
export const ingredientName = (data: Pick<SearchData, "ingredients" | "places">, ref: string) =>
  searchLists(data).names.get(ref) ?? ref;

/* ===== Places ===== */

/** Which recipes a key of the tree holds — see the content's `placeHit` for the keys. */
export function placeHit(r: SearchRecipe, key: string): boolean {
  const body = key.slice(2);
  switch (key[0]) {
    case "z":
      return r.zone === body;
    case "k":
      return r.countryCode === body;
    case "n":
      return r.countryCode === body && (r.detailed ? !r.subdivision : !r.regionId);
    case "s":
      return r.subdivisions?.some((s) => s.id === body) ?? false;
    default:
      return `${r.countryCode}|${r.regionId}` === body;
  }
}

type PlaceWords = Pick<SearchData, "search" | "places">;

/** A place's name in the tree. */
export function placeLabel(key: string, data: PlaceWords): string {
  if (key[0] === "n") return data.search.places.noRegion;
  return data.places.names[key] ?? key.slice(2);
}

/** What a place's row writes beside its name — the country of an overseas region. */
export const placeNote = (key: string, data: PlaceWords): string | undefined =>
  data.places.notes[key];

/** A place's name standing alone, out of the tree — as a tag. */
export function placeTag(key: string, data: PlaceWords): string {
  return key[0] === "n"
    ? interpolate(data.search.places.countryNoRegion, {
        country: data.places.names[`k:${key.slice(2)}`] ?? key.slice(2),
      })
    : placeLabel(key, data);
}

/* ===== The facets ===== */

/** What the facets need to know about the reader. */
export interface SearchContext {
  isCooked: (id: string) => boolean;
  /** Countries with at least one stamped recipe */
  tasted: ReadonlySet<string>;
  season: Season;
}

/** The reader's context over the recipes: what they stamped, the season it is. */
export function searchContext(
  recipes: readonly SearchRecipe[],
  isCooked: (id: string) => boolean,
  season: Season,
): SearchContext {
  const tasted = new Set(recipes.filter((r) => isCooked(r.id)).map((r) => r.countryCode));
  return { isCooked, tasted, season };
}

const ALLERGEN_OF: Record<string, string> = {
  "no-gluten": "gluten",
  "no-milk": "milk",
  "no-nuts": "nuts",
  "no-peanut": "peanut",
  "no-egg": "egg",
  "no-fish": "fish",
  "no-shellfish": "shellfish",
  "no-soy": "soy",
  "no-sesame": "sesame",
  "no-celery": "celery",
};

export function searchFacets(ctx: SearchContext): FacetDef<SearchRecipe>[] {
  return [
    { id: "course", match: (r, v) => r.facets.courses.includes(v as never) },
    { id: "spirit", match: (r, v) => r.facets.spirit.includes(v as never) },
    // a ceiling: one pill at a time, « under it » passes
    { id: "total", match: (r, v) => r.facets.minutes.total <= Number(v) },
    { id: "active", match: (r, v) => r.facets.minutes.active <= Number(v) },
    // every « avec » required, every « sans » excluded
    { id: "with", mode: "all", match: (r, v) => r.facets.ingredients.includes(v) },
    { id: "without", mode: "all", match: (r, v) => !r.facets.ingredients.includes(v) },
    { id: "place", match: placeHit },
    { id: "ease", match: (r, v) => r.facets.ease === Number(v) },
    { id: "cost", match: (r, v) => r.facets.cost === Number(v) },
    { id: "protein", match: (r, v) => r.facets.protein === v },
    // every box of the diet adds a demand
    {
      id: "diet",
      mode: "all",
      match: (r, v) => {
        if (v === "vegetarian") return r.facets.diet === "vegetarian" || r.facets.diet === "vegan";
        if (v === "vegan") return r.facets.diet === "vegan";
        if (v === "no-pork") return !r.facets.pork;
        const allergen = ALLERGEN_OF[v];
        // the others are read from the key ingredients: the slice carries them on the card
        if (!allergen) return !r.allergies?.includes(v);
        return !r.facets.allergens.includes(allergen as never);
      },
    },
    { id: "spice", match: (r, v) => r.facets.spice <= Number(v) },
    { id: "cooking", match: (r, v) => r.facets.cooking.includes(v as never) },
    // a dish of all year goes with every season
    {
      id: "season",
      match: (r, v) =>
        !r.facets.seasons.length ||
        r.facets.seasons.includes((v === "now" ? ctx.season : v) as Season),
    },
    { id: "occasion", match: (r, v) => r.facets.occasions.includes(v as never) },
    { id: "ahead", match: (r, v) => r.facets.ahead.includes(v as never) },
    {
      id: "journal",
      match: (r, v) =>
        v === "todo"
          ? !ctx.isCooked(r.id)
          : v === "done"
            ? ctx.isCooked(r.id)
            : !ctx.tasted.has(r.countryCode),
    },
  ];
}

/* ===== The typed words ===== */

/**
 * Whether a recipe answers the typed words (folded): its names, description, places, ingredients —
 * the card's words and the pantry's names in the reading language.
 */
export function queryHit(
  r: SearchRecipe,
  q: string,
  data: Pick<SearchData, "ingredients" | "places">,
): boolean {
  if (!q) return true;
  const texts = [
    r.title,
    r.native?.name,
    r.native?.romanized,
    r.subtitle,
    r.country,
    r.region,
    ...r.facets.ingredients.map((ref) => ingredientName(data, ref)),
  ];
  return texts.some((t) => t && foldText(t).includes(q));
}

/** The sheets the typed words (folded) bring up: any of their names holds them. */
export function sheetHits(data: Pick<SearchData, "sheets">, q: string): SearchSheet[] {
  if (!q) return [];
  return data.sheets.filter((sheet) => sheet.terms.some((t) => foldText(t).includes(q)));
}

/**
 * What the typed words (folded) let through: a recipe that answers them, or one a sheet they bring
 * up cites — « coriandre longue » finds the laabs, whose key ingredients don't name it.
 */
export function queryFilter(
  data: Pick<SearchData, "sheets" | "ingredients" | "places">,
  q: string,
): (r: SearchRecipe) => boolean {
  if (!q) return () => true;
  const cited = new Set(sheetHits(data, q).flatMap((sheet) => sheet.recipes));
  return (r) => cited.has(r.id) || queryHit(r, q, data);
}

/* ===== Sorting ===== */

export function sortRecipes(
  list: SearchRecipe[],
  sort: SortId,
  ctx: SearchContext,
): SearchRecipe[] {
  const f = (r: SearchRecipe) => r.facets;
  const by: Record<Exclude<SortId, "relevance">, (a: SearchRecipe, b: SearchRecipe) => number> = {
    quick: (a, b) => f(a).minutes.total - f(b).minutes.total,
    easy: (a, b) => f(a).ease - f(b).ease || f(a).minutes.active - f(b).minutes.active,
    cheap: (a, b) => f(a).cost - f(b).cost || f(a).minutes.total - f(b).minutes.total,
    // what you haven't cooked first, from countries you haven't tasted first
    discovery: (a, b) =>
      Number(ctx.isCooked(a.id)) - Number(ctx.isCooked(b.id)) ||
      Number(ctx.tasted.has(a.countryCode)) - Number(ctx.tasted.has(b.countryCode)),
  };
  return sort === "relevance" ? list : [...list].sort(by[sort]);
}

/* ===== The families ===== */

/** A card of the results: the recipe it opens on, its sisters that pass folded under it. */
export interface ResultFamily {
  head: SearchRecipe;
  kids: SearchRecipe[];
}

/**
 * The results, a card per family: the first recipe of each family to come in the results' order
 * opens the card — the mother when she passes, a sister otherwise — and the rest of the family
 * that passes folds under it, in the family's own order.
 */
export function familiesOf(found: SearchRecipe[], recipes: SearchRecipe[]): ResultFamily[] {
  const byFamily = new Map<string, SearchRecipe[]>();
  for (const r of found) {
    const key = r.mother ?? r.id;
    byFamily.set(key, [...(byFamily.get(key) ?? []), r]);
  }
  return [...byFamily.entries()].map(([key, members]) => {
    // The family's order: the mother, then her declinations as the journal lists them.
    const order = (r: SearchRecipe) => (r.id === key ? -1 : recipes.indexOf(r));
    const [head, ...kids] = [...members].sort((a, b) => order(a) - order(b));
    return { head, kids };
  });
}

/* ===== A search, whole ===== */

/** What a search is: the filters ticked, the words typed, the order, the families folded or not. */
export interface SearchState {
  sel: FacetSelection;
  q: string;
  sort: SortId;
  grouped: boolean;
}

/** The unfiltered search — what the page opens on. */
export const SEARCH_START: SearchState = { sel: EMPTY, q: "", sort: "relevance", grouped: true };

/** What a search lists: the recipes in order, their families, the sheets the words bring up. */
export function searchResults(
  data: SearchData,
  state: Pick<SearchState, "sel" | "q" | "sort" | "grouped">,
  ctx: SearchContext,
) {
  const facets = searchFacets(ctx);
  const q = foldText(state.q.trim());
  const extra = queryFilter(data, q);
  const found = sortRecipes(
    filterByFacets(data.recipes, facets, state.sel, extra),
    state.sort,
    ctx,
  );
  return {
    facets,
    /** The words, folded */
    q,
    /** The typed words' filter, which a facet's counts take in */
    extra,
    found,
    families: state.grouped
      ? familiesOf(found, data.recipes)
      : found.map((head) => ({ head, kids: [] })),
    sheets: sheetHits(data, q),
  };
}

/* ===== Words ===== */

/** A time written as the journal writes it: « 45 min », « 2 h 30 », « 3 jours ». */
export function formatMinutes(m: number, data: { search: SearchWords }): string {
  return writeMinutes(m, data.search.time, data.search.locale);
}

type ValueList = ReadonlyArray<readonly [string, string]>;

/** A fixed facet's value's label — `diet` reads the allergies too. */
function valueName(facet: string, v: string, words: SearchWords): string {
  const values = words.values as unknown as Record<string, ValueList | undefined>;
  const list = facet === "diet" ? [...values.diet!, ...values.allergy!] : (values[facet] ?? []);
  return list.find((x) => x[0] === v)?.[1] ?? v;
}

/** A ticked value's tag, standing alone above the results. */
export function tagLabel(facet: string, v: string, ctx: SearchContext, data: SearchData): string {
  const { search } = data;
  const time = () => formatMinutes(Number(v), data);
  const ingredient = () => ingredientName(data, v);
  switch (facet) {
    case "total":
      return interpolate(search.tags.total, { time: time() });
    case "active":
      return interpolate(search.tags.active, { time: time() });
    case "with":
      return interpolate(search.tags.with, { ingredient: ingredient() });
    case "without":
      return interpolate(search.tags.without, { ingredient: ingredient() });
    case "place":
      return placeTag(v, data);
    case "spice":
      return search.tags.spice[v as keyof SearchWords["tags"]["spice"]] ?? v;
    case "season":
      return v === "now"
        ? interpolate(search.tags.seasonNow, { season: search.seasons[ctx.season] })
        : valueName("season", v, search);
    default:
      return valueName(facet, v, search);
  }
}

/* ===== The address ===== */

/** The facets in an address's order — one parameter each, named as the engine names it. */
const FACETS = Object.values(PANEL_FACETS).flat();

/** The values a facet may take, the open lists (ingredients, places) read from the slice. */
function knownValues(facet: string, data: Pick<SearchData, "ingredients" | "places">) {
  const values = searchStructures.values as unknown as Record<ValueFacet, readonly string[]>;
  switch (facet) {
    case "total":
    case "active":
      return values.time;
    case "with":
    case "without":
      return data.ingredients.map((x) => x.value);
    case "place":
      return searchLists(data).placeKeys;
    case "diet":
      return [...values.diet, ...values.allergy];
    case "season":
      return ["now", ...values.season];
    default:
      return values[facet as ValueFacet] ?? [];
  }
}

/**
 * A search as an address's query — `?with=egg&place=k:FR&q=fromage`: one parameter per facet,
 * repeated for each value, in the panels' order; `q` for the words, `sort` unless « Pertinence »,
 * `grouped=no` when the declinations stand apart. The unfiltered search is no query at all (`""`).
 */
export function searchQuery(state: Partial<SearchState>): string {
  const params = new URLSearchParams();
  for (const facet of FACETS) for (const v of state.sel?.[facet] ?? []) params.append(facet, v);
  const q = state.q?.trim();
  if (q) params.set("q", q);
  if (state.sort && state.sort !== "relevance") params.set("sort", state.sort);
  if (state.grouped === false) params.set("grouped", "no");
  const query = params.toString();
  return query ? `?${query}` : "";
}

/**
 * The search an address's query asks for — what `searchQuery` wrote reads back the same. A
 * parameter or a value the engine doesn't know is ignored; a ceiling keeps its first value.
 */
export function readSearchQuery(
  query: string | URLSearchParams,
  data: Pick<SearchData, "ingredients" | "places">,
): SearchState {
  const params = typeof query === "string" ? new URLSearchParams(query) : query;
  const single = new Set(["total", "active", "spice"]);
  const sel = Object.fromEntries(
    FACETS.map((facet) => {
      const known = new Set(knownValues(facet, data));
      const asked = [...new Set(params.getAll(facet).filter((v) => known.has(v)))];
      return [facet, single.has(facet) ? asked.slice(0, 1) : asked];
    }),
  );
  const sort = params.get("sort");
  return {
    sel,
    q: params.get("q") ?? "",
    sort: (searchStructures.sorts as readonly string[]).includes(sort ?? "")
      ? (sort as SortId)
      : "relevance",
    grouped: params.get("grouped") !== "no",
  };
}

/** The selection with one more value, unless it holds it already. */
export const addValue = (facet: string, v: string) => (cur: FacetSelection) =>
  (cur[facet] ?? []).includes(v) ? cur : { ...cur, [facet]: [...(cur[facet] ?? []), v] };

/* ===== The suggestions ===== */

/** The words a list of suggestions writes besides the slice's: the site's catalog's. */
export interface SuggestionWords {
  /** The ingredients' group: « Ingrédient » */
  ingredient: string;
  /** The recipes' group: « Recette » */
  recipe: string;
  /** The red pill: « sans » */
  without: string;
  /** Its accessible name, which begins with what it shows: « sans coriandre » */
  withoutLabel: (label: string) => string;
}

export interface SuggestionOptions {
  /** The typed words, folded (`foldText`) */
  q: string;
  /** The current selection — what a pick adds to, what the counts are counted against */
  sel: FacetSelection;
  facets: FacetDef<SearchRecipe>[];
  data: SearchData;
  words: SuggestionWords;
  /** Where a pick leads: the search with that selection, a recipe's page — each line a link */
  href?: { search: (sel: FacetSelection) => string; recipe: (id: string) => string };
  /** Applies the picked filter in place — run before the link is followed */
  pick?: (change: (cur: FacetSelection) => FacetSelection) => void;
  /** Opens a recipe in place — run before the link is followed */
  openRecipe?: (id: string) => void;
}

/**
 * What the typed words could mean — an ingredient, a protein, a place, a course, a recipe — each
 * with what picking it would show given the current selection, in the slice's language. Shared by
 * the search page's field and the header's; each pick a link where `href` says where it leads.
 */
export function suggestionGroups({
  q,
  sel,
  facets,
  data,
  words,
  href,
  pick,
  openRecipe,
}: SuggestionOptions): SuggestionGroup[] {
  if (!q) return [];
  const { recipes, search } = data;
  const { placeIndex, placeKeys } = searchLists(data);
  const count = (facet: string, values: readonly string[]) =>
    countValues(recipes, facets, sel, facet, values);
  /** Whether a place, or one of its parents, is already ticked: picking it changes nothing. */
  const placeTicked = (v: string) => {
    for (let k: string | undefined = v; k; k = placeIndex.parent.get(k))
      if ((sel.place ?? []).includes(k)) return true;
    return false;
  };
  const choose = (facet: string, v: string) => {
    const change =
      facet === "place" && placeTicked(v) ? (cur: FacetSelection) => cur : addValue(facet, v);
    return {
      ...(href && { href: href.search(change(sel)) }),
      ...(pick && { onPick: () => pick(change) }),
    };
  };
  const taken = new Set([...(sel.with ?? []), ...(sel.without ?? [])]);
  const ing = data.ingredients
    .filter((x) => !taken.has(x.value) && foldText(x.label).includes(q))
    .slice(0, 3);
  const ingCount = count(
    "with",
    ing.map((x) => x.value),
  );
  const pr = search.values.protein.filter(
    ([v, l]) =>
      foldText(l).includes(q) || search.proteinWords[v].some((w) => foldText(w).startsWith(q)),
  );
  const prCount = count(
    "protein",
    pr.map(([v]) => v),
  );
  const place = (k: string) => placeLabel(k, data);
  const places = placeKeys
    .filter((k) => k[0] !== "n" && foldText(place(k)).includes(q))
    .slice(0, 3);
  const placeCount = count("place", places);
  const courses = search.values.course.filter(([, l]) => foldText(l).includes(q));
  const courseCount = count(
    "course",
    courses.map(([v]) => v),
  );
  const named = recipes
    .filter((r) =>
      [r.title, r.native?.name, r.native?.romanized, r.subtitle].some(
        (x) => x && foldText(x).includes(q),
      ),
    )
    .slice(0, 3);
  const zone = (cc: string) => {
    const parent = placeIndex.parent.get(`k:${cc}`);
    return parent ? place(parent) : undefined;
  };
  const panel = (id: string) => search.panels.find(([p]) => p === id)?.[1] ?? id;
  return [
    {
      id: "ingredient",
      title: words.ingredient,
      items: ing.map((x) => ({
        id: x.value,
        label: x.label,
        withPrefix: true,
        count: ingCount[x.value],
        ...choose("with", x.value),
        alt: {
          label: words.without,
          ariaLabel: words.withoutLabel(x.label),
          ...choose("without", x.value),
        },
      })),
    },
    {
      id: "protein",
      title: panel("protein"),
      items: pr.map(([v, l]) => ({
        id: v,
        label: l,
        count: prCount[v],
        ...choose("protein", v),
      })),
    },
    {
      id: "place",
      title: panel("place"),
      items: places.map((k) => ({
        id: k,
        label: place(k),
        sub:
          k[0] === "r"
            ? place(`k:${k.slice(2).split("|")[0]}`)
            : k[0] === "k"
              ? zone(k.slice(2))
              : undefined,
        count: placeCount[k],
        ...choose("place", k),
      })),
    },
    {
      id: "course",
      title: panel("course"),
      items: courses.map(([v, l]) => ({
        id: v,
        label: l,
        count: courseCount[v],
        ...choose("course", v),
      })),
    },
    {
      id: "recipe",
      title: words.recipe,
      items: named.map((r) => ({
        id: r.id,
        label: r.title,
        lang: r.lang,
        title: true,
        native: shownNativeName(r.title, r.native),
        sub: r.country,
        ...(href && { href: href.recipe(r.id) }),
        ...(openRecipe && { onPick: () => openRecipe(r.id) }),
      })),
    },
  ];
}
