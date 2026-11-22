import { createContext, forwardRef, useContext, type MouseEvent } from "react";
import { LANGS, type Lang, type LinkComponent, type LinkProps } from "@atlas-gourmand/ui";
import { useLang } from "../i18n";
import { recipeStructures } from "./data";
import { labelStructures } from "./labels";
import {
  ingredientSheetStructures,
  techniqueSheetStructures,
  utensilSheetStructures,
} from "./encyclopediaData";
import type { EncyclopediaTab, EncyclopediaView } from "./Encyclopedia";
import type { ScreenId } from "./Header";

/*
 * The mockup's addresses — what the app's router will serve. Every page has a real URL in its
 * language (« /fr/recettes/tajine-mrouzia », "/en/recipes/mrouzia-tagine"), drawn as a real
 * `<a href>` so a crawler follows it; the mockup intercepts the click and navigates in memory
 * (Storybook's frame keeps its own URL).
 *
 * The language alone prefixes the path, and the path's words are in that language: no country
 * until some content differs by country. The address is the truth — nothing else decides the
 * language a page is read in.
 */

/** The demo's origin: structured data takes absolute URLs. No real domain yet. */
export const ORIGIN = "https://atlas-gourmand.example";

/** A page of the mockup, as the router knows it — the same in every language. */
export type Route =
  | { screen: "recipe" | "cook"; id: string }
  /** Without a view: the index, on the tab last read — the menu's entry */
  | { screen: "encyclopedia"; view?: EncyclopediaView }
  /** A label's public page — the same for everyone, nothing personal on it */
  | { screen: "label"; id: string }
  | { screen: PlainScreen };

type PlainScreen = Exclude<ScreenId, "recipe" | "cook" | "encyclopedia" | "label">;

/** The words of a language's addresses. */
interface PathWords {
  /** A plain screen's path — one segment or two (« carnet/preferences ») */
  screens: Record<PlainScreen, string>;
  /** Where the labels' public pages live */
  label: string;
  recipes: string;
  cook: string;
  encyclopedia: string;
  tabs: Record<EncyclopediaTab, string>;
  /** Where a sheet opens on its addresses */
  buy: string;
}

const PATHS: Record<Lang, PathWords> = {
  fr: {
    screens: {
      home: "",
      map: "carte",
      explore: "explorer",
      search: "recherche",
      convert: "conversions",
      profile: "carnet",
      preferences: "carnet/preferences",
      account: "carnet/compte",
      labels: "carnet/etiquettes",
      signin: "connexion",
      forgot: "connexion/mot-de-passe",
      reset: "connexion/nouveau-mot-de-passe",
      signup: "inscription",
      shopping: "courses",
    },
    label: "etiquettes",
    recipes: "recettes",
    cook: "en-cuisine",
    encyclopedia: "encyclopedie",
    tabs: { ingredients: "ingredients", utensils: "ustensiles", gestures: "gestes" },
    buy: "ou-le-trouver",
  },
  en: {
    screens: {
      home: "",
      map: "map",
      explore: "explore",
      search: "search",
      convert: "conversions",
      profile: "journal",
      preferences: "journal/preferences",
      account: "journal/account",
      labels: "journal/labels",
      signin: "sign-in",
      forgot: "sign-in/password",
      reset: "sign-in/new-password",
      signup: "sign-up",
      shopping: "shopping",
    },
    label: "labels",
    recipes: "recipes",
    cook: "cook",
    encyclopedia: "encyclopedia",
    tabs: { ingredients: "ingredients", utensils: "utensils", gestures: "techniques" },
    buy: "where-to-find",
  },
};

/** The anchor a sheet's « Où le trouver » section carries, in the reader's language. */
export const buyAnchor = (lang: Lang) => PATHS[lang].buy;

const sheetsOf = (tab: EncyclopediaTab): Array<{ key: string; slugs: Record<Lang, string> }> =>
  tab === "ingredients"
    ? ingredientSheetStructures.map((i) => ({ key: i.ref, slugs: i.slugs }))
    : (tab === "utensils" ? utensilSheetStructures : techniqueSheetStructures).map((t) => ({
        key: t.id,
        slugs: t.slugs,
      }));

/** The page's path in a language, the language first. */
export function hrefOf(route: Route, lang: Lang): string {
  const w = PATHS[lang];
  const base = `/${lang}/`;
  switch (route.screen) {
    case "recipe":
    case "cook": {
      const slug = recipeStructures.find((r) => r.id === route.id)?.slugs[lang] ?? route.id;
      return `${base}${w.recipes}/${slug}${route.screen === "cook" ? `/${w.cook}` : ""}`;
    }
    case "encyclopedia": {
      if (!route.view) return `${base}${w.encyclopedia}`;
      const { tab, item, section } = route.view;
      const slug = item && sheetsOf(tab).find((s) => s.key === item)?.slugs[lang];
      return `${base}${w.encyclopedia}/${w.tabs[tab]}${slug ? `/${slug}` : ""}${
        slug && section === "buy" ? `#${w.buy}` : ""
      }`;
    }
    case "label": {
      const slug = labelStructures.find((l) => l.id === route.id)?.slugs[lang] ?? route.id;
      return `${base}${w.label}/${slug}`;
    }
    default:
      return base + w.screens[route.screen];
  }
}

/**
 * Where an address leads: the page and the language — `undefined` for one the mockup doesn't serve.
 * The bare root leads to the French home page, the x-default: nothing guesses the reader's language.
 */
export function routeOf(href: string): { route: Route; lang: Lang } | undefined {
  const url = new URL(href, ORIGIN);
  const [first, ...rest] = url.pathname.split("/").filter(Boolean);
  if (!first) return { route: { screen: "home" }, lang: "fr" };
  const lang = LANGS.find((l) => l === first);
  if (!lang) return undefined;
  const route = pageOf(rest, url.hash, lang);
  return route && { route, lang };
}

function pageOf(segments: string[], hash: string, lang: Lang): Route | undefined {
  const w = PATHS[lang];
  const [first = "", second, third] = segments;
  if (first === w.recipes && second) {
    const id = recipeStructures.find((r) => r.slugs[lang] === second)?.id;
    if (!id) return undefined;
    if (third && third !== w.cook) return undefined;
    return { screen: third ? "cook" : "recipe", id };
  }
  if (first === w.encyclopedia) {
    if (!second) return { screen: "encyclopedia" };
    const tab = (Object.keys(w.tabs) as EncyclopediaTab[]).find((t) => w.tabs[t] === second);
    if (!tab) return undefined;
    const item = third ? sheetsOf(tab).find((s) => s.slugs[lang] === third)?.key : undefined;
    if (third && !item) return undefined;
    return {
      screen: "encyclopedia",
      view: { tab, item, ...(item && hash === `#${w.buy}` ? { section: "buy" } : null) },
    };
  }
  if (first === w.label && second && !third) {
    const id = labelStructures.find((l) => l.slugs[lang] === second)?.id;
    return id ? { screen: "label", id } : undefined;
  }
  const path = segments.join("/");
  const screen = (Object.keys(w.screens) as PlainScreen[]).find((k) => w.screens[k] === path);
  return screen ? { screen } : undefined;
}

/** The reader's link maker: a page's address in the language being read. */
export function useHref(): (route: Route) => string {
  const lang = useLang();
  return (route) => hrefOf(route, lang);
}

/** The absolute URL of a page — for structured data. */
export const absolute = (path: string) => new URL(path, ORIGIN).href;

/** How the mockup goes to a page, in memory — in another language when the address says so. */
export const NavigateContext = createContext<(route: Route, lang?: Lang) => void>(() => {});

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
        const to = routeOf(props.href);
        if (!to) return;
        e.preventDefault();
        navigate(to.route, to.lang);
      }}
    />
  );
});
