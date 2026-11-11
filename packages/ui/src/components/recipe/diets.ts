// Diets — what a reader declares once and every recipe follows.

import {
  asGroups,
  hydrateIngredient,
  lineKey,
  resolveIngredient,
  type Ingredient,
  type IngredientChoice,
  type IngredientGroup,
  type Pantry,
} from "./scaling";

/** The diets, among those asked, that this foodstuff breaks (its catalog `breaks`). */
export function brokenDiets(ref: string, diets: readonly string[], pantry: Pantry): string[] {
  const breaks = pantry[ref]?.breaks ?? [];
  return diets.filter((d) => breaks.includes(d));
}

/** A line that still breaks a diet once every alternative has had its chance. */
export interface DietConflict {
  /** The line's key (`lineKey`) */
  key: string;
  ref: string;
  /** Its name, filled in from the catalog */
  name: string;
  /** The diets it breaks, among those asked */
  diets: string[];
}

/**
 * A choice adapted to diets: every line whose foodstuff breaks one takes its first alternative
 * that breaks none — the recipe's own order is the journal's preference. An optional line with
 * no such alternative is removed, an optional group whose lines can't all be saved goes as one.
 * What no alternative can save is reported in `conflicts`: the page says so, and may point to
 * a declination that suits. Starts from `base` (what the reader had chosen), so a choice
 * that already meets the diets is kept as it is.
 */
export function dietChoice(
  list: Ingredient[] | IngredientGroup[],
  diets: readonly string[],
  pantry: Pantry,
  base: IngredientChoice = { picks: {}, off: {}, groupsOff: {} },
): { choice: IngredientChoice; conflicts: DietConflict[] } {
  const choice: IngredientChoice = {
    picks: { ...base.picks },
    off: { ...base.off },
    groupsOff: { ...base.groupsOff },
  };
  const conflicts: DietConflict[] = [];
  if (diets.length === 0) return { choice, conflicts };
  for (const g of asGroups(list)) {
    if (g.optional && choice.groupsOff[g.id]) continue;
    const lost: DietConflict[] = [];
    for (const ing of g.items) {
      const k = lineKey(g.id, ing.ref);
      if (ing.optional && choice.off[k]) continue;
      const current = resolveIngredient(ing, choice.picks[k] ?? 0);
      if (brokenDiets(current.ref, diets, pantry).length === 0) continue;
      // The recipe's own first, then its alternatives in their order.
      const options = [ing.ref, ...(ing.alternatives ?? []).map((a) => a.ref)];
      const fits = options.findIndex((ref) => brokenDiets(ref, diets, pantry).length === 0);
      if (fits >= 0) choice.picks[k] = fits;
      else if (ing.optional) choice.off[k] = true;
      else
        lost.push({
          key: k,
          ref: ing.ref,
          name: hydrateIngredient(ing, pantry).name,
          diets: brokenDiets(ing.ref, diets, pantry),
        });
    }
    if (lost.length > 0 && g.optional) choice.groupsOff[g.id] = true;
    else conflicts.push(...lost);
  }
  return { choice, conflicts };
}

/** The diets, among those given, that every one of these lines meets. */
export function dietsMet(
  items: Array<Pick<Ingredient, "ref">>,
  diets: readonly string[],
  pantry: Pantry,
): string[] {
  return diets.filter((d) => items.every((i) => !(pantry[i.ref]?.breaks ?? []).includes(d)));
}
