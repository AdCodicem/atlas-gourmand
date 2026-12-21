import {
  breadcrumbJsonLd,
  defaultChoice,
  grammarOf,
  ingredientLines,
  itemListJsonLd,
  recipeJsonLd,
  shownNativeName,
  websiteJsonLd,
  type JsonLd,
  type Lang,
  type SchemaDiet,
} from "@atlas-gourmand/ui";
import { encyclopediaCatalogs } from "../catalogs";
import { adaptRecipe } from "../content/adapt";
import { plain, stepLines } from "../content/marks";
import { interpolate } from "../content/searchTexts";
import type { Route } from "../paths";
import type { EncyclopediaIndexData, SheetData } from "./encyclopedia";
import type { HomeData } from "./home";
import type { PlaceData } from "./places";
import type { RecipeData } from "./recipe";
import { indexTrail, placeTrail, recipeTrail, sheetTrail, type TrailStep } from "./trail";
import { catalogIn } from "./words";

/*
 * What a page tells a search engine, written from its slice — the app writes it into the page
 * (`serializeJsonLd`): the real site in its `<head>`, the mockup in its body. The data is the
 * site's; the shapes are `@atlas-gourmand/ui`'s (`recipeJsonLd`…). Everything is written in the
 * page's language: the names and the steps from the slice, the quantities by that language's
 * grammar, the URLs in that language.
 */

/** Where the pages are: what an absolute URL is made from. */
export interface SiteAddresses {
  /** A path of the site (« /fr/recettes/pho-bo », a picture's file) as an absolute URL */
  absolute: (path: string) => string;
  /** A route's address in a language, from the site's root */
  hrefOf: (route: Route, lang: Lang) => string;
}

/** The site's own diets that schema.org names — the others it has no word for. */
const SCHEMA_DIETS: Partial<Record<string, SchemaDiet>> = {
  vegetarian: "VegetarianDiet",
  vegan: "VeganDiet",
};

/** A trail as structured data: the same steps, the last one at the page's own URL. */
function trailJsonLd(trail: TrailStep[], url: string, at: SiteAddresses, lang: Lang): JsonLd {
  return breadcrumbJsonLd(
    trail.map((step) => ({
      name: step.label,
      url: step.route ? at.absolute(at.hrefOf(step.route, lang)) : url,
    })),
  );
}

/**
 * A recipe page's structured data, in the page's language: its `Recipe` — the journal's recipe as
 * written, never the reader's adaptation (a crawler has no profile) — and its trail, `between`
 * the steps the page's breadcrumb puts between home and the dish.
 */
export function recipeStructuredData(
  data: RecipeData,
  at: SiteAddresses,
  between: readonly TrailStep[] = [],
): JsonLd[] {
  const { card, page, pantry, lang, sketch } = data;
  const grammar = grammarOf(data.locale);
  const url = at.absolute(at.hrefOf({ screen: "recipe", id: card.id }, lang));
  const written = adaptRecipe(page, defaultChoice(page.ingredients), pantry);
  return [
    recipeJsonLd(
      {
        url,
        name: card.title,
        alternateNames: shownNativeName(card.title, card.native)
          ? [card.native!.name, card.native!.romanized].filter((n): n is string => !!n)
          : undefined,
        inLanguage: lang,
        description: card.subtitle,
        images: sketch ? [at.absolute(sketch.src)] : undefined,
        prepMinutes: data.minutes.active,
        totalMinutes: data.minutes.total,
        servings: page.baseServings,
        ingredients: ingredientLines(
          page.ingredients,
          { pantry, servings: page.baseServings },
          grammar,
        ),
        steps: written.steps.map((step) => ({
          name: step.title,
          text: stepLines(plain(step.body)).join(" "),
        })),
        cuisine: card.country,
        category: data.category,
        keywords: card.tags.map((t) => t.label),
        diets: data.diet && SCHEMA_DIETS[data.diet] ? [SCHEMA_DIETS[data.diet]!] : undefined,
      },
      grammar,
    ),
    trailJsonLd(recipeTrail(data, between), url, at, lang),
  ];
}

/**
 * The home page's: the site itself, described in the page's language, and the recipes it lists
 * (« Dernières escales »), each at its own page.
 */
export function homeStructuredData(data: HomeData, at: SiteAddresses): JsonLd[] {
  const site = websiteJsonLd({
    name: "Atlas Gourmand",
    url: at.absolute(at.hrefOf({ screen: "home" }, data.lang)),
    inLanguage: data.lang,
    description: data.description,
  });
  if (data.latest.length === 0) return [site];
  return [
    site,
    itemListJsonLd(
      data.latest.map((r) => ({
        url: at.absolute(at.hrefOf({ screen: "recipe", id: r.id }, data.lang)),
        name: r.title,
      })),
    ),
  ];
}

/**
 * A sheet's structured data, in the page's language: its trail, and the recipes « Dans le carnet »
 * shows — each at its own page, named as the block names its list.
 */
export function sheetStructuredData(data: SheetData, at: SiteAddresses): JsonLd[] {
  const { lang } = data;
  const view = { tab: data.tab, item: "ref" in data.sheet ? data.sheet.ref : data.sheet.id };
  const url = at.absolute(at.hrefOf({ screen: "encyclopedia", view }, lang));
  const trail = trailJsonLd(sheetTrail(data), url, at, lang);
  if (data.mentions.length === 0) return [trail];
  const w = catalogIn(encyclopediaCatalogs, data.locale).usedIn;
  const name =
    "of" in data.sheet
      ? interpolate(w.listWith, { of: data.sheet.of })
      : interpolate(w.list, { which: data.sheet.which });
  return [
    trail,
    itemListJsonLd(
      data.mentions.map((m) => ({
        url: at.absolute(at.hrefOf({ screen: "recipe", id: m.id }, lang)),
      })),
      name,
    ),
  ];
}

/** A tab's structured data: its trail. */
export function encyclopediaIndexStructuredData(
  data: EncyclopediaIndexData,
  at: SiteAddresses,
): JsonLd[] {
  const url = at.absolute(
    at.hrefOf({ screen: "encyclopedia", view: { tab: data.tab } }, data.lang),
  );
  return [trailJsonLd(indexTrail(data), url, at, data.lang)];
}

/**
 * A place's structured data, in the page's language: the trail it shows — home, the explore page,
 * its country, its region, itself — and its recipes, each at its own page, named after the place.
 */
export function placeStructuredData(data: PlaceData, at: SiteAddresses): JsonLd[] {
  const url = at.absolute(at.hrefOf({ screen: "place", id: data.id }, data.lang));
  const trail = trailJsonLd(placeTrail(data), url, at, data.lang);
  if (data.recipes.length === 0) return [trail];
  return [
    trail,
    itemListJsonLd(
      data.recipes.map((r) => ({
        url: at.absolute(at.hrefOf({ screen: "recipe", id: r.id }, data.lang)),
        name: r.title,
      })),
      data.name,
    ),
  ];
}
