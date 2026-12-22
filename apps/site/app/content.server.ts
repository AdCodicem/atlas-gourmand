import type { CountrySubdivisions, JsonLd, WorldCountry } from "@atlas-gourmand/ui";
import { rangeMapOutlines, waypointOutlines } from "@atlas-gourmand/ui/world-map";
import { waypointBorders } from "@atlas-gourmand/ui/subdivisions";
import {
  CONTENT_SLUGS,
  cookData,
  encyclopediaIndexData,
  encyclopediaIndexStructuredData,
  homeData,
  homeStructuredData,
  journalPageData,
  labelData,
  labelEntries,
  labelFacts,
  labelStructures,
  exploreData,
  mapData,
  conversionsData,
  placeData,
  placeIds,
  placeStructuredData,
  recipeBetween,
  recipeData,
  recipeStructuredData,
  scriptsOf,
  searchData,
  shoppingData,
  sheetData,
  sheetStructuredData,
  type CookData,
  type EncyclopediaIndexData,
  type ExploreData,
  type HomeData,
  type JournalPageData,
  type LabelEntry,
  type LabelPageData,
  type MapData,
  type ConversionsData,
  type PlaceData,
  type Script,
  type RecipeData,
  type SearchData,
  type ShoppingData,
  type SheetData,
  type SiteAddresses,
  type TrailStep,
} from "@atlas-gourmand/site/content";
import {
  hrefOf,
  routeOf,
  type EncyclopediaTab,
  type Lang,
  type Slugged,
  type SlugTable,
} from "@atlas-gourmand/site/paths";
import { searchQuery } from "@atlas-gourmand/site/search";
import type { LabelFacts } from "@atlas-gourmand/site";
import { SITE_URL } from "./head";
import { isPublished, PUBLISHED } from "./published";

/*
 * The content, as the site's loaders read it at build time (ADR 0013): the slugs of what has a page,
 * the home, a recipe's page and its cooking mode, the encyclopedia's tabs and sheets in one
 * language. A `.server` module: React Router
 * refuses to let it reach the browser's bundle, so the content never does — a page carries its
 * slice in its HTML and in its `.data`; nor does the world map, whose outlines a recipe's
 * waypoint draws a dozen of. The prerender reads its slugs too, through Vite
 * (`prerender.server.ts`).
 */

let published: SlugTable | undefined;

/**
 * The site's slug table: the published recipes alone, in the list's order, every sheet of the
 * encyclopedia — all published —, and the places holding a published recipe, each under its parent
 * (ADR 0016), each with its slug in every language; nothing else of the content, which has no page
 * yet. Every page carries it (the root's loader), so a link, the
 * language menus and a page's alternates write a recipe's or a sheet's address in either language.
 * A listed recipe the content doesn't have fails the build.
 */
export function publishedSlugs(): SlugTable {
  if (published) return published;
  const recipes = CONTENT_SLUGS.recipe ?? [];
  const recipe = PUBLISHED.map((id): Slugged => {
    const found = recipes.find((r) => r.id === id);
    if (!found) throw new Error(`published.ts lists « ${id} », which the content doesn't have.`);
    return { id, slugs: { ...found.slugs } };
  });
  const sheets = (list: readonly Slugged[] | undefined) =>
    (list ?? []).map(({ id, slugs }) => ({ id, slugs: { ...slugs } }));
  return (published = {
    recipe,
    // Every luggage label has its public page.
    label: labelStructures.map(({ id, slugs }) => ({ id, slugs: { ...slugs } })),
    ingredients: sheets(CONTENT_SLUGS.ingredients),
    utensils: sheets(CONTENT_SLUGS.utensils),
    gestures: sheets(CONTENT_SLUGS.gestures),
    place: placeIds({ published: isPublished }).map((id): Slugged => {
      const found = CONTENT_SLUGS.place?.find((p) => p.id === id);
      if (!found) throw new Error(`The place « ${id} » has no slugs in the content.`);
      return { id, slugs: { ...found.slugs }, ...(found.parent && { parent: found.parent }) };
    }),
  });
}

/** Where the pages are, for their structured data: the site's origin, its published slugs. */
function addresses(): SiteAddresses {
  const slugs = publishedSlugs();
  return {
    absolute: (path) => `${SITE_URL}${path}`,
    hrefOf: (route, l) => hrefOf(route, l, slugs),
  };
}

/** How many recipes the home's « Dernières escales » shows at most. */
const LATEST = 6;

/** The home page, as its loader hands it: its slice and its structured data. */
export interface HomePageData {
  /** What the page shows, in its language — its figures and its list the published recipes */
  data: HomeData;
  /** The `WebSite`, and the `ItemList` of the recipes it lists */
  jsonLd: JsonLd[];
  /** The other scripts it writes, whose faces it links (#62) */
  scripts: Script[];
}

/**
 * The home page in a language: its figures counted from the published recipes, « Dernières
 * escales » the published ones that aren't declinations, newest first (`published.ts`'s order).
 */
export function homePage(lang: Lang): HomePageData {
  const slugs = publishedSlugs();
  const data = homeData(lang, { published: isPublished, newest: PUBLISHED, latest: LATEST });
  const jsonLd = homeStructuredData(data, {
    absolute: (path) => `${SITE_URL}${path}`,
    hrefOf: (route, l) => hrefOf(route, l, slugs),
  });
  return { data, jsonLd, scripts: scriptsOf(data) };
}

/** A recipe's page, as its loader hands it: the recipe, its slice, its structured data. */
export interface RecipePageData {
  id: string;
  /** What the page shows, in its language — its family only the published recipes */
  data: RecipeData;
  /** Its `Recipe` — the journal's recipe as written — and its trail's `BreadcrumbList` */
  jsonLd: JsonLd[];
  /** Its trail's steps between home and the dish: Explorer, then its places that have a page */
  between: TrailStep[];
  /** The other scripts it writes — a native name, a stamp —, whose faces it links (#62) */
  scripts: Script[];
  /** The outlines its waypoint draws: the countries its vignette frames, not the world's */
  outlines: Record<string, WorldCountry>;
  /**
   * The inner boundaries its waypoint draws in a detailed country — the regions' and the
   * departments' across its frame (ADR 0016); none elsewhere
   */
  borders: Record<string, CountrySubdivisions>;
}

/** The published recipe at a slug in a language — none for a slug the site doesn't serve. */
const publishedAt = (lang: Lang, slug: string | undefined) =>
  publishedSlugs().recipe?.find((r) => r.slugs[lang] === slug)?.id;

/**
 * The published recipe at this slug, read in a language — `undefined` for a slug the site doesn't
 * serve. Its trail runs through Explorer and its places that have a page (`recipeBetween`), as a
 * place page's own trail runs, its `BreadcrumbList` following.
 */
export function recipePage(lang: Lang, slug: string | undefined): RecipePageData | undefined {
  const slugs = publishedSlugs();
  const id = publishedAt(lang, slug);
  if (!id) return undefined;
  const data = recipeData(id, lang, { published: isPublished });
  const between = recipeBetween(data, (place) => slugs.place?.some((p) => p.id === place) ?? false);
  const jsonLd = recipeStructuredData(
    data,
    { absolute: (path) => `${SITE_URL}${path}`, hrefOf: (route, l) => hrefOf(route, l, slugs) },
    between,
  );
  // As the recipe screen frames its waypoint: the region around the place, at its usual aspect.
  const framing = {
    countryCode: data.card.countryCode,
    lat: data.page.place.lat,
    lon: data.page.place.lon,
    terroir: data.terroir,
  };
  const outlines = waypointOutlines(framing);
  const borders = waypointBorders(framing);
  return { id, data, jsonLd, between, scripts: scriptsOf(data), outlines, borders };
}

/** A recipe's cooking mode, as its loader hands it: the recipe, and what the mode reads of it. */
export interface CookPageData {
  id: string;
  /** The recipe's card and page, in the page's language */
  data: CookData;
  /** The other scripts it writes — a native name, a stamp —, whose faces it links (#62) */
  scripts: Script[];
}

/**
 * The cooking mode of the published recipe at this slug, read in a language — `undefined` for a
 * slug the site doesn't serve. No structured data: a crawler isn't asked to read it.
 */
export function cookPage(lang: Lang, slug: string | undefined): CookPageData | undefined {
  const id = publishedAt(lang, slug);
  if (!id) return undefined;
  const data = cookData(id, lang);
  return { id, data, scripts: scriptsOf(data) };
}

/** A tab of the encyclopedia, as its loader hands it: its slice and its structured data. */
export interface EncyclopediaTabData {
  data: EncyclopediaIndexData;
  /** Its trail's `BreadcrumbList` */
  jsonLd: JsonLd[];
  /** The other scripts it writes — a sheet's own name —, whose faces it links (#62) */
  scripts: Script[];
}

/** A tab of the encyclopedia, read in a language. */
export function encyclopediaTab(tab: EncyclopediaTab, lang: Lang): EncyclopediaTabData {
  const data = encyclopediaIndexData(tab, lang);
  return {
    data,
    jsonLd: encyclopediaIndexStructuredData(data, addresses()),
    scripts: scriptsOf(data),
  };
}

/** A sheet of the encyclopedia, as its loader hands it: the sheet, its slice, its structured data. */
export interface SheetPageData {
  tab: EncyclopediaTab;
  id: string;
  /** What the page shows, in its language — « Dans le carnet » the published recipes alone */
  data: SheetData;
  /** Its trail's `BreadcrumbList`, and the `ItemList` of « Dans le carnet » */
  jsonLd: JsonLd[];
  /** The other scripts it writes — its own name, a recipe's —, whose faces it links (#62) */
  scripts: Script[];
  /**
   * The outlines its geography draws: the countries its map's frame shows, not the world's — none
   * for a map framed on the world, which draws the shared outlines once hydrated (ADR 0017, #126)
   */
  outlines?: Record<string, WorldCountry>;
  /**
   * Where « Voir les N recettes » leads: the search for the sheet's name (`?q=`), which lists the N
   * recipes the slice counts (`mentionCount`)
   */
  seeAll: string;
}

/** The sheet of a tab at a slug in a language — none for a slug the site doesn't serve. */
export function sheetPage(
  tab: EncyclopediaTab,
  lang: Lang,
  slug: string | undefined,
): SheetPageData | undefined {
  const id = publishedSlugs()[tab]?.find((s) => s.slugs[lang] === slug)?.id;
  const data = id ? sheetData(tab, id, lang, { published: isPublished }) : undefined;
  if (!id || !data) return undefined;
  // As the sheet frames its geography: a gesture has none, and a map framed on the world draws the
  // outlines every page shares, fetched once hydrated, rather than carry the world's (#126).
  const outlines =
    data.tab === "gestures"
      ? {}
      : data.sheet.frame === "world"
        ? undefined
        : rangeMapOutlines(data.sheet);
  return {
    tab,
    id,
    data,
    jsonLd: sheetStructuredData(data, addresses()),
    scripts: scriptsOf(data),
    outlines,
    seeAll: hrefOf({ screen: "search" }, lang) + searchQuery({ q: data.seeAll }),
  };
}

/** The search page, as its loader hands it: its slice and the scripts it writes. */
export interface SearchPageData {
  /**
   * What the search reads, in its language: the published recipes, the sheets of the three tabs
   * citing them alone, the « Pays et région » tree, the facets' words
   */
  data: SearchData;
  /** The other scripts it writes — a card's native name —, whose faces it links (#62) */
  scripts: Script[];
}

/** The search in a language, over the published recipes. Its page is the unfiltered search. */
export function searchPage(lang: Lang): SearchPageData {
  const data = searchData(lang, { published: isPublished });
  return { data, scripts: data.scripts };
}

/** The shopping page, as its loader hands it — what the header's drawer reads too. */
export interface ShoppingPageData {
  /** The words a basket is dressed with, in its language, and the stores */
  data: ShoppingData;
  /** The other scripts it writes, whose faces it links (#62) */
  scripts: Script[];
}

/** The shopping page in a language: the criteria and previews kept to the published recipes. */
export function shoppingPage(lang: Lang): ShoppingPageData {
  const data = shoppingData(lang, { published: isPublished });
  return { data, scripts: data.scripts };
}

/** The map's page, as its loader hands it: the published recipes' places. */
export interface MapPageData {
  /** What the page shows, in its language: every published recipe's pin and row */
  data: MapData;
  /** The other scripts it writes — a dish's own name —, whose faces it links (#62) */
  scripts: Script[];
}

/** The conversions page in a language: the foodstuffs the converter weighs, the memo's tables. */
export function conversionsPage(lang: Lang): { data: ConversionsData } {
  return { data: conversionsData(lang) };
}

/**
 * The map's page in a language: the published recipes' places. Its outlines aren't carried — the
 * map draws the world's from the file every page shares, once hydrated (ADR 0017).
 */
export function mapPage(lang: Lang): MapPageData {
  const data = mapData(lang, { published: isPublished });
  return { data, scripts: data.scripts };
}

/** The explore page, as its loader hands it: the passport and the detailed countries. */
export interface ExplorePageData {
  /** What the page shows: one badge per country holding a published recipe, its places' links */
  data: ExploreData;
  /** The other scripts its stamps write, whose faces it links (#62) */
  scripts: Script[];
}

/** The explore page in a language: the passport of the published recipes, newest first. */
export function explorePage(lang: Lang): ExplorePageData {
  const data = exploreData(lang, { published: isPublished, newest: PUBLISHED });
  return { data, scripts: data.scripts };
}

/** A place's page, as its loader hands it: the place, its slice, its structured data. */
export interface PlacePageData {
  /** Its ISO code: « FR », « FR-HDF », « FR-59 » */
  id: string;
  /** What the page shows, in its language — its rungs below and its recipes the published alone */
  data: PlaceData;
  /** Its trail's `BreadcrumbList`, and the `ItemList` of its recipes */
  jsonLd: JsonLd[];
  /** The other scripts it writes, whose faces it links (#62) */
  scripts: Script[];
}

/**
 * The place at an address under the explore page, in its language — none for a place the site
 * doesn't serve (one holding no published recipe, or no place at all).
 */
export function placePage(pathname: string): PlacePageData | undefined {
  const found = routeOf(pathname.replace(/\.data$/, ""), publishedSlugs());
  if (found?.route.screen !== "place") return undefined;
  const { lang } = found;
  const { id } = found.route;
  const data = placeData(id, lang, { published: isPublished });
  if (!data || data.recipes.length === 0) return undefined;
  return { id, data, jsonLd: placeStructuredData(data, addresses()), scripts: data.scripts };
}

/**
 * The labels every page needs once hydrated — the header's dot for a label not seen yet, the toast
 * for one earned during the visit: each label's words and cut in the page's language, and what
 * their rules read of the published recipes. The root's loader hands them every page.
 */
export interface JournalLabels {
  labels: LabelEntry[];
  facts: LabelFacts;
}

export function journalLabels(lang: Lang): JournalLabels {
  return { labels: labelEntries(lang), facts: labelFacts(isPublished) };
}

/** « Ton carnet » and « Tes étiquettes », as their loaders hand them: their slice and its scripts. */
export interface JournalPagePayload {
  data: JournalPageData;
  /** The other scripts the published recipes' names write — a stamp's, a card's (#62) */
  scripts: Script[];
  /** The stores a label may be earned in */
  stores: StoreName[];
}

/**
 * The journal's pages in a language — prerendered as shells, filled once hydrated from the
 * device: the published recipes a stamp or a favorite may name, the labels and their facts.
 */
export function journalPage(lang: Lang): JournalPagePayload {
  const data = journalPageData(lang, { published: isPublished });
  return { data, scripts: scriptsOf(data), stores: storesOf(lang) };
}

/** A store as the journal's pages name it: « Tes courses »' choices, a label earned there. */
export interface StoreName {
  id: string;
  name: string;
  note: string;
}

/** The stores, in a language — their names and notes, without their layouts. */
export function storesOf(lang: Lang): StoreName[] {
  return shoppingData(lang).stores.map(({ layout, note }) => ({
    id: layout.id,
    name: layout.name,
    note,
  }));
}

/** A label's public page, as its loader hands it. */
export interface LabelPagePayload {
  id: string;
  data: LabelPageData;
  scripts: Script[];
}

/** The label at this slug, in a language — the same page for every reader. */
export function labelPage(lang: Lang, slug: string | undefined): LabelPagePayload | undefined {
  const found = labelStructures.find((l) => l.slugs[lang] === slug);
  if (!found) return undefined;
  const data = labelData(found.id, lang, { published: isPublished });
  return { id: found.id, data, scripts: scriptsOf(data) };
}
