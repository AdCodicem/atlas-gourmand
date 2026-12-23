import {
  hrefOf,
  LANGS,
  PATHS,
  type EncyclopediaTab,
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
  { route: { screen: "map" }, file: "routes/map.tsx" },
  { route: { screen: "explore" }, file: "routes/explore.tsx" },
  // A waiting page: the menu's entry, until its milestone replaces it.
  { route: { screen: "convert" }, file: "routes/conversions.tsx" },
  // The faceted search, never indexed: its filters live in its address's query.
  { route: { screen: "search" }, file: "routes/search.tsx" },
  // The list walked through a store: reached from the basket's drawer, no menu entry, never indexed.
  { route: { screen: "shopping" }, file: "routes/shopping.tsx" },
  // Linked from the footer.
  { route: { screen: "legal" }, file: "routes/legal.tsx" },
  { route: { screen: "privacy" }, file: "routes/privacy.tsx" },
  // The journal's pages, prerendered as shells and filled from the device once hydrated: never
  // indexed.
  { route: { screen: "profile" }, file: "routes/journal.tsx" },
  { route: { screen: "preferences" }, file: "routes/preferences.tsx" },
  { route: { screen: "labels" }, file: "routes/labels.tsx" },
  { route: { screen: "account" }, file: "routes/account.tsx" },
  // The account's pages, over the API (ADR 0019) — each says so where the build has none: never
  // indexed.
  { route: { screen: "signin" }, file: "routes/signin.tsx" },
  { route: { screen: "signup" }, file: "routes/signup.tsx" },
  { route: { screen: "forgot" }, file: "routes/forgot.tsx" },
  { route: { screen: "reset" }, file: "routes/reset.tsx" },
  { route: { screen: "confirm" }, file: "routes/confirm.tsx" },
] as const satisfies readonly Page[];

/**
 * The pages whose form sends an email, in every language: the check for robots runs there (ADR
 * 0022), so their policy allows it (`csp.server.ts`) and a link opens them as a new document
 * (`link.tsx`) — a client navigation would keep the policy of the page left.
 */
export const CHECKED_PATHS: ReadonlySet<string> = new Set(
  (["signup", "forgot", "confirm"] as const).flatMap((screen) =>
    LANGS.map((lang) => hrefOf({ screen }, lang)),
  ),
);

/** The encyclopedia's tabs, in their order: each a page, the encyclopedia itself none. */
export const TABS: readonly EncyclopediaTab[] = ["ingredients", "utensils", "gestures"];

/** The route module of the encyclopedia's tabs, in every language. */
export const ENCYCLOPEDIA_FILE = "routes/encyclopedia.tsx";

/** A tab's route in a language: `fr/encyclopedie/ustensiles`. */
export const tabPath = (tab: EncyclopediaTab, lang: Lang) =>
  `${lang}/${PATHS[lang].encyclopedia}/${PATHS[lang].tabs[tab]}`;

/** The route module of every sheet of the encyclopedia, in every language. */
export const SHEET_FILE = "routes/sheet.tsx";

/** A sheet's route in a language, under its tab, its slug a parameter: `fr/encyclopedie/gestes/:slug`. */
export const sheetPath = (tab: EncyclopediaTab, lang: Lang) => `${tabPath(tab, lang)}/:slug`;

/** The tab a request is for, read from its address in its language — none outside the tabs. */
export function tabOfPath(pathname: string, lang: Lang): EncyclopediaTab | undefined {
  const [, , section, tab] = pathname.replace(/\.data$/, "").split("/");
  if (section !== PATHS[lang].encyclopedia) return undefined;
  return TABS.find((t) => PATHS[lang].tabs[t] === tab);
}

/**
 * Every sheet's address in every language, under its tab — every sheet is published —, written
 * with its slugs: a sheet without its slug in a language fails the build rather than take its id.
 */
export function sheetHrefs(slugs: SlugTable): string[] {
  return TABS.flatMap((tab) =>
    (slugs[tab] ?? []).flatMap(({ id, slugs: own }) =>
      LANGS.map((lang) => {
        if (!own[lang]) throw new Error(`The sheet « ${tab}/${id} » has no slug in ${lang}.`);
        return hrefOf({ screen: "encyclopedia", view: { tab, item: id } }, lang, slugs);
      }),
    ),
  );
}

/** The route module of every published recipe's page, in every language. */
export const RECIPE_FILE = "routes/recipe.tsx";

/** A recipe page's route in a language, its slug a parameter: `fr/recettes/:slug`. */
export const recipePath = (lang: Lang) => `${lang}/${PATHS[lang].recipes}/:slug`;

/** The route module of every published recipe's cooking mode, in every language. */
export const COOK_FILE = "routes/cook.tsx";

/** A recipe's cooking mode's route in a language, under its page: `fr/recettes/:slug/en-cuisine`. */
export const cookPath = (lang: Lang) => `${recipePath(lang)}/${PATHS[lang].cook}`;

/** The route module of every place's page, in every language. */
export const PLACE_FILE = "routes/place.tsx";

/**
 * The places' route in a language, under the explore page, the rest of the address a splat — a
 * country, its region, its department, one segment a rung: `fr/explorer/*` (ADR 0016).
 */
export const placePath = (lang: Lang) => `${lang}/${PATHS[lang].screens.explore}/*`;

/**
 * Every place's address in every language — those `slugs` lists, each holding a published recipe
 * (`publishedSlugs()`) —, written down its parents: a place without its slug in a language fails
 * the build rather than take its id.
 */
export function placeHrefs(slugs: SlugTable): string[] {
  return (slugs.place ?? []).flatMap(({ id, slugs: own }) =>
    LANGS.map((lang) => {
      if (!own[lang]) throw new Error(`The place « ${id} » has no slug in ${lang}.`);
      return hrefOf({ screen: "place", id }, lang, slugs);
    }),
  );
}

/** The route module of every luggage label's public page, in every language. */
export const LABEL_FILE = "routes/label.tsx";

/** A label's public page's route in a language, its slug a parameter: `fr/etiquettes/:slug`. */
export const labelPath = (lang: Lang) => `${lang}/${PATHS[lang].label}/:slug`;

/**
 * Every luggage label's public page in every language — every label has one —, written with its
 * slugs: a label without its slug in a language fails the build rather than take its id.
 */
export function labelHrefs(slugs: SlugTable): string[] {
  return (slugs.label ?? []).flatMap(({ id, slugs: own }) =>
    LANGS.map((lang) => {
      if (!own[lang]) throw new Error(`The label « ${id} » has no slug in ${lang}.`);
      return hrefOf({ screen: "label", id }, lang, slugs);
    }),
  );
}

/**
 * The page a static host answers an unknown address with: one page in both languages, since the
 * host serves a single one.
 */
export const NOT_FOUND_PATH = "/404";

/**
 * A route's id: the page and its language (`map-fr`, `recipe-en`), the 404 page's alone; the
 * encyclopedia's a tab's (`encyclopedia-gestures-fr`) and a tab's sheets' (`sheet-gestures-fr`).
 */
export const routeId = (
  screen: ScreenId | `${"encyclopedia" | "sheet"}-${EncyclopediaTab}`,
  lang: Lang,
) => `${screen}-${lang}`;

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
 * Every address rendered at build time: the pages, the encyclopedia's tabs and sheets, the places
 * holding a published recipe, the labels' public pages, the published recipes, their cooking modes,
 * the 404 page.
 */
export function prerenderPaths(slugs: SlugTable): string[] {
  return [
    ...PAGES.flatMap(({ route }) => LANGS.map((lang) => hrefOf(route, lang))),
    ...TABS.flatMap((tab) =>
      LANGS.map((lang) => hrefOf({ screen: "encyclopedia", view: { tab } }, lang)),
    ),
    ...sheetHrefs(slugs),
    ...placeHrefs(slugs),
    ...labelHrefs(slugs),
    ...recipeHrefs(slugs),
    ...recipeHrefs(slugs, "cook"),
    NOT_FOUND_PATH,
  ];
}
