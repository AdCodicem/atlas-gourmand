import {
  grammarOf,
  WORLD_ZONES,
  type Lang,
  type Locale,
  type MapPlace,
  type StampInk,
  type StampPrint,
  type StampShape,
  type WorldZone,
} from "@atlas-gourmand/ui";
import { exploreCatalogs, recipeCatalogs } from "../catalogs";
import { contentOf } from "../content/contentOf";
import { countryZone, type DemoRecipe } from "../content/data";
import { sketchProps } from "../content/dishSketches";
import { stampPrint } from "../content/origins";
import { interpolate } from "../content/searchTexts";
import { DETAILED_COUNTRIES } from "../content/subdivisions";
import { sliceCard, type SliceCard, type SliceOptions } from "./recipe";
import { scriptsOf, type Script } from "./scripts";
import { catalogIn } from "./words";

/*
 * The map's, the explore page's and a place's slices (ADR 0013): the published recipes' places, the
 * passport, a place's rungs and recipes — plain data, in one language, kept by `published` to what
 * the site serves.
 */

const ALL = () => true;

/** Where the options rank a recipe: first in `newest` when given, the content's order otherwise. */
export interface PlaceOptions extends SliceOptions {
  /** The recipes, newest first (the site's published list) */
  newest?: readonly string[];
}

/** The map's places of the published recipes, each with its row's words. */
export function mapPlaces(locale: Locale, options: SliceOptions = {}): MapPlace[] {
  const published = options.published ?? ALL;
  const content = contentOf(locale);
  // The label's language where it isn't the reader's (« Laab ngua », lo-Latn), as its card says.
  const langOf = new Map(content.recipes.map((r) => [r.id, r.lang]));
  return content.places
    .filter((p) => published(p.id))
    .map((p) => {
      const lang = langOf.get(p.id);
      return { ...p, ...(lang && { lang }) };
    });
}

/* ===== The map ===== */

/** What the map page reads. */
export interface MapData {
  locale: Locale;
  lang: Lang;
  /**
   * The published recipes' places: the pin's coordinates, its ink, its subdivisions and terroir —
   * and its row's words: the dish's name, its own name, its region, its country
   */
  places: MapPlace[];
  /** The scripts its words write beyond the journal's faces (#62) */
  scripts: Script[];
}

/** What the map page reads, in a locale. */
export function mapData(locale: Locale, options: SliceOptions = {}): MapData {
  const content = contentOf(locale);
  const data = { locale: content.locale, lang: content.lang, places: mapPlaces(locale, options) };
  return { ...data, scripts: scriptsOf(data) };
}

/* ===== Explore ===== */

/** A country's badge in the passport. */
export interface PassportBadge {
  countryCode: string;
  /** The reader's name for it — what the badge is read as */
  country: string;
  /** What its stamp prints: the country in its own language and script */
  stamp?: StampPrint;
  /** The ink and the shape of its newest published recipe that isn't a declination */
  ink: StampInk;
  shape: StampShape;
  zone?: WorldZone;
  /** Its published recipes: the badge is explored once the reader stamped one, and counts them */
  recipes: string[];
}

/** What the explore page reads. */
export interface ExploreData {
  locale: Locale;
  lang: Lang;
  /** One badge per country holding a published recipe, zone by zone, alphabetical in each */
  badges: PassportBadge[];
  /** The culinary zones the passport holds, in the aisles' order, named */
  zones: Array<{ id: WorldZone; label: string }>;
  /** The detailed countries that have a place page — one holding a published recipe */
  detailed: Array<{ id: string; name: string }>;
  scripts: Script[];
}

/** The rank of a recipe: its place in `newest`, the content's order after it. */
function ranked(recipes: DemoRecipe[], newest: readonly string[] = []): DemoRecipe[] {
  const rank = (id: string) => {
    const i = newest.indexOf(id);
    return i < 0 ? Infinity : i;
  };
  return recipes
    .map((r, i) => ({ r, i }))
    .sort((a, b) => rank(a.r.id) - rank(b.r.id) || a.i - b.i)
    .map(({ r }) => r);
}

/** What the explore page reads, in a locale. */
export function exploreData(locale: Locale, options: PlaceOptions = {}): ExploreData {
  const content = contentOf(locale);
  const published = options.published ?? ALL;
  const shown = ranked(
    content.recipes.filter((r) => published(r.id)),
    options.newest,
  );
  const codes = [...new Set(shown.map((r) => r.countryCode))];
  const zoneRank = (cc: string) => {
    const z = countryZone[cc];
    return z ? WORLD_ZONES.indexOf(z) : WORLD_ZONES.length;
  };
  const badges = codes
    .map((cc): PassportBadge => {
      const mine = shown.filter((r) => r.countryCode === cc);
      const face = mine.find((r) => !r.mother) ?? mine[0];
      const stamp = stampPrint(cc);
      return {
        countryCode: cc,
        country: face.country,
        ...(stamp && { stamp }),
        ink: face.ink,
        shape: face.stampShape,
        ...(countryZone[cc] && { zone: countryZone[cc] }),
        recipes: mine.map((r) => r.id),
      };
    })
    .sort(
      (a, b) =>
        zoneRank(a.countryCode) - zoneRank(b.countryCode) ||
        a.country.localeCompare(b.country, content.lang),
    );
  const data = {
    locale: content.locale,
    lang: content.lang,
    badges,
    zones: WORLD_ZONES.filter((z) => badges.some((b) => b.zone === z)).map((id) => ({
      id,
      label: content.search.zones[id],
    })),
    detailed: Object.keys(DETAILED_COUNTRIES)
      .filter((cc) => codes.includes(cc))
      .map((cc) => ({ id: cc, name: content.countryNames[cc] ?? cc })),
  };
  return { ...data, scripts: scriptsOf(data) };
}

/* ===== A place ===== */

/** A place's recipe card, its sketch on its thumbnail. */
export interface PlaceCard extends SliceCard {
  image?: ReturnType<typeof sketchProps>["image"];
  imageAlt?: string;
}

/** A place one rung below, and how many published recipes it holds. */
export interface PlaceBelow {
  id: string;
  name: string;
  count: number;
}

/** What a place's page reads: a detailed country, one of its regions or departments. */
export interface PlaceData {
  locale: Locale;
  lang: Lang;
  /** Its ISO code: « FR », « FR-HDF », « FR-59 » */
  id: string;
  name: string;
  /** The places above it and itself, the country first — the trail's last steps */
  path: Array<{ id: string; name: string }>;
  /** The trail's first steps: « Accueil », « Explorer » */
  home: string;
  explore: string;
  /** The places one rung below that hold a published recipe, alphabetical, with their counts */
  below?: { rung: "regions" | "departments"; places: PlaceBelow[] };
  /** Its published recipes */
  recipes: PlaceCard[];
  /**
   * One sentence that counts its recipes and names them — its page's description (« Nord dans le
   * carnet : 1 recette — Flamiche au maroilles. »)
   */
  description: string;
  scripts: Script[];
}

/** Whether a recipe lies in a place — its country, or one of its subdivisions. */
const liesIn = (r: { countryCode: string; subdivisions?: Array<{ id: string }> }, id: string) =>
  id.length === 2 ? r.countryCode === id : (r.subdivisions?.some((s) => s.id === id) ?? false);

/**
 * The places that have a page: the detailed countries, their regions and departments that hold a
 * published recipe — each with its parent, the country first.
 */
export function placeIds(options: SliceOptions = {}): string[] {
  const published = options.published ?? ALL;
  const recipes = contentOf("fr").recipes.filter((r) => published(r.id));
  return Object.entries(DETAILED_COUNTRIES).flatMap(([cc, country]) =>
    [cc, ...country.subdivisions.map((s) => s.id)].filter((id) =>
      recipes.some((r) => liesIn(r, id)),
    ),
  );
}

/**
 * A place's page, in a locale — `undefined` for a place the journal doesn't detail. A place that
 * holds no published recipe still reads (the mockup shows it empty); the site gives it no address.
 */
export function placeData(
  id: string,
  locale: Locale,
  options: SliceOptions = {},
): PlaceData | undefined {
  const content = contentOf(locale);
  const published = options.published ?? ALL;
  const cc = id.slice(0, 2);
  const country = DETAILED_COUNTRIES[cc];
  if (!country || (id !== cc && !country.subdivisions.some((s) => s.id === id))) return undefined;
  const nameOf = (code: string) =>
    code === cc ? (content.countryNames[cc] ?? cc) : (content.subdivisionNames[code] ?? code);
  // The place and those above it, the country first.
  const path: string[] = [];
  for (let code: string | undefined = id; code && code !== cc;) {
    path.unshift(code);
    code = country.subdivisions.find((x) => x.id === code)?.parent;
  }
  path.unshift(cc);
  const inside = content.recipes.filter((r) => published(r.id) && liesIn(r, id));
  const under = country.subdivisions.filter((x) => (id === cc ? !x.parent : x.parent === id));
  const held = under
    .map((x) => ({
      id: x.id,
      name: nameOf(x.id),
      count: inside.filter((r) => liesIn(r, x.id)).length,
    }))
    .filter((x) => x.count > 0)
    .sort((a, b) => a.name.localeCompare(b.name, content.lang));
  const rung: "regions" | "departments" | undefined =
    id === cc ? "regions" : under.length > 0 ? "departments" : undefined;
  const words = catalogIn(exploreCatalogs, content.locale).place;
  const count = inside.length;
  const data = {
    locale: content.locale,
    lang: content.lang,
    id,
    name: nameOf(id),
    path: path.map((code) => ({ id: code, name: nameOf(code) })),
    home: catalogIn(recipeCatalogs, content.locale).trail.home,
    explore: catalogIn(exploreCatalogs, content.locale).place.explore,
    ...(rung && held.length > 0 && { below: { rung, places: held } }),
    recipes: inside.map((r) => ({ ...sliceCard(r), ...sketchProps(r.id, content.locale) })),
    // Whole sentences: the language's own, its count agreed, the dishes listed as it lists them.
    description: interpolate(
      grammarOf(content.locale).isPlural(count) ? words.description_other : words.description_one,
      {
        place: nameOf(id),
        count: String(count),
        dishes: grammarOf(content.locale).list(inside.map((r) => r.title)),
      },
    ),
  };
  return { ...data, scripts: scriptsOf(data) };
}
