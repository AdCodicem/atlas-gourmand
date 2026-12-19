import {
  choiceSwaps,
  defaultChoice,
  dietChoice,
  dietsMet,
  selectIngredients,
  type DietConflict,
  type Ingredient,
  type IngredientAlternative,
  type IngredientChoice,
  type Pantry,
} from "@atlas-gourmand/ui";
import type { PageEquipment, PageStep, PageTechnique, RecipePage } from "./recipePages";

/*
 * The reader's choice, followed into a recipe's page — pure logic over a page already dressed in
 * one language, with no word of its own: the recipe screen and the cooking mode import it without
 * bringing the content (`recipePages.ts`, which holds every page in every language) into the
 * bundle that runs in the browser.
 */

/** « [[ref|texte]] » and « {{ref|texte}} » — the two marks a step's text can carry. */
const CITE = /\[\[([a-z0-9:-]+)\|([^\]]+)\]\]/g;
const CLAUSE = /\{\{([a-z0-9-]+)\|((?:[^{}])+?)\}\}/g;

/**
 * A step's text as the reader's choice has it: a clause on a removed optional goes, a mark on a
 * replaced ingredient cites the alternative — in its own words when it gives them (`rewrites`,
 * keyed by the mark's words in the text's language), by its name otherwise: the one the recipe
 * gives it, else the catalog's (`catalog`, the pantry in the text's language). The marks stay marks:
 * `linked`/`plain` read them after.
 */
function adaptText(
  text: string,
  swaps: Record<string, IngredientAlternative | null>,
  catalog: Pantry,
): string {
  return text
    .replace(CLAUSE, (_whole, ref: string, words: string) => (swaps[ref] === null ? "" : words))
    .replace(CITE, (_whole, key: string, words: string) => {
      // « group:ref » cites one line of a ref that sits in two groups; the page reads the ref.
      const ref = key.includes(":") ? key.slice(key.indexOf(":") + 1) : key;
      const alt = swaps[key];
      if (!alt) return `[[${ref}|${words}]]`;
      const said = alt.rewrites?.[words] ?? alt.name ?? catalog[alt.ref]?.name ?? alt.ref;
      return `[[${alt.ref}|${said}]]`;
    });
}

/** Everything the page shows that follows the reader's choice. */
export interface AdaptedRecipe {
  choice: IngredientChoice;
  /** The lines kept, named, alternatives substituted — for the basket and the cooking mode */
  picked: Array<Ingredient & { name: string }>;
  swaps: Record<string, IngredientAlternative | null>;
  /** The steps that still hold, their texts adapted, what they use followed to the alternatives */
  steps: PageStep[];
  equipment: PageEquipment[];
  techniques: PageTechnique[];
  /** The diets (among those offered) the reader's selection meets and the recipe as written doesn't */
  newlyMet: string[];
}

/** The diets a page may say the reader's selection now meets. */
export const SHOWN_DIETS = ["no-fish", "vegetarian", "vegan", "no-pork", "no-gluten"] as const;

/**
 * The page as the reader's choice has it. Language-free: the page brings its language's words
 * (and its alternatives' `rewrites`), `catalog` names the lines in that same language.
 */
export function adaptRecipe(
  page: Pick<RecipePage, "ingredients" | "steps" | "equipment" | "techniques">,
  choice: IngredientChoice,
  catalog: Pantry,
): AdaptedRecipe {
  const swaps = choiceSwaps(page.ingredients, choice);
  const kept = (needs?: string[]) => !needs?.some((ref) => swaps[ref] === null);
  // What a step uses, followed to the alternatives — « group:ref » keeps its group.
  const follow = (key: string) => {
    const s = swaps[key];
    if (s === null) return [];
    if (!s) return [key];
    return [key.includes(":") ? `${key.slice(0, key.indexOf(":"))}:${s.ref}` : s.ref];
  };
  const picked = selectIngredients(page.ingredients, choice, catalog);
  const asWritten = selectIngredients(page.ingredients, defaultChoice(page.ingredients), catalog);
  const before = new Set(dietsMet(asWritten, SHOWN_DIETS, catalog));
  return {
    choice,
    picked,
    swaps,
    steps: page.steps
      .filter((st) => kept(st.needs))
      .map((st) => ({
        ...st,
        body: adaptText(st.body, swaps, catalog),
        cook: { ...st.cook, uses: st.cook.uses.flatMap(follow) },
      })),
    equipment: page.equipment.filter((e) => kept(e.needs)),
    techniques: page.techniques.filter((t) => kept(t.needs)),
    newlyMet: dietsMet(picked, SHOWN_DIETS, catalog).filter((d) => !before.has(d)),
  };
}

/**
 * The choice a page opens with: the one the reader left on it, or else the recipe as written
 * adapted to the diets of their profile. `adapted` lists what the diets changed, `conflicts`
 * what they couldn't — named from `catalog`.
 */
export function openingChoice(
  page: Pick<RecipePage, "ingredients">,
  diets: readonly string[],
  stored: IngredientChoice | undefined,
  catalog: Pantry,
): { choice: IngredientChoice; conflicts: DietConflict[] } {
  const base = stored ?? defaultChoice(page.ingredients);
  const adapted = dietChoice(page.ingredients, diets, catalog, base);
  return stored ? { choice: stored, conflicts: adapted.conflicts } : adapted;
}
