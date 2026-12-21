import type { SlugTable } from "../paths";
import { recipeStructures } from "./data";
import { ingredientSheetStructures } from "./encyclopedia/ingredients";
import { techniqueSheetStructures } from "./encyclopedia/techniques";
import { utensilSheetStructures } from "./encyclopedia/utensils";
import { DETAILED_COUNTRIES } from "./subdivisions";
import { labelStructures } from "./labels";

/**
 * The content's slugs, by kind — the recipes, the luggage labels and the encyclopedia's sheets:
 * what the address table (`@atlas-gourmand/site/paths`) writes their pages' addresses with — and
 * the detailed countries' places, each nested under the one above it (ADR 0016).
 */
export const CONTENT_SLUGS: SlugTable = {
  recipe: recipeStructures,
  label: labelStructures,
  ingredients: ingredientSheetStructures.map((i) => ({ id: i.ref, slugs: i.slugs })),
  utensils: utensilSheetStructures,
  gestures: techniqueSheetStructures,
  place: Object.entries(DETAILED_COUNTRIES).flatMap(([cc, country]) => [
    { id: cc, slugs: country.slugs },
    ...country.subdivisions.map((s) => ({ id: s.id, slugs: s.slugs, parent: s.parent ?? cc })),
  ]),
};
