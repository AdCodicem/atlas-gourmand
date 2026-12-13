import fr from "./locales/fr/site.json";
import en from "./locales/en/site.json";
import type { Lang } from "./paths";
import type { SiteCatalog } from "./i18n";

/*
 * The `site` namespace — what every page shares: the header, the footer, the titles, the
 * previews. French is the reference and types every key; English must say all of it.
 *
 * An entry of its own, apart from the components: whoever renders the pages decides how the words
 * travel. The mockup bundles them; the real site reads them at build time and hands each page
 * its language's words with its HTML, so no catalog reaches the browser's bundle.
 */
export const siteCatalogs: Readonly<Record<Lang, SiteCatalog>> = {
  fr,
  en: en satisfies SiteCatalog,
};

export type { SiteCatalog };
