import {
  countryLabel,
  type Lang,
  type Locale,
  type MapPlace,
  type StampPrint,
} from "@atlas-gourmand/ui";
import { siteCatalogs } from "../catalogs";
import { contentOf } from "../content/contentOf";
import { sketchProps, type DishSketch } from "../content/dishSketches";
import { countryZone, ZONE_CONTINENT } from "../content/data";
import { stampPrint } from "../content/origins";
import { mapPlaces } from "./places";
import { sliceCard, type SliceCard, type SliceOptions } from "./recipe";
import { catalogIn } from "./words";

/** A place of the passport, as the home page's stamps print it. */
export interface HomeStamp {
  countryCode: string;
  /** The reader's names for the country and the region — what the stamp is read as */
  country: string;
  region?: string;
  /** The region's id, what the stamp's wear grows from */
  regionId?: string;
  /** What the stamp prints: the country and the region in their own language and script */
  print?: StampPrint;
}

/** A recipe card of the home page, its sketch on its thumbnail. */
export interface HomeCard extends SliceCard {
  image?: DishSketch;
  imageAlt?: string;
}

/** The hero's figures: what the journal holds, counted from the recipes it shows. */
export interface HomeFigures {
  recipes: number;
  countries: number;
  /** The inhabited continents its countries stand on — the Americas count as one */
  continents: number;
}

/** What the home page reads. */
export interface HomeData {
  locale: Locale;
  lang: Lang;
  /** The two places stamped across the hero's sketch: Hanoi, then Mérida */
  stamps: [HomeStamp, HomeStamp];
  /** Under the hero's lead: the recipes, their countries and their continents */
  figures: HomeFigures;
  /** « Dernières escales »: the latest recipes, never a declination — its mother stands for it */
  latest: HomeCard[];
  /** What the site is, in the page's language — its structured data's description */
  description: string;
  /** The published recipes' places, which the home's map pins on the world */
  places: MapPlace[];
}

/** The places the hero's stamps print. */
const HERO_STAMPS = ["VN", "MX"] as const;

export interface HomeOptions extends SliceOptions {
  /** How many recipes « Dernières escales » shows — three by default */
  latest?: number;
  /** The recipes, newest first (the site's published list): « Dernières escales » follows it, the content's own order otherwise */
  newest?: readonly string[];
}

/**
 * What the home page reads, in a locale. `published` keeps its figures and its list to the recipes
 * the site serves, and `newest` orders the list.
 */
export function homeData(locale: Locale, options: HomeOptions = {}): HomeData {
  const content = contentOf(locale);
  const published = options.published ?? (() => true);
  /** A country of the passport, by its code — its name and its region in the reader's words. */
  const passport = (cc: string): HomeStamp => {
    const c = content.countries.find((x) => x.countryCode === cc);
    const country = c?.country ?? countryLabel(cc, content.locale);
    return {
      countryCode: cc,
      country,
      region: c?.region,
      regionId: c?.regionId,
      print: stampPrint(cc, c?.regionId),
    };
  };
  const shown = content.recipes.filter((r) => published(r.id));
  const countries = new Set(shown.map((r) => r.countryCode.toUpperCase()));
  const continents = new Set(
    [...countries].flatMap((cc) => (countryZone[cc] ? [ZONE_CONTINENT[countryZone[cc]]] : [])),
  );
  const rank = (id: string) => {
    const i = options.newest?.indexOf(id) ?? -1;
    return i < 0 ? Infinity : i;
  };
  return {
    locale: content.locale,
    lang: content.lang,
    stamps: [passport(HERO_STAMPS[0]), passport(HERO_STAMPS[1])],
    figures: { recipes: shown.length, countries: countries.size, continents: continents.size },
    latest: shown
      .filter((r) => !r.mother)
      .map((r, i) => ({ r, i }))
      .sort((a, b) => rank(a.r.id) - rank(b.r.id) || a.i - b.i)
      .map(({ r }) => r)
      .slice(0, options.latest ?? 3)
      .map((r) => ({ ...sliceCard(r), ...sketchProps(r.id, content.locale) })),
    description: catalogIn(siteCatalogs, content.locale).titles.home,
    places: mapPlaces(locale, options),
  };
}
