/*
 * `@atlas-gourmand/site/content` — the journal's content and what is read from it, without a
 * component: no React, no CSS. The real site reads it at build time, in its routes' loaders (a
 * `.server` module), and hands each page its slice; the mockup bundles it whole (ADR 0013).
 *
 * The content is one structure per area (`data.ts`, `recipePages.ts`, `encyclopediaData.ts` and
 * `encyclopedia/`, `searchModel.ts`) and one text module per language (`fr/`, `en/`), dressed
 * together by `contentOf(locale)`. A page's slice (`homeData`, `recipeData`, `cookData`, `sheetData`,
 * `mapData`, `exploreData`, `placeData`, `searchData`, `journalPageData`, `labelData`…) is what
 * one page shows of it, in one language, as plain data; its structured data are written from it.
 */

// ---- The content, whole --------------------------------------------------------------------
export { contentOf, TEXTS, type SiteContent } from "./contentOf";
export * from "./data";
export * from "./recipePages";
export * from "./encyclopediaData";
export * from "./searchModel";
export { interpolate, type SearchContent, type SearchWords } from "./searchTexts";
export * from "./origins";
export * from "./subdivisions";
export * from "./dishSketches";
export * from "./responsiveImage";
export * from "./labels";
export type { Label, LabelText, LabelTexts } from "./labelTexts";

// ---- What is read from it --------------------------------------------------------------------
export * from "./adapt";
export * from "./marks";
export * from "./slugs";
export * from "./basketNotes";
export { startingNoteKey } from "./dataTexts";

// ---- A page's slice, and its structured data --------------------------------------------------
export * from "../slices/recipe";
export * from "../slices/home";
export * from "../slices/peeks";
export * from "../slices/encyclopedia";
export * from "../slices/places";
export * from "../slices/search";
export * from "../slices/journal";
export * from "../slices/shopping";
export * from "../slices/conversions";
export type { SearchData, SearchPlaces, SearchRecipe, SearchSheet } from "../search/engine";
export * from "../slices/trail";
export * from "../slices/structuredData";
export * from "../slices/scripts";
