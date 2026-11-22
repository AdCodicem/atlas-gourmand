import {
  addUiResources,
  BASE_OPTIONS,
  grammarOf,
  langOf,
  localeOf,
  PSEUDO,
  pseudoDeep,
  UI_NS,
  type Grammar,
  type Lang,
  type Locale,
  type UiCatalog,
} from "@atlas-gourmand/ui";
import { createInstance, type i18n as I18n } from "i18next";
import { useTranslation } from "react-i18next";
import frSite from "./locales/fr/site.json";
import frHome from "./locales/fr/home.json";
import frRecipe from "./locales/fr/recipe.json";
import frCook from "./locales/fr/cook.json";
import frMap from "./locales/fr/map.json";
import frExplore from "./locales/fr/explore.json";
import frEncyclopedia from "./locales/fr/encyclopedia.json";
import frSearch from "./locales/fr/search.json";
import frConversions from "./locales/fr/conversions.json";
import frProfile from "./locales/fr/profile.json";
import frShopping from "./locales/fr/shopping.json";
import frAccount from "./locales/fr/account.json";
import frLabels from "./locales/fr/labels.json";
import enSite from "./locales/en/site.json";
import enHome from "./locales/en/home.json";
import enRecipe from "./locales/en/recipe.json";
import enCook from "./locales/en/cook.json";
import enMap from "./locales/en/map.json";
import enExplore from "./locales/en/explore.json";
import enEncyclopedia from "./locales/en/encyclopedia.json";
import enSearch from "./locales/en/search.json";
import enConversions from "./locales/en/conversions.json";
import enProfile from "./locales/en/profile.json";
import enShopping from "./locales/en/shopping.json";
import enAccount from "./locales/en/account.json";
import enLabels from "./locales/en/labels.json";

/*
 * The site's words: one namespace per screen (`recipe`, `search`…) and `site` for what every page
 * shares (the header, the footer, the titles). French is the reference — its files type every key —
 * and `en` must say all of it (`catalogs.test.ts`); the pseudo-locale is French, mirrored.
 * The design system's own words come in as the `ui` namespace.
 */

const fr = {
  site: frSite,
  home: frHome,
  recipe: frRecipe,
  cook: frCook,
  map: frMap,
  explore: frExplore,
  encyclopedia: frEncyclopedia,
  search: frSearch,
  conversions: frConversions,
  profile: frProfile,
  shopping: frShopping,
  account: frAccount,
  labels: frLabels,
};
export type SiteCatalogs = typeof fr;
export type SiteNamespace = keyof SiteCatalogs;

const en: SiteCatalogs = {
  site: enSite,
  home: enHome,
  recipe: enRecipe,
  cook: enCook,
  map: enMap,
  explore: enExplore,
  encyclopedia: enEncyclopedia,
  search: enSearch,
  conversions: enConversions,
  profile: enProfile,
  shopping: enShopping,
  account: enAccount,
  labels: enLabels,
};

/** Every catalog of the site, by locale. */
export const siteResources: Record<Locale, SiteCatalogs> = { fr, en, [PSEUDO]: pseudoDeep(fr) };

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "site";
    resources: SiteCatalogs & { [UI_NS]: UiCatalog };
  }
}

/**
 * A fresh instance of the site in a locale — one per app (and per story), never a shared global:
 * a static build renders the French and the English pages side by side.
 */
export function createSiteI18n(lng: Locale = "fr"): I18n {
  const i18n = createInstance({
    ...BASE_OPTIONS,
    lng,
    ns: Object.keys(fr),
    defaultNS: "site",
    resources: siteResources,
  });
  i18n.init();
  return addUiResources(i18n);
}

/** The language the reader reads in — what the content, the grammar and the addresses follow. */
export function useLang(): Lang {
  const { i18n } = useTranslation();
  return langOf(i18n.language);
}

/** The locale itself — the pseudo-locale included, for what pseudo-localizes the content. */
export function useLocale(): Locale {
  const { i18n } = useTranslation();
  return localeOf(i18n);
}

/**
 * The reader's grammar — what the pure logic (`scaleQty`, `addToBasket`, `convert`…) is handed:
 * the language's rules, and in the pseudo-locale French rules with mirrored words.
 */
export function useGrammar(): Grammar {
  return grammarOf(useLocale());
}

export { PSEUDO, type Lang, type Locale };

/**
 * Each language named in itself — « Français », "English" — never translated: a reader looks for
 * their own language's name, and a screen reader says it in its voice (`lang`).
 */
export const LANGUAGE_NAMES: Record<Lang, string> = { fr: "Français", en: "English" };
