import { type RouteConfig, route } from "@react-router/dev/routes";
import { hrefOf, LANGS } from "@atlas-gourmand/site/paths";
import {
  COOK_FILE,
  cookPath,
  ENCYCLOPEDIA_FILE,
  LABEL_FILE,
  labelPath,
  NOT_FOUND_PATH,
  PAGES,
  PLACE_FILE,
  placePath,
  RECIPE_FILE,
  recipePath,
  routeId,
  SHEET_FILE,
  sheetPath,
  TABS,
  tabPath,
} from "./paths";
import { PUBLISHED } from "./published";

/*
 * The routes, generated from the address table: one per page and language
 * (`route("fr/carte", "routes/map.tsx", { id: "map-fr" })`), every one prerendered. A route module
 * serves its page in every language and names it in its `handle`. The recipes' pages are one
 * route per language (`fr/recettes/:slug`, `recipe-fr`), prerendered for every published recipe,
 * and so are their cooking modes (`fr/recettes/:slug/en-cuisine`, `cook-fr`) — none while nothing
 * is published: a route with a loader must prerender something. The encyclopedia is a route per
 * tab and language (`fr/encyclopedie/gestes`, `encyclopedia-gestures-fr`) and one per tab's sheets
 * (`fr/encyclopedie/gestes/:slug`, `sheet-gestures-fr`), prerendered for every sheet; the
 * encyclopedia itself is no page — the host answers it with its first tab (`staticwebapp.config.json`).
 * The places are one route per language under the explore page (`fr/explorer/*`, `place-fr`),
 * prerendered for every place holding a published recipe.
 */
export default [
  ...PAGES.flatMap(({ route: page, file }) =>
    LANGS.map((lang) =>
      route(hrefOf(page, lang).slice(1), file, { id: routeId(page.screen, lang) }),
    ),
  ),
  ...TABS.flatMap((tab) =>
    LANGS.flatMap((lang) => [
      route(tabPath(tab, lang), ENCYCLOPEDIA_FILE, { id: routeId(`encyclopedia-${tab}`, lang) }),
      route(sheetPath(tab, lang), SHEET_FILE, { id: routeId(`sheet-${tab}`, lang) }),
    ]),
  ),
  // Every luggage label's public page.
  ...LANGS.map((lang) => route(labelPath(lang), LABEL_FILE, { id: routeId("label", lang) })),
  ...(PUBLISHED.length > 0
    ? LANGS.flatMap((lang) => [
        route(recipePath(lang), RECIPE_FILE, { id: routeId("recipe", lang) }),
        route(cookPath(lang), COOK_FILE, { id: routeId("cook", lang) }),
        // The places holding a published recipe — the build fails while none does.
        route(placePath(lang), PLACE_FILE, { id: routeId("place", lang) }),
      ])
    : []),
  route(NOT_FOUND_PATH.slice(1), "routes/not-found.tsx", { id: "not-found" }),
] satisfies RouteConfig;
