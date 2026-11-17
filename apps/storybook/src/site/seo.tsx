import {
  breadcrumbJsonLd,
  defaultChoice,
  grammarOf,
  ingredientLines,
  itemListJsonLd,
  LANGS,
  PSEUDO,
  pseudoDeep,
  recipeJsonLd,
  serializeJsonLd,
  websiteJsonLd,
  type Crumb,
  type JsonLd,
  type Locale,
  type SchemaDiet,
} from "@atlas-gourmand/ui";
import type { TFunction } from "i18next";
import phoBo from "../assets/photos/pho-bo.jpg";
import { createSiteI18n } from "../i18n";
import { contentOf } from "./content";
import { recipePhotos as enPhotos } from "./content/en/recipes";
import { recipePhotos as frPhotos } from "./content/fr/recipes";
import type { RecipePhotoTexts } from "./content/recipeTexts";
import { plain } from "./peeks";
import { adaptRecipe, recipePage } from "./recipePages";
import { absolute, hrefOf, type Route } from "./routes";
import { valueLabel } from "./searchModel";

/*
 * What the mockup's pages tell a search engine — the app will write the same into each page it
 * builds. The data is the site's; the shapes are `@atlas-gourmand/ui`'s (`recipeJsonLd`…).
 *
 * Everything is written in the page's language — its locale, as its address says: the names and
 * the steps from the content, the quantities by that language's grammar, the URLs in that
 * language. Each page also names its versions in the other languages (`alternates`).
 */

/** The site's words in a locale, for what is written outside a React tree — one instance per locale. */
const words = new Map<Locale, { recipe: TFunction<"recipe">; site: TFunction<"site"> }>();
function wordsOf(locale: Locale) {
  let w = words.get(locale);
  if (!w) {
    const i18n = createSiteI18n(locale);
    w = { recipe: i18n.getFixedT(locale, "recipe"), site: i18n.getFixedT(locale, "site") };
    words.set(locale, w);
  }
  return w;
}

/** A dish photo: its file, its size — so the page keeps its room before it arrives — and what it shows. */
export interface RecipePhoto {
  src: string;
  width: number;
  height: number;
  alt: string;
}

/**
 * The dish photos the demo has, by recipe id: the file and its size. What each one shows is
 * content, in each language (`recipePhotos`, `content/<lang>/recipes.ts`). A recipe without one
 * goes without `image` (and without a rich result), its thumbnails on the sketch placeholder.
 */
const PHOTO_FILES: Record<string, Omit<RecipePhoto, "alt">> = {
  "pho-bo": { src: phoBo, width: 1280, height: 885 },
};

const PHOTO_TEXTS: Record<Locale, RecipePhotoTexts> = {
  fr: frPhotos,
  en: enPhotos,
  [PSEUDO]: pseudoDeep(frPhotos),
};

/** A recipe's dish photo, described in the reader's language — `undefined` when the demo has none. */
export function recipePhoto(id: string, locale: Locale = "fr"): RecipePhoto | undefined {
  const file = PHOTO_FILES[id];
  if (!file) return undefined;
  const text = PHOTO_TEXTS[locale][id];
  if (!text) throw new Error(`recipePhoto: no words for the photo of « ${id} » in ${locale}`);
  return { ...file, alt: text.alt };
}

/**
 * The dish photos, described in French.
 * @deprecated TODO(i18n): the French — read `recipePhoto(id, locale)`.
 */
export const RECIPE_PHOTOS: Record<string, RecipePhoto> = Object.fromEntries(
  Object.keys(PHOTO_FILES).map((id) => [id, recipePhoto(id, "fr")!]),
);

/** The site's own diets that schema.org names — the others it has no word for. */
const SCHEMA_DIETS: Partial<Record<string, SchemaDiet>> = {
  vegetarian: "VegetarianDiet",
  vegan: "VeganDiet",
};

/**
 * The page in each language the site speaks, for `<link rel="alternate" hreflang>`: every
 * language's address, absolute, then `x-default` — the French, the journal's own language — for
 * a reader whose language the site doesn't speak.
 */
export function alternates(route: Route): Array<{ hreflang: string; href: string }> {
  return [
    ...LANGS.map((lang) => ({ hreflang: lang, href: absolute(hrefOf(route, lang)) })),
    { hreflang: "x-default", href: absolute(hrefOf(route, "fr")) },
  ];
}

/**
 * A recipe page's trail, in the page's language: home, the country (the explorer, until a
 * country has its page), the dish.
 */
export function recipeTrail(
  id: string,
  // TODO(i18n): French by default until every caller passes its locale.
  locale: Locale = "fr",
): Crumb[] {
  const { lang, recipes } = contentOf(locale);
  const card = recipes.find((r) => r.id === id)!;
  return [
    { label: wordsOf(locale).recipe("trail.home"), href: hrefOf({ screen: "home" }, lang) },
    { label: card.country, href: hrefOf({ screen: "explore" }, lang) },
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
 * A recipe page's structured data, in the page's language: its `Recipe` — the journal's recipe as
 * written, never the reader's adaptation (a crawler has no profile) — and its trail.
 */
export function recipeStructuredData(
  id: string,
  // TODO(i18n): French by default until every caller passes its locale.
  locale: Locale = "fr",
): JsonLd[] {
  const content = contentOf(locale);
  const { lang, pantry } = content;
  const grammar = grammarOf(locale);
  const card = content.recipes.find((r) => r.id === id)!;
  const page = recipePage(id, locale);
  const url = absolute(hrefOf({ screen: "recipe", id }, lang));
  const written = adaptRecipe(page, defaultChoice(page.ingredients), pantry);
  const { minutes, courses, diet } = card.facets;
  const photo = recipePhoto(id, locale);
  return [
    recipeJsonLd(
      {
        url,
        name: card.title,
        inLanguage: lang,
        description: card.subtitle,
        images: photo ? [absolute(photo.src)] : undefined,
        prepMinutes: minutes.active,
        totalMinutes: minutes.total,
        servings: page.baseServings,
        ingredients: ingredientLines(
          page.ingredients,
          { pantry, servings: page.baseServings },
          grammar,
        ),
        steps: written.steps.map((step) => ({ name: step.title, text: plain(step.body) })),
        cuisine: card.country,
        category: courses.length > 0 ? valueLabel("course", courses[0], content) : undefined,
        keywords: card.tags.map((t) => t.label),
        diets: diet && SCHEMA_DIETS[diet] ? [SCHEMA_DIETS[diet]!] : undefined,
      },
      grammar,
    ),
    trailJsonLd(recipeTrail(id, locale), url),
  ];
}

/**
 * Writes a page's head data where a crawler reads it: one script of structured data, its JSON
 * escaped so no string in it can close the script — and, given the page's `route`, its versions in
 * the other languages (`<link rel="alternate" hreflang>`, see `alternates`).
 */
export function StructuredData({ data, route }: { data: JsonLd[]; route?: Route }) {
  return (
    <>
      {route &&
        alternates(route).map(({ hreflang, href }) => (
          <link key={hreflang} rel="alternate" hrefLang={hreflang} href={href} />
        ))}
      <script
        type="application/ld+json"
        // JSON escaped by serializeJsonLd: nothing in the data can close the script.
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
      />
    </>
  );
}

/** Any page's trail, as structured data — `path` is the page's own, in its language. */
export function trailStructuredData(trail: Crumb[], path: string): JsonLd[] {
  return [trailJsonLd(trail, absolute(path))];
}

/** The recipes a page lists, each with its own page — « Dans le carnet » on a sheet. */
export function recipeListStructuredData(
  ids: string[],
  name: string,
  // TODO(i18n): French by default until every caller passes its locale.
  locale: Locale = "fr",
): JsonLd[] {
  const { lang } = contentOf(locale);
  return [
    itemListJsonLd(
      ids.map((id) => ({ url: absolute(hrefOf({ screen: "recipe", id }, lang)) })),
      name,
    ),
  ];
}

/** The home page's: the site itself, described in the page's language. */
export function homeStructuredData(
  // TODO(i18n): French by default until every caller passes its locale.
  locale: Locale = "fr",
): JsonLd[] {
  const { lang } = contentOf(locale);
  return [
    websiteJsonLd({
      name: "Atlas Gourmand",
      url: absolute(hrefOf({ screen: "home" }, lang)),
      inLanguage: lang,
      description: wordsOf(locale).site("titles.home"),
    }),
  ];
}
