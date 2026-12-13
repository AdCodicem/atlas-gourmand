import frCore from "./i18n/locales/fr/core.json";
import frExplore from "./i18n/locales/fr/explore.json";
import frMap from "./i18n/locales/fr/map.json";
import frRecipe from "./i18n/locales/fr/recipe.json";
import frStamps from "./i18n/locales/fr/stamps.json";
import enCore from "./i18n/locales/en/core.json";
import enExplore from "./i18n/locales/en/explore.json";
import enMap from "./i18n/locales/en/map.json";
import enRecipe from "./i18n/locales/en/recipe.json";
import enStamps from "./i18n/locales/en/stamps.json";
import { registerUiCatalogs, type Locale, type UiCatalog } from "./i18n/i18n";
import { pseudoDeep, PSEUDO } from "./i18n/pseudo";

/*
 * `@atlas-gourmand/ui/catalogs` — the design system's words in every locale, handed over on
 * import: whoever imports this entry bundles them (the mockup, the tests). A site that delivers
 * each page's words with its HTML reads them here at build time only, and hands the page's
 * language over with `registerUiCatalogs`.
 */

const fr: UiCatalog = { ...frCore, ...frExplore, ...frMap, ...frRecipe, ...frStamps };
const en: UiCatalog = { ...enCore, ...enExplore, ...enMap, ...enRecipe, ...enStamps };

/** Every catalog of the design system, by locale — the pseudo-locale is derived from French. */
export const uiResources: Readonly<Record<Locale, UiCatalog>> = {
  fr,
  en,
  [PSEUDO]: pseudoDeep(fr),
};

registerUiCatalogs(uiResources);
