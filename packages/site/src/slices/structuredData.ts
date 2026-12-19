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
import { adaptRecipe } from "../content/adapt";
import { plain, stepLines } from "../content/marks";
import type { Route } from "../paths";
import type { HomeData } from "./home";
import type { RecipeData } from "./recipe";
import { recipeTrail, type TrailStep } from "./trail";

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
