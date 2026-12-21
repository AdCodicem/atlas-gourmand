import type { Ingredient, IngredientGroup } from "@atlas-gourmand/ui";

/*
 * Where a basket line's buying criterion is written (M07, #196): the journal keeps the key of the
 * recipe line that brought one, `<recipe>:<group>:<ref>`, never its words. Apart from the content,
 * so a page's script keys what it pours without carrying the content (`basketNotes` dresses the
 * keys, in `./content`).
 */

/** A recipe line's key: where its buying criterion is written. */
export const noteKey = (recipe: string, group: string, ref: string) => `${recipe}:${group}:${ref}`;

/**
 * The lines a recipe pours into the basket, each keyed by where its criterion is written: the
 * group that holds it — or the alternative taken —, the first one when a ref sits in two groups.
 * A line without a criterion carries no key.
 */
export function withNoteKeys(
  recipe: string,
  groups: readonly IngredientGroup[],
  items: readonly Ingredient[],
): Ingredient[] {
  return items.map((item) => {
    if (!item.note) return item;
    const group = groups.find((g) =>
      g.items.some((l) => l.ref === item.ref || l.alternatives?.some((a) => a.ref === item.ref)),
    );
    return group ? { ...item, noteKey: noteKey(recipe, group.id, item.ref) } : item;
  });
}
