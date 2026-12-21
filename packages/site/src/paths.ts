/*
 * The site's addresses — what the router serves and every link writes. Every page has a real URL
 * in its language (« /fr/recettes/tajine-mrouzia », "/en/recipes/mrouzia-tagine"), drawn as a
 * real `<a href>` so a crawler follows it.
 *
 * The language alone prefixes the path, and the path's words are in that language: no country
 * until some content differs by country. The address is the truth — nothing else decides the
 * language a page is read in. No address ends with a slash but the root's (`/fr`, `/fr/carte`).
 *
 * This module imports no CSS and nothing of `@atlas-gourmand/ui`: `react-router.config.ts` and
 * the site's `app/routes.ts` read it in Node, where the components' CSS Modules can't load.
 * The slugs of recipes, labels and sheets are content: they reach it through a `SlugTable` the
 * content supplies, so the table doesn't wait for the content to move here.
 */

/** The languages the journal is written in — `paths.test.ts` checks they are the design system's. */
export const LANGS = ["fr", "en"] as const;
export type Lang = (typeof LANGS)[number];

/** French is the reference, and the x-default: `/` leads to it. */
export const DEFAULT_LANG: Lang = "fr";

/**
 * A page of the site, as the router knows it. « shopping » has no menu entry: the shopping page is
 * reached from the basket's drawer; « cook », the cooking mode, from the recipe's « Je cuisine »;
 * « legal », the legal notice, from the footer.
 */
export type ScreenId =
  | "home"
  | "recipe"
  | "cook"
  | "map"
  | "explore"
  | "place"
  | "encyclopedia"
  | "search"
  | "convert"
  | "profile"
  | "preferences"
  | "account"
  | "labels"
  | "label"
  | "signin"
  | "forgot"
  | "reset"
  | "confirm"
  | "signup"
  | "shopping"
  | "legal"
  | "privacy";

/** The encyclopedia's three catalogs. */
export type EncyclopediaTab = "ingredients" | "utensils" | "gestures";

/** Where the reader is in the encyclopedia: a tab, and possibly one sheet (and a section of it). */
export interface EncyclopediaView {
  tab: EncyclopediaTab;
  /** Pantry ref, utensil id or gesture id */
  item?: string;
  /** Opens the sheet on its addresses — what the shopping list asks for */
  section?: "buy";
}

/** A page, the same in every language. */
export type Route =
  | { screen: "recipe" | "cook"; id: string }
  /** Without a view: the index, on the tab last read — the menu's entry */
  | { screen: "encyclopedia"; view?: EncyclopediaView }
  /** A label's public page — the same for everyone, nothing personal on it */
  | { screen: "label"; id: string }
  /**
   * A place's explore page: a detailed country (« FR »), one of its regions (« FR-HDF ») or
   * departments (« FR-59 ») — under the explore page, its address hierarchical
   * (`/fr/explorer/france/hauts-de-france/nord`, ADR 0016)
   */
  | { screen: "place"; id: string }
  | { screen: PlainScreen };

/** A page whose address is fixed: no slug in it. */
export type PlainScreen = Exclude<ScreenId, "recipe" | "cook" | "encyclopedia" | "label" | "place">;

/** What has a slug of its own: a recipe, a label, a sheet of one of the encyclopedia's tabs, a place. */
export type SlugKind = "recipe" | "label" | "place" | EncyclopediaTab;

/** One item with its slug in each language, keyed by its canonical id (a sheet: its pantry ref). */
export interface Slugged {
  id: string;
  slugs: Readonly<Record<Lang, string>>;
  /** The item its address nests under — a place's: a department's region, a region's country */
  parent?: string;
}

/** The content's slugs, by kind — a kind left out has no page yet. */
export type SlugTable = Readonly<Partial<Record<SlugKind, readonly Slugged[]>>>;

/** No slug at all: the frame's own pages need none. */
export const NO_SLUGS: SlugTable = {};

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

export const PATHS: Readonly<Record<Lang, PathWords>> = {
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
      confirm: "connexion/confirmation",
      signup: "inscription",
      shopping: "courses",
      legal: "mentions-legales",
      privacy: "confidentialite",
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
      confirm: "sign-in/confirm",
      signup: "sign-up",
      shopping: "shopping",
      legal: "legal-notice",
      privacy: "privacy",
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

/** The page's path in a language, the language first and no slash at the end. */
export function hrefOf(route: Route, lang: Lang, slugs: SlugTable = NO_SLUGS): string {
  const w = PATHS[lang];
  const base = `/${lang}`;
  const slugOf = (kind: SlugKind, id: string) => slugs[kind]?.find((i) => i.id === id)?.slugs[lang];
  switch (route.screen) {
    case "recipe":
    case "cook": {
      const slug = slugOf("recipe", route.id) ?? route.id;
      return `${base}/${w.recipes}/${slug}${route.screen === "cook" ? `/${w.cook}` : ""}`;
    }
    case "encyclopedia": {
      if (!route.view) return `${base}/${w.encyclopedia}`;
      const { tab, item, section } = route.view;
      const slug = item && slugOf(tab, item);
      return `${base}/${w.encyclopedia}/${w.tabs[tab]}${slug ? `/${slug}` : ""}${
        slug && section === "buy" ? `#${w.buy}` : ""
      }`;
    }
    case "label":
      return `${base}/${w.label}/${slugOf("label", route.id) ?? route.id}`;
    case "place": {
      // The place and every place above it, the country first.
      const segments: string[] = [];
      for (
        let item = slugs.place?.find((i) => i.id === route.id);
        item;
        item = item.parent ? slugs.place?.find((i) => i.id === item!.parent) : undefined
      )
        segments.unshift(item.slugs[lang]);
      const path = segments.length ? segments.join("/") : route.id.toLowerCase();
      return `${base}/${w.screens.explore}/${path}`;
    }
    default: {
      const path = w.screens[route.screen];
      return path ? `${base}/${path}` : base;
    }
  }
}

/**
 * Where an address leads: the page and the language — `undefined` for one the site doesn't serve.
 * The bare root leads to the French home page, the x-default: nothing guesses the reader's
 * language. A trailing slash is read as if it weren't there; the site answers it with a redirect.
 */
export function routeOf(
  href: string,
  slugs: SlugTable = NO_SLUGS,
): { route: Route; lang: Lang } | undefined {
  // Any origin will do: only the path and the hash are read.
  const url = new URL(href, "https://atlas-gourmand.invalid");
  const [first, ...rest] = url.pathname.split("/").filter(Boolean);
  if (!first) return { route: { screen: "home" }, lang: DEFAULT_LANG };
  const lang = LANGS.find((l) => l === first);
  if (!lang) return undefined;
  const route = pageOf(rest, url.hash, lang, slugs);
  return route && { route, lang };
}

function pageOf(segments: string[], hash: string, lang: Lang, slugs: SlugTable): Route | undefined {
  const w = PATHS[lang];
  const idOf = (kind: SlugKind, slug: string) =>
    slugs[kind]?.find((i) => i.slugs[lang] === slug)?.id;
  const [first = "", second, third] = segments;
  if (first === w.recipes && second) {
    const id = idOf("recipe", second);
    if (!id) return undefined;
    if (third && third !== w.cook) return undefined;
    return { screen: third ? "cook" : "recipe", id };
  }
  if (first === w.encyclopedia) {
    if (!second) return { screen: "encyclopedia" };
    const tab = (Object.keys(w.tabs) as EncyclopediaTab[]).find((t) => w.tabs[t] === second);
    if (!tab) return undefined;
    const item = third ? idOf(tab, third) : undefined;
    if (third && !item) return undefined;
    return {
      screen: "encyclopedia",
      view: { tab, item, ...(item && hash === `#${w.buy}` ? { section: "buy" } : null) },
    };
  }
  if (first === w.screens.explore && second) {
    // Down the places, one segment a rung: each must be a child of the one before.
    let parent: string | undefined;
    for (const slug of segments.slice(1)) {
      const item = slugs.place?.find((i) => i.parent === parent && i.slugs[lang] === slug);
      if (!item) return undefined;
      parent = item.id;
    }
    return parent ? { screen: "place", id: parent } : undefined;
  }
  if (first === w.label && second && !third) {
    const id = idOf("label", second);
    return id ? { screen: "label", id } : undefined;
  }
  const path = segments.join("/");
  const screen = (Object.keys(w.screens) as PlainScreen[]).find((k) => w.screens[k] === path);
  return screen ? { screen } : undefined;
}

/** The language an address is written in: its first segment, French otherwise. */
export function langOfPath(pathname: string): Lang {
  const first = pathname.split("/")[1];
  return LANGS.find((lang) => lang === first) ?? DEFAULT_LANG;
}
