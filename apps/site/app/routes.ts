import { type RouteConfig, route } from "@react-router/dev/routes";
import { hrefOf, LANGS } from "@atlas-gourmand/site/paths";
import {
  COOK_FILE,
  cookPath,
  NOT_FOUND_PATH,
  PAGES,
  RECIPE_FILE,
  recipePath,
  routeId,
} from "./paths";
import { PUBLISHED } from "./published";

/*
 * The routes, generated from the address table: one per page and language
 * (`route("fr/carte", "routes/map.tsx", { id: "map-fr" })`), every one prerendered. A route module
 * serves its page in every language and names it in its `handle`. The recipes' pages are one
 * route per language (`fr/recettes/:slug`, `recipe-fr`), prerendered for every published recipe,
 * and so are their cooking modes (`fr/recettes/:slug/en-cuisine`, `cook-fr`) — none while nothing
 * is published: a route with a loader must prerender something.
 */
export default [
  ...PAGES.flatMap(({ route: page, file }) =>
    LANGS.map((lang) =>
      route(hrefOf(page, lang).slice(1), file, { id: routeId(page.screen, lang) }),
    ),
  ),
  ...(PUBLISHED.length > 0
    ? LANGS.flatMap((lang) => [
        route(recipePath(lang), RECIPE_FILE, { id: routeId("recipe", lang) }),
        route(cookPath(lang), COOK_FILE, { id: routeId("cook", lang) }),
      ])
    : []),
  route(NOT_FOUND_PATH.slice(1), "routes/not-found.tsx", { id: "not-found" }),
] satisfies RouteConfig;
