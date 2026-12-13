import { hrefOf, LANGS, type Lang, type Route, type ScreenId } from "@atlas-gourmand/site/paths";

/*
 * The pages the site serves, and what is rendered at build time. Kept free of any import of
 * `@atlas-gourmand/ui` and of CSS: `react-router.config.ts` and `routes.ts` read it in Node. The
 * addresses themselves come from the site's address table (`@atlas-gourmand/site/paths`).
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

/**
 * The page a static host answers an unknown address with: one page in both languages, since the
 * host serves a single one.
 */
export const NOT_FOUND_PATH = "/404";

/** A route's id: the page and its language (`map-fr`), the 404 page's alone. */
export const routeId = (screen: ScreenId, lang: Lang) => `${screen}-${lang}`;

/** Every address rendered at build time. */
export async function prerenderPaths(): Promise<string[]> {
  return [
    ...PAGES.flatMap(({ route }) => LANGS.map((lang) => hrefOf(route, lang))),
    NOT_FOUND_PATH,
  ];
}
