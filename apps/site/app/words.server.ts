import {
  accountCatalogs,
  conversionsCatalogs,
  cookCatalogs,
  encyclopediaCatalogs,
  exploreCatalogs,
  homeCatalogs,
  labelsCatalogs,
  mapCatalogs,
  profileCatalogs,
  recipeCatalogs,
  searchCatalogs,
  shoppingCatalogs,
  siteCatalogs,
} from "@atlas-gourmand/site/catalogs";
import { LANGS, langOfPath, type Lang } from "@atlas-gourmand/site/paths";
import { uiResources } from "@atlas-gourmand/ui/catalogs";
import type { Words } from "./i18n";
import enLegal from "./locales/en/legal.json";
import frLegal from "./locales/fr/legal.json";
import enPrivacy from "./locales/en/privacy.json";
import frPrivacy from "./locales/fr/privacy.json";

/*
 * The words a page is delivered with, read from the catalogs at build time. A `.server` module:
 * React Router refuses to let it reach the browser's bundle, so no catalog ever does — a page
 * carries its words in its HTML, a client navigation fetches them with the page's data.
 */

/**
 * The language of the page a loader runs for. The build runs it twice per page: for its HTML at
 * the page's address (`/en/map`), for its data at the same address ending in `.data`, which a
 * language's home writes in its first segment (`/en.data`): read without that suffix, or the
 * English home's data would carry the French words.
 */
export function langOfRequest(request: Request): Lang {
  return langOfPath(new URL(request.url).pathname.replace(/\.data$/, ""));
}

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

/** The legal notice's own words (the `legal` namespace), which only its page carries. */
export const legalCatalogs: Readonly<Record<Lang, typeof frLegal>> = { fr: frLegal, en: enLegal };

/**
 * A recipe page's own words (the `recipe` namespace), which only the recipes' pages carry, and the
 * profile's, which name its reader's diets and allergens once hydrated.
 */
export const recipeWords = (lang: Lang) => ({
  recipe: recipeCatalogs[lang],
  profile: profileCatalogs[lang],
});

/** The home's own words (the `home` namespace), which only the home carries. */
export const homeWords = (lang: Lang) => ({ home: homeCatalogs[lang] });

/**
 * The cooking mode's own words (the `cook` namespace), which only the cooking modes carry, and the
 * recipe's oven words, for a fan oven.
 */
export const cookWords = (lang: Lang) => ({
  cook: cookCatalogs[lang],
  recipe: recipeCatalogs[lang],
});

/** The encyclopedia's own words (the `encyclopedia` namespace), which only its tabs and sheets carry. */
export const encyclopediaWords = (lang: Lang) => ({ encyclopedia: encyclopediaCatalogs[lang] });

/**
 * A sheet's words: the encyclopedia's, the profile's, which name its reader's allergens once
 * hydrated, and the recipe's oven words its steps may write.
 */
export const sheetWords = (lang: Lang) => ({
  encyclopedia: encyclopediaCatalogs[lang],
  profile: profileCatalogs[lang],
  recipe: recipeCatalogs[lang],
});

/**
 * The search's own words (the `search` namespace), and the encyclopedia's, whose tiles it draws for
 * the sheets its words bring up — which only the search page carries.
 */
export const searchWords = (lang: Lang) => ({
  search: searchCatalogs[lang],
  encyclopedia: encyclopediaCatalogs[lang],
});

/** The map's own words, in a language. */
export const mapWords = (lang: Lang) => ({ map: mapCatalogs[lang] });

/** The conversions page's own words, in a language. */
export const conversionsWords = (lang: Lang) => ({ conversions: conversionsCatalogs[lang] });

/** The explore page's and the places' own words, in a language. */
export const exploreWords = (lang: Lang) => ({ explore: exploreCatalogs[lang] });

/** The privacy page's own words (the `privacy` namespace), which only its page carries. */
export const privacyCatalogs: Readonly<Record<Lang, typeof frPrivacy>> = {
  fr: frPrivacy,
  en: enPrivacy satisfies typeof frPrivacy,
};

/**
 * The journal's pages' own words — « Ton carnet », « Tes préférences », « Tes étiquettes » — and a
 * label's public page's: the `profile`, `account` (their tabs) and `labels` namespaces.
 */
export const journalWords = (lang: Lang) => ({
  profile: profileCatalogs[lang],
  account: accountCatalogs[lang],
  labels: labelsCatalogs[lang],
});

/** A label's public page's own words, the `labels` namespace. */
export const labelWords = (lang: Lang) => ({ labels: labelsCatalogs[lang] });

/** The shopping page's own words, the `shopping` namespace. */
export const shoppingWords = (lang: Lang) => ({ shopping: shoppingCatalogs[lang] });
