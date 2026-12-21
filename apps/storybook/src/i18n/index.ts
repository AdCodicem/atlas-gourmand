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
import {
  accountCatalogs,
  cookCatalogs,
  encyclopediaCatalogs,
  exploreCatalogs,
  homeCatalogs,
  labelsCatalogs,
  mapCatalogs,
  profileCatalogs,
  recipeCatalogs,
  searchCatalogs,
  siteCatalogs,
} from "@atlas-gourmand/site/catalogs";
// The design system's words in every locale: the mockup bundles them all.
import "@atlas-gourmand/ui/catalogs";
import frConversions from "./locales/fr/conversions.json";
import frShopping from "./locales/fr/shopping.json";
import frDemo from "./locales/fr/demo.json";
import enConversions from "./locales/en/conversions.json";
import enShopping from "./locales/en/shopping.json";
import enDemo from "./locales/en/demo.json";

/*
 * The site's words: one namespace per screen (`recipe`, `search`…) and `site` for what every page
 * shares (the header, the footer, the titles). `site` and the namespaces of the screens
 * `@atlas-gourmand/site` draws (`home`, `recipe`, `cook`, `encyclopedia`, `map`, `explore`,
 * `search`, `profile`, `account`, `labels`) are its catalogs; the others are the mockup's own
 * (`conversions`, `shopping`, and `demo` — the words of what only the mockup shows: its demo
 * account, the links it shows instead of mailing them). French is the reference — its files type every key — and `en` must say all of it
 * (`catalogs.test.ts`); the pseudo-locale is French, mirrored.
 * The design system's own words come in as the `ui` namespace.
 */

const fr = {
  site: siteCatalogs.fr,
  home: homeCatalogs.fr,
  recipe: recipeCatalogs.fr,
  cook: cookCatalogs.fr,
  map: mapCatalogs.fr,
  explore: exploreCatalogs.fr,
  encyclopedia: encyclopediaCatalogs.fr,
  search: searchCatalogs.fr,
  profile: profileCatalogs.fr,
  account: accountCatalogs.fr,
  labels: labelsCatalogs.fr,
  conversions: frConversions,
  shopping: frShopping,
  demo: frDemo,
};
export type SiteCatalogs = typeof fr;
export type SiteNamespace = keyof SiteCatalogs;

const en: SiteCatalogs = {
  site: siteCatalogs.en,
  home: homeCatalogs.en,
  recipe: recipeCatalogs.en,
  cook: cookCatalogs.en,
  map: mapCatalogs.en,
  explore: exploreCatalogs.en,
  encyclopedia: encyclopediaCatalogs.en,
  search: searchCatalogs.en,
  profile: profileCatalogs.en,
  account: accountCatalogs.en,
  labels: labelsCatalogs.en,
  conversions: enConversions,
  shopping: enShopping,
  demo: enDemo,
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
