import { countryLabel, type Lang, type Locale, type StampPrint } from "@atlas-gourmand/ui";
import { siteCatalogs } from "../catalogs";
import { contentOf } from "../content/contentOf";
import { sketchProps, type DishSketch } from "../content/dishSketches";
import { stampPrint } from "../content/origins";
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

/** What the home page reads. */
export interface HomeData {
  locale: Locale;
  lang: Lang;
  /** The two places stamped across the hero's sketch: Hanoi, then Mérida */
  stamps: [HomeStamp, HomeStamp];
  /** « Dernières escales »: the latest recipes, never a declination — its mother stands for it */
  latest: HomeCard[];
  /** What the site is, in the page's language — its structured data's description */
  description: string;
}

/** The places the hero's stamps print. */
const HERO_STAMPS = ["VN", "MX"] as const;

export interface HomeOptions extends SliceOptions {
  /** How many recipes « Dernières escales » shows — three by default */
  latest?: number;
}

/** What the home page reads, in a locale. `published` keeps its list to the recipes that have a page. */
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
  return {
    locale: content.locale,
    lang: content.lang,
    stamps: [passport(HERO_STAMPS[0]), passport(HERO_STAMPS[1])],
    latest: content.recipes
      .filter((r) => !r.mother && published(r.id))
      .slice(0, options.latest ?? 3)
      .map((r) => ({ ...sliceCard(r), ...sketchProps(r.id, content.locale) })),
    description: catalogIn(siteCatalogs, content.locale).titles.home,
  };
}
