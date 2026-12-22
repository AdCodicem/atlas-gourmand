import fr from "./locales/fr/site.json";
import en from "./locales/en/site.json";
import frHome from "./locales/fr/home.json";
import enHome from "./locales/en/home.json";
import frRecipe from "./locales/fr/recipe.json";
import enRecipe from "./locales/en/recipe.json";
import frCook from "./locales/fr/cook.json";
import enCook from "./locales/en/cook.json";
import frEncyclopedia from "./locales/fr/encyclopedia.json";
import enEncyclopedia from "./locales/en/encyclopedia.json";
import frMap from "./locales/fr/map.json";
import enMap from "./locales/en/map.json";
import frExplore from "./locales/fr/explore.json";
import enExplore from "./locales/en/explore.json";
import frSearch from "./locales/fr/search.json";
import enSearch from "./locales/en/search.json";
import frProfile from "./locales/fr/profile.json";
import enProfile from "./locales/en/profile.json";
import frAccount from "./locales/fr/account.json";
import enAccount from "./locales/en/account.json";
import frLabels from "./locales/fr/labels.json";
import enLabels from "./locales/en/labels.json";
import frShopping from "./locales/fr/shopping.json";
import enShopping from "./locales/en/shopping.json";
import frConversions from "./locales/fr/conversions.json";
import enConversions from "./locales/en/conversions.json";
import type { Lang } from "./paths";
import type { SiteCatalog } from "./i18n";

/*
 * The site's words: the `site` namespace — what every page shares: the header, the footer, the
 * titles, the previews, the header's search, the journal's menu, the banners and the label toast — and one namespace per screen this package draws
 * (`home`, `recipe`, `cook`, `encyclopedia`, `map`, `explore`, `search`, `profile`, `account`,
 * `labels`, `shopping`, `conversions`). French is the reference and types every key; English must say all of it.
 *
 * An entry of its own, apart from the components: whoever renders the pages decides how the words
 * travel. The mockup bundles them; the real site reads them at build time and hands each page
 * its language's words with its HTML — the `site` namespace and its screen's —, so no catalog
 * reaches the browser's bundle.
 */
export const siteCatalogs: Readonly<Record<Lang, SiteCatalog>> = {
  fr,
  en: en satisfies SiteCatalog,
};

/** The home page's namespace, `home`. */
export type HomeCatalog = typeof frHome;
export const homeCatalogs: Readonly<Record<Lang, HomeCatalog>> = {
  fr: frHome,
  en: enHome satisfies HomeCatalog,
};

/** A recipe page's namespace, `recipe`. */
export type RecipeCatalog = typeof frRecipe;
export const recipeCatalogs: Readonly<Record<Lang, RecipeCatalog>> = {
  fr: frRecipe,
  en: enRecipe satisfies RecipeCatalog,
};

/** The cooking mode's namespace, `cook`. */
export type CookCatalog = typeof frCook;
export const cookCatalogs: Readonly<Record<Lang, CookCatalog>> = {
  fr: frCook,
  en: enCook satisfies CookCatalog,
};

/** The encyclopedia's namespace, `encyclopedia`: its index and its sheets. */
export type EncyclopediaCatalog = typeof frEncyclopedia;
export const encyclopediaCatalogs: Readonly<Record<Lang, EncyclopediaCatalog>> = {
  fr: frEncyclopedia,
  en: enEncyclopedia satisfies EncyclopediaCatalog,
};

/** The map's namespace, `map`. */
export type MapCatalog = typeof frMap;
export const mapCatalogs: Readonly<Record<Lang, MapCatalog>> = {
  fr: frMap,
  en: enMap satisfies MapCatalog,
};

/** The explore page's and the places' namespace, `explore`. */
export type ExploreCatalog = typeof frExplore;
export const exploreCatalogs: Readonly<Record<Lang, ExploreCatalog>> = {
  fr: frExplore,
  en: enExplore satisfies ExploreCatalog,
};

/** The search page's namespace, `search` — the header's field speaks `site`. */
export type SearchCatalog = typeof frSearch;
export const searchCatalogs: Readonly<Record<Lang, SearchCatalog>> = {
  fr: frSearch,
  en: enSearch satisfies SearchCatalog,
};

/** The journal's page's and the preferences' namespace, `profile`. */
export type ProfileCatalog = typeof frProfile;
export const profileCatalogs: Readonly<Record<Lang, ProfileCatalog>> = {
  fr: frProfile,
  en: enProfile satisfies ProfileCatalog,
};

/** The account's namespace, `account`: « Ton compte » and the sign-in pages. */
export type AccountCatalog = typeof frAccount;
export const accountCatalogs: Readonly<Record<Lang, AccountCatalog>> = {
  fr: frAccount,
  en: enAccount satisfies AccountCatalog,
};

/** The labels' pages' namespace, `labels` — each label's own words are the content's. */
export type LabelsCatalog = typeof frLabels;
export const labelsCatalogs: Readonly<Record<Lang, LabelsCatalog>> = {
  fr: frLabels,
  en: enLabels satisfies LabelsCatalog,
};

/** The shopping page's namespace, `shopping` — the header's drawer speaks `site`. */
export type ShoppingCatalog = typeof frShopping;
export const shoppingCatalogs: Readonly<Record<Lang, ShoppingCatalog>> = {
  fr: frShopping,
  en: enShopping satisfies ShoppingCatalog,
};

/** The conversions page's namespace, `conversions`. */
export type ConversionsCatalog = typeof frConversions;
export const conversionsCatalogs: Readonly<Record<Lang, ConversionsCatalog>> = {
  fr: frConversions,
  en: enConversions satisfies ConversionsCatalog,
};

export type { SiteCatalog };
