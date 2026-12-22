import { useSyncExternalStore } from "react";
import {
  pourIntoBasket,
  removeFromBasket,
  type Batch,
  type Ingredient,
  type IngredientGroup,
  type Pantry,
  type StoreArrangement,
} from "@atlas-gourmand/ui";
import { isoDate, STORE_KINDS, withNoteKeys, type History } from "@atlas-gourmand/site";
import { currentJournal, recordHistory, writeJournal } from "./journal";

/*
 * The shopping basket, as the site writes it (M07): every change one `basket` write of the journal
 * in force — the device's, or the account's through its outbox (`journal.ts`). What is poured sums
 * with what was there, but onto a line already bought, which restarts from the pour and leaves the
 * checks (`pourIntoBasket`, #226); the journal keeps refs, amounts and the keys of the lines that
 * wrote a criterion, never a word (#196).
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
  const next = pourIntoBasket(j.basket, j.checked, withNoteKeys(recipe, pour.groups, items), {
    pantry: pour.pantry,
    servings: pour.servings,
    baseServings: pour.baseServings,
    preparations: pour.batches,
  });
  write(next.basket, next.checked);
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
  const next = pourIntoBasket(j.basket, j.checked, items, { servings: 1, baseServings: 1 });
  write(next.basket, next.checked);
}

/*
 * The store picked on the shopping page holds for the visit (#225): in memory, never in the
 * journal — the list opens in the preferences' store the next visit. The drawer's checks record
 * their history under it too.
 */
let visitStore: string | undefined;
const storeListeners = new Set<() => void>();

/** Picks the store the list is walked through, for the rest of the visit. */
export function pickStore(id: string): void {
  visitStore = id;
  storeListeners.forEach((l) => l());
}

/** The store picked this visit — none in the prerender, nor until one is picked. */
export function useVisitStore(): string | undefined {
  return useSyncExternalStore(
    (l) => {
      storeListeners.add(l);
      return () => storeListeners.delete(l);
    },
    () => visitStore,
    () => undefined,
  );
}

/**
 * The basket's checked lines, in `store` — the one picked this visit, else the preferences'.
 * The history records a list checked to its last line (`listsDone`, each time) and the first line
 * checked in a world grocery (`worldShop`), what « Liste bouclée » and « Épicerie du monde » read.
 */
export function checkLines(
  checked: string[],
  store = visitStore ?? currentJournal().prefs.store,
): void {
  const j = currentJournal();
  write(j.basket, checked);
  const full = (refs: readonly string[]) =>
    j.basket.length > 0 && j.basket.every((l) => refs.includes(l.ref));
  const more = checked.some((r) => !j.checked.includes(r));
  const date = isoDate();
  const step: Partial<History> = {};
  if (full(checked) && !full(j.checked)) step.listsDone = [{ store, date }];
  if (more && STORE_KINDS[store as keyof typeof STORE_KINDS] === "world")
    step.worldShop = { store, date };
  if (Object.keys(step).length) recordHistory(step);
}

/** A store's arrangement written back, the first one recorded (`arranged`, « À ta main »). */
export function arrangeStore(layout: StoreArrangement): void {
  writeJournal({ kind: "layout", store: layout.id, layout });
  recordHistory({ arranged: isoDate() });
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
