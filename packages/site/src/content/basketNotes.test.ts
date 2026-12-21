import { addToBasket, dressBasket } from "@atlas-gourmand/ui";
import { describe, expect, it } from "vitest";
import { basketNotes, noteKey, withNoteKeys } from "./basketNotes";
import { contentOf } from "./contentOf";

const fr = contentOf("fr");
const en = contentOf("en");

/** Every recipe line that writes a buying criterion, with its recipe and group. */
const criteria = Object.entries(fr.recipePages).flatMap(([recipe, page]) =>
  (page?.ingredients ?? []).flatMap((group) =>
    group.items.filter((line) => line.note).map((line) => ({ recipe, group, line })),
  ),
);

describe("basket notes", () => {
  it("finds criteria to key in the content", () => {
    expect(criteria.length).toBeGreaterThan(0);
  });

  it("keys a poured line by where its criterion is written, and reads it in each language", () => {
    for (const { recipe, group, line } of criteria) {
      const [keyed] = withNoteKeys(recipe, fr.recipePages[recipe]!.ingredients, [line]);
      const key = noteKey(recipe, group.id, line.ref);
      expect(keyed?.noteKey).toBe(key);
      expect(basketNotes(fr.recipePages)(key)).toBe(line.note);
      const enLine = en.recipePages[recipe]!.ingredients.find((g) => g.id === group.id)!.items.find(
        (l) => l.ref === line.ref,
      )!;
      expect(basketNotes(en.recipePages)(key)).toBe(enLine.note);
    }
  });

  it("keeps the words out of the journal and dresses them on read", () => {
    const { recipe, line } = criteria[0]!;
    const items = withNoteKeys(recipe, fr.recipePages[recipe]!.ingredients, [line]);
    const basket = addToBasket([], items, { pantry: fr.pantry, servings: 1, baseServings: 1 });
    expect(JSON.stringify(basket)).not.toContain(line.note!);
    const [dressed] = dressBasket(basket, fr.pantry, basketNotes(fr.recipePages));
    expect(dressed?.notes).toEqual([line.note]);
    expect(dressed?.name).toBe(fr.pantry[line.ref]?.name);
  });

  it("reads nothing for a key whose recipe, group or line is gone, and the extra keys first", () => {
    const notes = basketNotes(fr.recipePages, { "demo:start:lime": "bien mûr" });
    expect(notes("gone:broth:lime")).toBeUndefined();
    expect(notes("pho-bo:gone:lime")).toBeUndefined();
    expect(notes("demo:start:lime")).toBe("bien mûr");
  });

  it("leaves a line without a criterion unkeyed", () => {
    const [plain] = withNoteKeys("pho-bo", fr.recipePages["pho-bo"]!.ingredients, [
      { ref: "water", qty: 1 },
    ]);
    expect(plain?.noteKey).toBeUndefined();
  });
});
