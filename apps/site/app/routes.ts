import { type RouteConfig, route } from "@react-router/dev/routes";
import { hrefOf, LANGS } from "@atlas-gourmand/site/paths";
import { NOT_FOUND_PATH, PAGES, routeId } from "./paths";

/*
 * The routes, generated from the address table: one per page and language
 * (`route("fr/carte", "routes/map.tsx", { id: "map-fr" })`), every one prerendered. A route module
 * serves its page in every language and names it in its `handle`.
 */
export default [
  ...PAGES.flatMap(({ route: page, file }) =>
    LANGS.map((lang) =>
      route(hrefOf(page, lang).slice(1), file, { id: routeId(page.screen, lang) }),
    ),
  ),
  route(NOT_FOUND_PATH.slice(1), "routes/not-found.tsx", { id: "not-found" }),
] satisfies RouteConfig;
