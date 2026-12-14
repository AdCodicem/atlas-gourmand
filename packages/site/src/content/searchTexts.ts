import {
  langOf,
  WORLD_ZONES,
  zoneLabel,
  type Locale,
  type Pantry,
  type WorldZone,
} from "@atlas-gourmand/ui";
// The world's zones are named in the design system's words (`zoneLabel`), in every locale: the
// content reads them all — at build time on the site, bundled whole in the mockup.
import "@atlas-gourmand/ui/catalogs";
import type { DemoRecipe, Protein, RecipeFacets, Season } from "./data";
import type { PanelId, SearchStructures, SortId } from "./searchModel";

/*
 * The faceted search's words in one language. What a facet is — its id, its values' keys and their
 * order, the panels' order, how a recipe matches — is structure (`searchStructures`, in
 * `searchModel.ts`); a language only names it. Templates write whole sentences, their blanks as
 * `{{name}}` (`interpolate`): a language puts the blank where its word order wants it.
 */

/** A facet whose values are a fixed list (`searchStructures.values`). */
export type ValueFacet = keyof SearchStructures["values"];
/** The keys of such a facet's values. */
export type ValueKey<F extends ValueFacet> = SearchStructures["values"][F][number];

/** Each fixed facet's values as `[key, label]`, in the structure's order — what a panel lists. */
export type FacetValues = {
  readonly [F in ValueFacet]: ReadonlyArray<readonly [ValueKey<F>, string]>;
};

/** How a language writes a time (« 45 min », « 2 h 30 », « 3 jours »). */
export interface TimeWords {
  /** Under an hour — `{{m}}` the minutes: « 45 min » */
  minutes: string;
  /** Whole hours — `{{h}}`: « 2 h » */
  hours: string;
  /**
   * Hours and minutes — `{{h}}`, and the minutes either as they are (`{{m}}`, "2 hr 5 min") or on
   * two digits (`{{mm}}`, « 2 h 05 »): which one is the language's typography
   */
  hoursMinutes: string;
  /** A day or more — `{{count}}`, by the language's plural form */
  days: { one: string; other: string };
  /** A ceiling's pill — `{{time}}`: « < 45 min » */
  under: string;
}

/** A ticked value's tag, when it doesn't read as the value's own label. */
export interface TagWords {
  /** `{{time}}`: « < 45 min au total » */
  total: string;
  /** `{{time}}`: « < 45 min aux fourneaux » */
  active: string;
  /** `{{ingredient}}`, the pantry's name: « avec citronnelle » */
  with: string;
  /** `{{ingredient}}`: « sans arachide » */
  without: string;
  /** The heat's ceiling, by value: « Pas piquant », « Au plus doux » */
  spice: Record<ValueKey<"spice">, string>;
  /** `{{season}}`, a name of `seasons`: « De saison (été) » */
  seasonNow: string;
}

/** The « Pays et région » tree's own words. */
export interface PlaceWords {
  /** The box for a country's recipes that name no region */
  noRegion: string;
  /** That box as a tag, out of the tree — `{{country}}`: « Corée du Sud, sans région précise » */
  countryNoRegion: string;
}

/** The search's words in one language, as its text module writes them (`content/<lang>/search.ts`). */
export interface SearchTexts {
  /** Each fixed facet's values' labels, by key — the time pills are written from `time.under` */
  values: { [F in Exclude<ValueFacet, "time">]: Record<ValueKey<F>, string> };
  /** Each panel's title */
  panels: Record<PanelId, string>;
  /**
   * The titles of the lists inside a panel (« Temps » holds two, « Régime et allergies » two…), and
   * the heat's ceiling (« Au plus »)
   */
  groups: {
    total: string;
    active: string;
    diet: string;
    allergy: string;
    seasons: string;
    spice: string;
  };
  /** The season's « now » box: alone, and with the season it is (`{{season}}`) */
  now: { label: string; withSeason: string };
  /** A season named inside a sentence — lowercase where the language writes it so (« été ») */
  seasons: Record<Season, string>;
  /** What a card's meta line writes: the ease, the cost, the heat (no word for « not spicy ») */
  meta: {
    ease: Record<RecipeFacets["ease"], string>;
    cost: Record<RecipeFacets["cost"], string>;
    spice: Record<Exclude<RecipeFacets["spice"], 0>, string>;
  };
  /** Each sort's name, in the sort menu */
  sorts: Record<SortId, string>;
  /**
   * The words that call up a protein from the search field (« poulet » → Volaille), separated by
   * commas — a language has as many as it needs
   */
  proteinWords: Record<Protein, string>;
  time: TimeWords;
  tags: TagWords;
  places: PlaceWords;
}

/** The search's words in one language, dressed onto the structure — what the screens read. */
export interface SearchWords {
  /** The locale they are written in: its plural forms and its collation */
  locale: Locale;
  values: FacetValues;
  /** The panels, in the column's order, with their titles */
  panels: ReadonlyArray<readonly [PanelId, string]>;
  groups: SearchTexts["groups"];
  now: SearchTexts["now"];
  seasons: Record<Season, string>;
  meta: SearchTexts["meta"];
  /** The sorts, in the menu's order, with their names */
  sorts: ReadonlyArray<readonly [SortId, string]>;
  /** Each protein's keywords, one word or phrase each */
  proteinWords: Record<Protein, string[]>;
  /** Each culinary zone's name — the aisles' zones, which the tree's first level is */
  zones: Record<WorldZone, string>;
  time: TimeWords;
  tags: TagWords;
  places: PlaceWords;
}

/**
 * What the search writes its words from, in one language: its own words, the recipe cards (the
 * countries' and regions' names) and the pantry (the ingredients' names). `SiteContent` is one.
 */
export interface SearchContent {
  search: SearchWords;
  recipes: DemoRecipe[];
  pantry: Pantry;
}

/** A template's blanks filled: `{{name}}` takes `vars.name`; a blank with no value stays as it is. */
export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (blank, name: string) =>
    name in vars ? String(vars[name]) : blank,
  );
}

const pluralRules = new Map<string, Intl.PluralRules>();

/** Which of the two forms a count takes in a locale — « many » reads as `other`, as in the catalogs. */
function pluralForm(locale: Locale, count: number): "one" | "other" {
  const lang = langOf(locale);
  let rules = pluralRules.get(lang);
  if (!rules) pluralRules.set(lang, (rules = new Intl.PluralRules(lang)));
  return rules.select(count) === "one" ? "one" : "other";
}

/** A time in minutes, as a language writes it: « 45 min », « 2 h 30 », « 3 jours ». */
export function writeMinutes(m: number, time: TimeWords, locale: Locale): string {
  if (m >= 1440) {
    const count = Math.round(m / 1440);
    return interpolate(time.days[pluralForm(locale, count)], { count });
  }
  if (m < 60) return interpolate(time.minutes, { m });
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return rest
    ? interpolate(time.hoursMinutes, { h, m: rest, mm: String(rest).padStart(2, "0") })
    : interpolate(time.hours, { h });
}

/** `[key, words[key]]` for every key, in the keys' order — a key with no words is an error. */
function pairs<K extends string>(
  keys: readonly K[],
  words: Record<K, string>,
  what: string,
): ReadonlyArray<readonly [K, string]> {
  return keys.map((k) => {
    const w = words[k];
    if (typeof w !== "string") throw new Error(`No words for ${what} "${k}"`);
    return [k, w] as const;
  });
}

/** A culinary zone's name — the aisles' own, from the design system's catalog. */
const zoneName = (zone: WorldZone, locale: Locale) => zoneLabel(zone, locale);

/**
 * The search in a language: the structure dressed in its words. `locale` is the one the words are
 * written in (the pseudo-locale for French mirrored): it chooses the plural forms and the zones'
 * names.
 */
export function dressSearch(
  structures: SearchStructures,
  texts: SearchTexts,
  locale: Locale = "fr",
): SearchWords {
  const { values, panels, sorts } = structures;
  const time = (key: string) =>
    interpolate(texts.time.under, { time: writeMinutes(Number(key), texts.time, locale) });
  const dressed = Object.fromEntries(
    (Object.keys(values) as ValueFacet[]).map((facet) => [
      facet,
      facet === "time"
        ? values.time.map((k) => [k, time(k)] as const)
        : pairs<string>(
            values[facet],
            (texts.values as Record<string, Record<string, string>>)[facet] ?? {},
            `the value ${facet}:`,
          ),
    ]),
  ) as unknown as FacetValues;
  return {
    locale,
    values: dressed,
    panels: pairs(panels, texts.panels, "the panel"),
    groups: texts.groups,
    now: texts.now,
    seasons: texts.seasons,
    meta: texts.meta,
    sorts: pairs(sorts, texts.sorts, "the sort"),
    proteinWords: Object.fromEntries(
      Object.entries(texts.proteinWords).map(([protein, words]) => [
        protein,
        words
          .split(",")
          .map((w) => w.trim())
          .filter(Boolean),
      ]),
    ) as Record<Protein, string[]>,
    zones: Object.fromEntries(WORLD_ZONES.map((z) => [z, zoneName(z, locale)])) as Record<
      WorldZone,
      string
    >,
    time: texts.time,
    tags: texts.tags,
    places: texts.places,
  };
}
