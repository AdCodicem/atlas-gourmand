import type { Ingredient, IngredientGroup } from "@atlas-gourmand/ui";

/*
 * The basket's buying criteria by where they are written (M07, #196): the journal keeps the key of
 * the recipe line that brought one, `<recipe>:<group>:<ref>`, never its words, and a page dresses
 * the key in its language. The same key in every language, since the recipe, the group and the ref
 * are ids.
 */

/** A recipe line's key: where its buying criterion is written. */
export const noteKey = (recipe: string, group: string, ref: string) => `${recipe}:${group}:${ref}`;

/** A recipe's groups: the lines it pours, and their alternatives. */
interface Pages {
  [recipe: string]: { ingredients: IngredientGroup[] } | undefined;
}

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

/**
 * What a key reads in the content's language: the criterion of the line (or of the alternative)
 * it names, `extra` for the keys of something that isn't a recipe (the mockup's starting basket).
 * A key whose recipe, group or line is gone reads nothing.
 */
export function basketNotes(
  pages: Pages,
  extra: Record<string, string> = {},
): (key: string) => string | undefined {
  return (key) => {
    if (key in extra) return extra[key];
    const [recipe, group, ref] = key.split(":");
    const items = pages[recipe ?? ""]?.ingredients.find((g) => g.id === group)?.items ?? [];
    for (const line of items) {
      if (line.ref === ref) return line.note;
      const alt = line.alternatives?.find((a) => a.ref === ref);
      if (alt) return alt.note;
    }
    return undefined;
  };
}

/**
 * Every buying criterion the recipes write, by key — what a page carries to dress a basket without
 * the recipes themselves (the shopping page's slice). Read with `basketNotes({}, table)`.
 */
export function basketNoteTable(pages: Pages): Record<string, string> {
  const table: Record<string, string> = {};
  for (const [recipe, page] of Object.entries(pages))
    for (const group of page?.ingredients ?? [])
      for (const line of group.items)
        for (const it of [line, ...(line.alternatives ?? [])]) {
          const key = noteKey(recipe, group.id, it.ref);
          if (it.note && !(key in table)) table[key] = it.note;
        }
  return table;
}
