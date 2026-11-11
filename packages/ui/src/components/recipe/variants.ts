// Declinations — a recipe written as what it changes to its mother.

import type { Ingredient, IngredientGroup } from "./scaling";

/**
 * One change to a keyed list — steps by `id`, groups by `id`, a group's lines by `ref`:
 * - `{ replace: key, with: item }` swaps an item in place;
 * - `{ remove: key }` takes it out;
 * - `{ add: item, after?: key, before?: key }` inserts one (at the end without a place);
 * - `{ patch: key, set: changes }` merges fields into it, the rest kept.
 * A key the list doesn't have leaves it as it is: a mother rewritten since stays readable.
 */
export type ListPatch<T, P = Partial<T>> =
  | { replace: string; with: T }
  | { remove: string }
  | { add: T; after?: string; before?: string }
  | { patch: string; set: P };

/** A group's changes: its fields, and its lines as a list of changes of their own. */
export type GroupChanges = Partial<Omit<IngredientGroup, "items">> & {
  lines?: Array<ListPatch<Ingredient>>;
};

/** Applies changes to a keyed list, in order — each sees the list as the previous left it. */
export function patchList<T, P = Partial<T>>(
  list: readonly T[],
  ops: ReadonlyArray<ListPatch<T, P>>,
  keyOf: (item: T) => string,
  merge: (item: T, changes: P) => T = (item, changes) => ({ ...item, ...changes }),
): T[] {
  let out = [...list];
  for (const op of ops) {
    if ("replace" in op) out = out.map((it) => (keyOf(it) === op.replace ? op.with : it));
    else if ("remove" in op) out = out.filter((it) => keyOf(it) !== op.remove);
    else if ("patch" in op)
      out = out.map((it) => (keyOf(it) === op.patch ? merge(it, op.set) : it));
    else {
      const anchor = op.after ?? op.before;
      const at = anchor === undefined ? -1 : out.findIndex((it) => keyOf(it) === anchor);
      if (at < 0) out.push(op.add);
      else out.splice(op.after !== undefined ? at + 1 : at, 0, op.add);
    }
  }
  return out;
}

/** The mother's groups with a declination's changes — a whole group, or line by line. */
export function declineGroups(
  groups: readonly IngredientGroup[],
  ops: ReadonlyArray<ListPatch<IngredientGroup, GroupChanges>>,
): IngredientGroup[] {
  return patchList<IngredientGroup, GroupChanges>(
    groups,
    ops,
    (g) => g.id,
    (g, { lines, ...fields }) => ({
      ...g,
      ...fields,
      items: lines ? patchList(g.items, lines, (i) => i.ref) : g.items,
    }),
  );
}

/** What a declinable recipe has: groups of ingredients and steps keyed by id. */
export interface Declinable {
  ingredients: IngredientGroup[];
  steps: Array<{ id: string }>;
}

/**
 * A declination as written: any field of the recipe, replaced; its ingredients and its steps
 * either written out whole (an array of groups, of steps) or as changes to the mother's.
 * A declination close to its mother is three lines; a far one rewrites nearly everything.
 */
export type Declination<R extends Declinable> = Partial<Omit<R, "ingredients" | "steps">> & {
  ingredients?: R["ingredients"] | Array<ListPatch<IngredientGroup, GroupChanges>>;
  steps?: R["steps"] | Array<ListPatch<R["steps"][number]>>;
};

function isOps(list: readonly object[]): boolean {
  return list.some((it) => "replace" in it || "remove" in it || "add" in it || "patch" in it);
}

/**
 * The declination read whole: everything the mother has, but what it rewrites. Fields are
 * replaced as they stand; ingredients and steps are patched when given as changes, replaced
 * when given whole.
 */
export function declineRecipe<R extends Declinable>(mother: R, declination: Declination<R>): R {
  const { ingredients, steps, ...fields } = declination;
  const out = { ...mother, ...fields } as R;
  if (ingredients)
    out.ingredients = isOps(ingredients)
      ? declineGroups(
          mother.ingredients,
          ingredients as Array<ListPatch<IngredientGroup, GroupChanges>>,
        )
      : (ingredients as IngredientGroup[]);
  if (steps)
    out.steps = (
      isOps(steps)
        ? patchList(mother.steps, steps as Array<ListPatch<R["steps"][number]>>, (s) => s.id)
        : steps
    ) as R["steps"];
  return out;
}
