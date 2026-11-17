import {
  breadcrumbJsonLd,
  defaultChoice,
  ingredientLines,
  itemListJsonLd,
  recipeJsonLd,
  serializeJsonLd,
  websiteJsonLd,
  type Crumb,
  type JsonLd,
  type SchemaDiet,
} from "@atlas-gourmand/ui";
import phoBo from "../assets/photos/pho-bo.jpg";
import { pantry, recipes } from "./data";
import { plain } from "./peeks";
import { adaptRecipe, recipePage } from "./recipePages";
import { absolute, hrefOf } from "./routes";

// TODO(i18n): every function here takes the reader's language.
const LANG = "fr";
import { VALUES } from "./searchModel";

/*
 * What the mockup's pages tell a search engine — the app will write the same into each page it
 * builds. The data is the site's; the shapes are `@atlas-gourmand/ui`'s (`recipeJsonLd`…).
 */

/**
 * The dish photos the demo has, with their size and what they show: a recipe without one goes
 * without `image` (and without a rich result), its thumbnails on the sketch placeholder.
 */
export const RECIPE_PHOTOS: Record<
  string,
  { src: string; width: number; height: number; alt: string }
> = {
  "pho-bo": {
    src: phoBo,
    width: 1280,
    height: 885,
    alt: "Deux bols de phở bò fumants sur une table en inox, citrons verts, piments et herbes à part",
  },
};

/** The site's own diets that schema.org names — the others it has no word for. */
const SCHEMA_DIETS: Partial<Record<string, SchemaDiet>> = {
  vegetarian: "VegetarianDiet",
  vegan: "VeganDiet",
};

const label = (list: ReadonlyArray<readonly [string, string]>, key: string) =>
  list.find(([k]) => k === key)?.[1];

/** A recipe page's trail: home, the country (the explorer, until a country has its page), the dish. */
export function recipeTrail(id: string): Crumb[] {
  const card = recipes.find((r) => r.id === id)!;
  return [
    { label: "Accueil", href: hrefOf({ screen: "home" }) },
    { label: card.country, href: hrefOf({ screen: "explore" }) },
    { label: card.title, lang: card.lang },
  ];
}

/** The trail as structured data: the same steps, the last one at the page's own URL. */
function trailJsonLd(trail: Crumb[], url: string): JsonLd {
  return breadcrumbJsonLd(
    trail.map((step) => ({
      name: String(step.label),
      url: step.href ? absolute(step.href) : url,
    })),
  );
}

/**
 * A recipe page's structured data: its `Recipe` — the journal's recipe as written, never the
 * reader's adaptation (a crawler has no profile) — and its trail.
 */
export function recipeStructuredData(id: string): JsonLd[] {
  const card = recipes.find((r) => r.id === id)!;
  const page = recipePage(id);
  const url = absolute(hrefOf({ screen: "recipe", id }));
  const written = adaptRecipe(page, defaultChoice(page.ingredients));
  const { minutes, courses, diet } = card.facets;
  const photo = RECIPE_PHOTOS[id];
  return [
    recipeJsonLd({
      url,
      name: card.title,
      inLanguage: LANG,
      description: card.subtitle,
      images: photo ? [absolute(photo.src)] : undefined,
      prepMinutes: minutes.active,
      totalMinutes: minutes.total,
      servings: page.baseServings,
      ingredients: ingredientLines(page.ingredients, { pantry, servings: page.baseServings }),
      steps: written.steps.map((step) => ({ name: step.title, text: plain(step.body) })),
      cuisine: card.country,
      category: courses.map((c) => label(VALUES.course, c)).find(Boolean),
      keywords: card.tags.map((t) => t.label),
      diets: diet && SCHEMA_DIETS[diet] ? [SCHEMA_DIETS[diet]!] : undefined,
    }),
    trailJsonLd(recipeTrail(id), url),
  ];
}

/**
 * Writes structured data into the page, where a crawler reads it: one script, its JSON escaped
 * so no string in it can close the script.
 */
export function StructuredData({ data }: { data: JsonLd[] }) {
  return (
    <script
      type="application/ld+json"
      // JSON escaped by serializeJsonLd: nothing in the data can close the script.
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}

/** Any page's trail, as structured data — `path` is the page's own. */
export function trailStructuredData(trail: Crumb[], path: string): JsonLd[] {
  return [trailJsonLd(trail, absolute(path))];
}

/** The recipes a page lists, each with its own page — « Dans le carnet » on a sheet. */
export function recipeListStructuredData(ids: string[], name: string): JsonLd[] {
  return [
    itemListJsonLd(
      ids.map((id) => ({ url: absolute(hrefOf({ screen: "recipe", id })) })),
      name,
    ),
  ];
}

/** The home page's: the site itself. */
export function homeStructuredData(): JsonLd[] {
  return [
    websiteJsonLd({
      name: "Atlas Gourmand",
      url: absolute(hrefOf({ screen: "home" })),
      inLanguage: LANG,
      description: "Carnet de recettes du monde",
    }),
  ];
}
