import {
  hrefOf,
  LANGS,
  PATHS,
  type Lang,
  type Route,
  type ScreenId,
  type SlugTable,
} from "@atlas-gourmand/site/paths";
import { PUBLISHED } from "./published";

/*
 * The pages the site serves, and what is rendered at build time. Kept free of any import of
 * `@atlas-gourmand/ui`, of CSS and of the content: `react-router.config.ts` and `routes.ts` read
 * it in Node. The addresses themselves come from the site's address table
 * (`@atlas-gourmand/site/paths`); a recipe's slugs, from the content, read by the prerender
 * (`prerender.server.ts`).
 */

/** A page the site serves in every language, and the route module that renders it. */
export interface Page {
  route: Route;
  file: string;
}

/** The pages, each at its address in every language. Grows with each screen the site gains. */
export const PAGES = [
  { route: { screen: "home" }, file: "routes/home.tsx" },
  // Waiting pages: the menu's entries, until their milestones replace them.
  { route: { screen: "map" }, file: "routes/map.tsx" },
  { route: { screen: "explore" }, file: "routes/explore.tsx" },
  { route: { screen: "encyclopedia" }, file: "routes/encyclopedia.tsx" },
  { route: { screen: "convert" }, file: "routes/conversions.tsx" },
  // Linked from the footer.
  { route: { screen: "legal" }, file: "routes/legal.tsx" },
] as const satisfies readonly Page[];

/** The route module of every published recipe's page, in every language. */
export const RECIPE_FILE = "routes/recipe.tsx";

/** A recipe page's route in a language, its slug a parameter: `fr/recettes/:slug`. */
export const recipePath = (lang: Lang) => `${lang}/${PATHS[lang].recipes}/:slug`;

/** The route module of every published recipe's cooking mode, in every language. */
export const COOK_FILE = "routes/cook.tsx";

/** A recipe's cooking mode's route in a language, under its page: `fr/recettes/:slug/en-cuisine`. */
export const cookPath = (lang: Lang) => `${recipePath(lang)}/${PATHS[lang].cook}`;

/**
 * The page a static host answers an unknown address with: one page in both languages, since the
 * host serves a single one.
 */
export const NOT_FOUND_PATH = "/404";

/** A route's id: the page and its language (`map-fr`, `recipe-en`), the 404 page's alone. */
export const routeId = (screen: ScreenId, lang: Lang) => `${screen}-${lang}`;

/**
 * Every published recipe's address in every language — its page's, or its cooking mode's —,
 * written with its slugs (`slugs`, the content's): a recipe without its slug in a language fails
 * the build rather than take its id.
 */
export function recipeHrefs(slugs: SlugTable, screen: "recipe" | "cook" = "recipe"): string[] {
  return PUBLISHED.flatMap((id) =>
    LANGS.map((lang) => {
      if (!slugs.recipe?.find((r) => r.id === id)?.slugs[lang])
        throw new Error(`The published recipe « ${id} » has no slug in ${lang}.`);
      return hrefOf({ screen, id }, lang, slugs);
    }),
  );
}

/**
 * Every address rendered at build time: the pages, the published recipes, their cooking modes, the
 * 404 page.
 */
export function prerenderPaths(slugs: SlugTable): string[] {
  return [
    ...PAGES.flatMap(({ route }) => LANGS.map((lang) => hrefOf(route, lang))),
    ...recipeHrefs(slugs),
    ...recipeHrefs(slugs, "cook"),
    NOT_FOUND_PATH,
  ];
}
