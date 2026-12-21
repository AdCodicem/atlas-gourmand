import type { Route } from "../paths";
import type { EncyclopediaIndexData, SheetData } from "./encyclopedia";
import type { PlaceData } from "./places";
import type { RecipeData } from "./recipe";

/** A step of a page's trail: where it leads — the page itself has none —, in the page's language. */
export interface TrailStep {
  label: string;
  /** The label's language, when it isn't the page's (a dish's own name) */
  lang?: string;
  route?: Route;
}

/**
 * A recipe page's trail: home, the steps the app puts between (`recipeBetween`: Explorer and the
 * places that have a page), the dish. The breadcrumb shows it, the structured data say it.
 */
export function recipeTrail(data: RecipeData, between: readonly TrailStep[] = []): TrailStep[] {
  return [
    { label: data.home, route: { screen: "home" } },
    ...between,
    { label: data.card.title, lang: data.card.lang },
  ];
}

/**
 * A sheet's trail: home, the sheet's tab, the sheet — the encyclopedia itself is no page, so the
 * tab stands for it.
 */
export function sheetTrail(data: SheetData): TrailStep[] {
  return [
    { label: data.home, route: { screen: "home" } },
    { label: data.tabName, route: { screen: "encyclopedia", view: { tab: data.tab } } },
    { label: data.sheet.name, lang: "lang" in data.sheet ? data.sheet.lang : undefined },
  ];
}

/** A tab's trail, as its structured data say it: home, the tab. */
export function indexTrail(data: EncyclopediaIndexData): TrailStep[] {
  return [{ label: data.home, route: { screen: "home" } }, { label: data.tabName }];
}

/**
 * A place's trail: home, the explore page, its country, its region, its department — every step a
 * page of its own, the place itself last. A recipe's trail runs the same way through the places
 * that have a page.
 */
export function placeTrail(data: PlaceData): TrailStep[] {
  return [
    { label: data.home, route: { screen: "home" } },
    { label: data.explore, route: { screen: "explore" } },
    ...data.path.map((step, i, all): TrailStep =>
      i === all.length - 1
        ? { label: step.name }
        : { label: step.name, route: { screen: "place", id: step.id } },
    ),
  ];
}

/**
 * The steps of a recipe's trail between home and the dish, as a place page's own trail runs: the
 * explore page, then its country, its region and its department where each has a page of its own
 * (`hasPage`: the site's, those holding a published recipe) — « Accueil › Explorer › France ›
 * Hauts-de-France › Nord › Flamiche au maroilles », « Accueil › Explorer › Laab ngua ». No step
 * names a place without a page: its name would lead elsewhere.
 */
export function recipeBetween(data: RecipeData, hasPage: (place: string) => boolean): TrailStep[] {
  return [
    { label: data.explore, route: { screen: "explore" } },
    ...data.places
      .filter((place) => hasPage(place.id))
      .map((place): TrailStep => ({ label: place.name, route: { screen: "place", id: place.id } })),
  ];
}
