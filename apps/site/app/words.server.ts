import { siteCatalogs } from "@atlas-gourmand/site/catalogs";
import { LANGS, type Lang } from "@atlas-gourmand/site/paths";
import { uiResources } from "@atlas-gourmand/ui/catalogs";
import type { Words } from "./i18n";

/*
 * The words a page is delivered with, read from the catalogs at build time. A `.server` module:
 * React Router refuses to let it reach the browser's bundle, so no catalog ever does — a page
 * carries its words in its HTML, a client navigation fetches them with the page's data.
 */

/** What every page says, in its language: the site's shared words and the design system's. */
export function wordsOf(lang: Lang): Words {
  return { site: siteCatalogs[lang], ui: uiResources[lang] };
}

/** The 404 page speaks both languages: each one's message. */
export function notFoundWords() {
  return Object.fromEntries(LANGS.map((lang) => [lang, siteCatalogs[lang].notFound])) as Record<
    Lang,
    (typeof siteCatalogs)[Lang]["notFound"]
  >;
}
