import { createContext, forwardRef, useContext, type MouseEvent } from "react";
import type { LinkComponent, LinkProps } from "@atlas-gourmand/ui";
import { recipes } from "./data";
import { ingredientSheets, techniqueSheets, utensilSheets } from "./encyclopediaData";
import type { EncyclopediaTab, EncyclopediaView } from "./Encyclopedia";
import type { ScreenId } from "./Header";

/*
 * The mockup's addresses — what the app's router will serve. Every page has a real URL in its
 * language (« /fr/recettes/tajine-mrouzia »), drawn as a real `<a href>` so a crawler follows it;
 * the mockup intercepts the click and navigates in memory (Storybook's frame keeps its own URL).
 *
 * The language alone prefixes the path: no country until some content differs by country.
 */

/** The site's language — the URLs' prefix, `lang` and hreflang. */
export const LANG = "fr";

/** The demo's origin: structured data takes absolute URLs. No real domain yet. */
export const ORIGIN = "https://atlas-gourmand.example";

/** A page of the mockup, as the router knows it. */
export type Route =
  | { screen: "recipe" | "cook"; id: string }
  /** Without a view: the index, on the tab last read — the menu's entry */
  | { screen: "encyclopedia"; view?: EncyclopediaView }
  | { screen: Exclude<ScreenId, "recipe" | "cook" | "encyclopedia"> };

/** The screens with an address of their own, under the language. */
const SCREEN_PATHS: Record<Exclude<ScreenId, "recipe" | "cook" | "encyclopedia">, string> = {
  home: "",
  map: "carte",
  explore: "explorer",
  search: "recherche",
  convert: "conversions",
  profile: "carnet",
  shopping: "courses",
};

const TAB_PATHS: Record<EncyclopediaTab, string> = {
  ingredients: "ingredients",
  utensils: "ustensiles",
  gestures: "gestes",
};

/** Where a sheet opens on its addresses. */
const BUY_ANCHOR = "ou-le-trouver";

const sheetsOf = (tab: EncyclopediaTab): Array<{ key: string; slug: string }> =>
  tab === "ingredients"
    ? ingredientSheets.map((i) => ({ key: i.ref, slug: i.slugs[LANG] }))
    : (tab === "utensils" ? utensilSheets : techniqueSheets).map((t) => ({
        key: t.id,
        slug: t.slugs[LANG],
      }));

/** The page's path, language first. */
export function hrefOf(route: Route): string {
  const base = `/${LANG}/`;
  switch (route.screen) {
    case "recipe":
    case "cook": {
      const slug = recipes.find((r) => r.id === route.id)?.slugs[LANG] ?? route.id;
      return `${base}recettes/${slug}${route.screen === "cook" ? "/en-cuisine" : ""}`;
    }
    case "encyclopedia": {
      if (!route.view) return `${base}encyclopedie`;
      const { tab, item, section } = route.view;
      const slug = item && sheetsOf(tab).find((s) => s.key === item)?.slug;
      return `${base}encyclopedie/${TAB_PATHS[tab]}${slug ? `/${slug}` : ""}${
        slug && section === "buy" ? `#${BUY_ANCHOR}` : ""
      }`;
    }
    default:
      return base + SCREEN_PATHS[route.screen];
  }
}

/** The page an address names — `undefined` for an address the mockup doesn't serve. */
export function routeOf(href: string): Route | undefined {
  const url = new URL(href, ORIGIN);
  const [lang, ...rest] = url.pathname.split("/").filter(Boolean);
  if (lang !== LANG) return undefined;
  const [first = "", second, third] = rest;
  if (first === "recettes" && second) {
    const id = recipes.find((r) => r.slugs[LANG] === second)?.id;
    if (!id) return undefined;
    return { screen: third === "en-cuisine" ? "cook" : "recipe", id };
  }
  if (first === "encyclopedie") {
    if (!second) return { screen: "encyclopedia" };
    const tab = (Object.keys(TAB_PATHS) as EncyclopediaTab[]).find((t) => TAB_PATHS[t] === second);
    if (!tab) return undefined;
    const item = third ? sheetsOf(tab).find((s) => s.slug === third)?.key : undefined;
    if (third && !item) return undefined;
    return {
      screen: "encyclopedia",
      view: { tab, item, ...(item && url.hash === `#${BUY_ANCHOR}` ? { section: "buy" } : null) },
    };
  }
  const screen = (Object.keys(SCREEN_PATHS) as Array<keyof typeof SCREEN_PATHS>).find(
    (k) => SCREEN_PATHS[k] === first,
  );
  return screen && !second ? { screen } : undefined;
}

/** The absolute URL of a page — for structured data. */
export const absolute = (path: string) => new URL(path, ORIGIN).href;

/** How the mockup goes to a page, in memory. */
export const NavigateContext = createContext<(route: Route) => void>(() => {});

/** A click the browser would follow in the same tab: plain left click, no modifier, no target. */
const followed = (e: MouseEvent<HTMLAnchorElement>) =>
  !e.defaultPrevented &&
  e.button === 0 &&
  !e.metaKey &&
  !e.ctrlKey &&
  !e.shiftKey &&
  !e.altKey &&
  (!e.currentTarget.target || e.currentTarget.target === "_self");

/**
 * The mockup's router link — what `LinkProvider` hands to every component: a real anchor whose
 * click, once the component's own `onClick` has had its say, navigates in memory. A modified
 * click (new tab, new window) is left to the browser.
 */
export const SiteLink: LinkComponent = forwardRef<HTMLAnchorElement, LinkProps>(function SiteLink(
  { onClick, ...props },
  ref,
) {
  const navigate = useContext(NavigateContext);
  return (
    // eslint-disable-next-line jsx-a11y/anchor-has-content, jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- an anchor whose href and content come with the props: the rules can't see them
    <a
      ref={ref}
      {...props}
      onClick={(e) => {
        onClick?.(e);
        if (!followed(e)) return;
        const route = routeOf(props.href);
        if (!route) return;
        e.preventDefault();
        navigate(route);
      }}
    />
  );
});
