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
import type { Lang } from "./paths";
import type { SiteCatalog } from "./i18n";

/*
 * The site's words: the `site` namespace — what every page shares: the header, the footer, the
 * titles, the previews — and one namespace per screen this package draws (`home`, `recipe`,
 * `cook`, `encyclopedia`). French is the reference and types every key; English must say all of it.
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

export type { SiteCatalog };
