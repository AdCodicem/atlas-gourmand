import type { SlugTable } from "../paths";
import { recipeStructures } from "./data";
import { ingredientSheetStructures } from "./encyclopedia/ingredients";
import { techniqueSheetStructures } from "./encyclopedia/techniques";
import { utensilSheetStructures } from "./encyclopedia/utensils";

/**
 * The content's slugs, by kind — the recipes and the encyclopedia's sheets: what the address
 * table (`@atlas-gourmand/site/paths`) writes their pages' addresses with. The labels' are the
 * mockup's, which adds them.
 */
export const CONTENT_SLUGS: SlugTable = {
  recipe: recipeStructures,
  ingredients: ingredientSheetStructures.map((i) => ({ id: i.ref, slugs: i.slugs })),
  utensils: utensilSheetStructures,
  gestures: techniqueSheetStructures,
};
