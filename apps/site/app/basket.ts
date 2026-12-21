import {
  addToBasket,
  removeFromBasket,
  type Batch,
  type Ingredient,
  type IngredientGroup,
  type Pantry,
} from "@atlas-gourmand/ui";
import { isoDate, withNoteKeys } from "@atlas-gourmand/site";
import { currentJournal, writeJournal } from "./journal";

/*
 * The shopping basket, as the site writes it (M07): every change one `basket` write of the journal
 * in force — the device's, or the account's through its outbox (`journal.ts`). What is poured sums
 * with what was there (`addToBasket`); the journal keeps refs, amounts and the keys of the lines
 * that wrote a criterion, never a word (#196).
 */

/** What pouring a recipe takes from its slice: its foodstuffs and its preparations' batches. */
export interface RecipePour {
  /** The recipe's groups — where each line's criterion is written */
  groups: readonly IngredientGroup[];
  /** Its foodstuffs: what is never bought leaves no line */
  pantry: Pantry;
  /** Its preparations' batches, poured in their place */
  batches: Record<string, Batch>;
  servings: number;
  baseServings: number;
}

/** The basket and its checks, written as one change. */
function write(basket: ReturnType<typeof currentJournal>["basket"], checked: string[]) {
  writeJournal({ kind: "basket", basket, checked });
}

/**
 * Pours the lines a recipe's reader kept into the basket, at the servings shown — a preparation by
 * whole batches —, and records it in the history (`filled`, and `preparation` when a batch went in).
 */
export function pourRecipe(recipe: string, items: readonly Ingredient[], pour: RecipePour): void {
  const j = currentJournal();
  const basket = addToBasket(j.basket, withNoteKeys(recipe, pour.groups, items), {
    pantry: pour.pantry,
    servings: pour.servings,
    baseServings: pour.baseServings,
    preparations: pour.batches,
  });
  write(basket, j.checked);
  const date = isoDate();
  const batch = items.some((it) => pour.batches[it.ref]);
  writeJournal({
    kind: "history",
    history: { filled: [{ recipe, date }], ...(batch && { preparation: { recipe, date } }) },
  });
}

/** Pours lines picked by hand — a sheet's form —, at servings 1/1. It records nothing. */
export function pourItems(items: Ingredient[]): void {
  const j = currentJournal();
  write(addToBasket(j.basket, items, { servings: 1, baseServings: 1 }), j.checked);
}

/** The basket's checked lines. */
export function checkLines(checked: string[]): void {
  write(currentJournal().basket, checked);
}

/** One line taken out of the basket, and out of the checks. */
export function removeLine(ref: string): void {
  const j = currentJournal();
  write(
    removeFromBasket(j.basket, ref),
    j.checked.filter((r) => r !== ref),
  );
}

/** The whole basket emptied. */
export function clearBasket(): void {
  write([], []);
}
