/**
 * Structured data (schema.org, as JSON-LD) — pure functions: they build the objects, the app writes
 * them into the page (`<script type="application/ld+json">`, through `serializeJsonLd`). What the
 * data says is the site's call; these only know schema.org's shapes and Google's expectations.
 *
 * Every URL handed in is absolute: a crawler reads JSON-LD out of the page's context.
 */
import {
  defaultChoice,
  scaleQty,
  selectIngredients,
  type Ingredient,
  type IngredientGroup,
  type Pantry,
} from "./components/recipe/scaling";
import { grammarOf, type Grammar } from "./i18n/grammar";

export type JsonLd = { "@context"?: string; "@type": string } & Record<string, unknown>;

const CONTEXT = "https://schema.org";

/** A duration in minutes as ISO 8601 (« PT1H30M ») — what schema.org's times take. */
export function isoDuration(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  const h = Math.floor(m / 60);
  const rest = m % 60;
  if (!h) return `PT${rest}M`;
  return rest ? `PT${h}H${rest}M` : `PT${h}H`;
}

/**
 * The recipe's ingredient lines as the journal writes them, quantity first (« 1,5 kg os de bœuf »,
 * « 2 citrons verts »), scaled through `scaleQty` — the recipe of the journal, never an
 * adapted one: its defaults, no alternative taken, the optionals it keeps by default.
 *
 * Written by the page's grammar (French by default): the pantry and the recipe give the names in
 * that language, the grammar the numbers, the units and the agreement — "1.5 kg ginger",
 * "2 limes" with `grammarOf("en")`.
 */
export function ingredientLines(
  ingredients: Ingredient[] | IngredientGroup[],
  {
    pantry,
    servings,
    baseServings = servings,
  }: { pantry?: Pantry; servings: number; baseServings?: number },
  grammar: Grammar = grammarOf(),
): string[] {
  return selectIngredients(ingredients, defaultChoice(ingredients), pantry).map((ing) => {
    const s = scaleQty(ing.qty, ing.unit, servings, baseServings, ing, grammar);
    return [s.qty, s.unit, s.name ?? ing.name].filter(Boolean).join(" ");
  });
}

/** schema.org's diets — the site maps its own (« sans viande ») onto them, or leaves them out. */
export type SchemaDiet =
  | "DiabeticDiet"
  | "GlutenFreeDiet"
  | "HalalDiet"
  | "HinduDiet"
  | "KosherDiet"
  | "LowCalorieDiet"
  | "LowFatDiet"
  | "LowLactoseDiet"
  | "LowSaltDiet"
  | "VeganDiet"
  | "VegetarianDiet";

export interface RecipeSchema {
  /** The page's absolute URL, in its language */
  url: string;
  /** The dish's name as the page titles it */
  name: string;
  /**
   * Its other names: its own, in its own script, and that script's romanization (« 비빔밥 »,
   * « bibimbap ») — what a reader may search the dish by
   */
  alternateNames?: string[];
  /** BCP 47 language of the page (« fr », "en") — default: the language of `recipeJsonLd`'s grammar */
  inLanguage?: string;
  /** One or two sentences — the page's lede */
  description?: string;
  /** Absolute URLs of the dish's photos — Google shows no rich result without one */
  images?: string[];
  author?: { name: string; url?: string };
  /** ISO 8601 date */
  datePublished?: string;
  prepMinutes?: number;
  cookMinutes?: number;
  totalMinutes?: number;
  /** Servings the quantities are written for */
  servings: number;
  /** The ingredient lines, written in the page's language — see `ingredientLines`, given the same grammar */
  ingredients: string[];
  /** The steps in plain text — no « [[ref|…]] » marks left */
  steps: Array<{ name?: string; text: string; url?: string }>;
  /** The country's cuisine, as the page names it (« vietnamienne ») */
  cuisine?: string;
  /** The course (« Plat », « Soupe ») */
  category?: string;
  keywords?: string[];
  diets?: SchemaDiet[];
}

/**
 * A recipe page's `Recipe` object, in the page's language: `grammar` (French by default) says which
 * — its `inLanguage` unless the schema names one — and should be the one its `ingredients` were
 * written with (`ingredientLines`).
 */
export function recipeJsonLd(r: RecipeSchema, grammar: Grammar = grammarOf()): JsonLd {
  const total =
    r.totalMinutes ??
    (r.prepMinutes !== undefined || r.cookMinutes !== undefined
      ? (r.prepMinutes ?? 0) + (r.cookMinutes ?? 0)
      : undefined);
  return strip({
    "@context": CONTEXT,
    "@type": "Recipe",
    "@id": `${r.url}#recipe`,
    url: r.url,
    mainEntityOfPage: r.url,
    name: r.name,
    alternateName: r.alternateNames?.length ? r.alternateNames : undefined,
    inLanguage: r.inLanguage ?? grammar.lang,
    description: r.description,
    image: r.images?.length ? r.images : undefined,
    author: r.author && { "@type": "Person", ...r.author },
    datePublished: r.datePublished,
    prepTime: r.prepMinutes !== undefined ? isoDuration(r.prepMinutes) : undefined,
    cookTime: r.cookMinutes !== undefined ? isoDuration(r.cookMinutes) : undefined,
    totalTime: total !== undefined ? isoDuration(total) : undefined,
    recipeYield: String(r.servings),
    recipeIngredient: r.ingredients,
    recipeInstructions: r.steps.map((step) =>
      strip({ "@type": "HowToStep", name: step.name, text: step.text, url: step.url }),
    ),
    recipeCuisine: r.cuisine,
    recipeCategory: r.category,
    keywords: r.keywords?.length ? r.keywords.join(", ") : undefined,
    suitableForDiet: r.diets?.length ? r.diets.map((d) => `${CONTEXT}/${d}`) : undefined,
  });
}

/** One step of a trail: its name and its absolute URL. */
export interface TrailStep {
  name: string;
  url: string;
}

/** The page's trail as a `BreadcrumbList` — the same steps as the `Breadcrumb` shown. */
export function breadcrumbJsonLd(steps: TrailStep[]): JsonLd {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: steps.map((step, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: step.name,
      item: step.url,
    })),
  };
}

/**
 * A list of pages, each with its own (a country's recipes, « Dans le carnet ») — Google's summary
 * list: positions and URLs, the pages themselves carrying their details.
 */
export function itemListJsonLd(
  items: Array<{ url: string; name?: string }>,
  name?: string,
): JsonLd {
  return strip({
    "@context": CONTEXT,
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, i) =>
      strip({ "@type": "ListItem", position: i + 1, url: item.url, name: item.name }),
    ),
  });
}

/** The site itself, once, on its home page: the name a search engine shows for it. */
export function websiteJsonLd(site: {
  name: string;
  url: string;
  inLanguage: string;
  alternateName?: string;
  description?: string;
}): JsonLd {
  return strip({ "@context": CONTEXT, "@type": "WebSite", ...site });
}

/**
 * The text of a `<script type="application/ld+json">`: JSON whose `<`, `>`, `&` and line
 * separators are escaped, so no string in the data can close the script or break it.
 */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(
    new RegExp(`[<>&${String.fromCharCode(0x2028, 0x2029)}]`, "g"),
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
}

/** Leaves out the fields with nothing in them: schema.org reads an empty field as a value. */
function strip<T extends Record<string, unknown>>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "")) as T;
}
