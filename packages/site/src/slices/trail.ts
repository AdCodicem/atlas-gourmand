import type { Route } from "../paths";
import type { RecipeData } from "./recipe";

/** A step of a page's trail: where it leads — the page itself has none —, in the page's language. */
export interface TrailStep {
  label: string;
  /** The label's language, when it isn't the page's (a dish's own name) */
  lang?: string;
  route?: Route;
}

/**
 * A recipe page's trail: home, the steps the app puts between (the mockup's country, until a
 * country has its page), the dish. The breadcrumb shows it, the structured data say it.
 */
export function recipeTrail(data: RecipeData, between: readonly TrailStep[] = []): TrailStep[] {
  return [
    { label: data.home, route: { screen: "home" } },
    ...between,
    { label: data.card.title, lang: data.card.lang },
  ];
}
