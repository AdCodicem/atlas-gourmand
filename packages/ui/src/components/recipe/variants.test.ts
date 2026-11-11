import { describe, expect, it } from "vitest";
import { declineGroups, declineRecipe, patchList, type Declination } from "./variants";
import type { IngredientGroup } from "./scaling";

const key = (s: { id: string }) => s.id;

describe("patchList", () => {
  const list = [{ id: "a" }, { id: "b", v: 1 }, { id: "c" }];

  it("replaces, removes, patches and adds, in order", () => {
    expect(
      patchList<{ id: string; v?: number }>(
        list,
        [
          { replace: "a", with: { id: "a2" } },
          { remove: "c" },
          { patch: "b", set: { v: 2 } },
          { add: { id: "z" } },
          { add: { id: "x" }, after: "a2" },
          { add: { id: "y" }, before: "b" },
        ],
        key,
      ),
    ).toEqual([{ id: "a2" }, { id: "x" }, { id: "y" }, { id: "b", v: 2 }, { id: "z" }]);
  });

  it("leaves the list as it is for a key it doesn't have, and never mutates it", () => {
    const out = patchList(list, [{ remove: "nope" }, { patch: "nope", set: {} }], key);
    expect(out).toEqual(list);
    expect(out).not.toBe(list);
  });

  it("adds at the end when the anchor is missing", () => {
    expect(patchList(list, [{ add: { id: "z" }, after: "nope" }], key).at(-1)).toEqual({ id: "z" });
  });
});

const broth: IngredientGroup = {
  id: "broth",
  title: "Pour le bouillon",
  items: [
    { ref: "marrow-bone", qty: 1500, unit: "g" },
    { ref: "ginger", qty: 60, unit: "g" },
    { ref: "black-cardamom", qty: 1 },
  ],
};
const garnish: IngredientGroup = {
  id: "garnish",
  title: "Pour le service",
  items: [{ ref: "lime", qty: 2 }],
};

describe("declineGroups", () => {
  it("changes a group line by line, its fields merged", () => {
    const [b] = declineGroups(
      [broth, garnish],
      [
        {
          patch: "broth",
          set: {
            note: "Une heure et demie suffit.",
            lines: [
              { replace: "marrow-bone", with: { ref: "whole-chicken", qty: 1 } },
              { patch: "ginger", set: { qty: 100 } },
              { remove: "black-cardamom" },
            ],
          },
        },
      ],
    );
    expect(b.title).toBe("Pour le bouillon");
    expect(b.note).toBe("Une heure et demie suffit.");
    expect(b.items).toEqual([
      { ref: "whole-chicken", qty: 1 },
      { ref: "ginger", qty: 100, unit: "g" },
    ]);
    expect(broth.items).toHaveLength(3);
  });
});

interface Page {
  id: string;
  title: string;
  story: string;
  ingredients: IngredientGroup[];
  steps: Array<{ id: string; title: string }>;
}

const mother: Page = {
  id: "pho-bo",
  title: "Phở bò",
  story: "Rue Bát Đàn…",
  ingredients: [broth, garnish],
  steps: [
    { id: "broth", title: "Le bouillon" },
    { id: "bowls", title: "Les bols" },
  ],
};

describe("declineRecipe", () => {
  it("inherits everything a near declination doesn't rewrite", () => {
    const d: Declination<Page> = {
      id: "pho-ga",
      title: "Phở gà",
      ingredients: [{ patch: "broth", set: { lines: [{ remove: "black-cardamom" }] } }],
      steps: [{ patch: "broth", set: { title: "Le bouillon de poule" } }],
    };
    const ga = declineRecipe(mother, d);
    expect(ga.title).toBe("Phở gà");
    expect(ga.story).toBe("Rue Bát Đàn…");
    expect(ga.ingredients[1]).toBe(garnish);
    expect(ga.ingredients[0].items.map((i) => i.ref)).toEqual(["marrow-bone", "ginger"]);
    expect(ga.steps).toEqual([
      { id: "broth", title: "Le bouillon de poule" },
      { id: "bowls", title: "Les bols" },
    ]);
  });

  it("takes whole lists from a far declination", () => {
    const cuon = declineRecipe(mother, {
      id: "pho-cuon",
      story: "Sur l'île de Ngũ Xã…",
      ingredients: [garnish],
      steps: [{ id: "roll", title: "Rouler" }],
    });
    expect(cuon.ingredients).toEqual([garnish]);
    expect(cuon.steps).toEqual([{ id: "roll", title: "Rouler" }]);
    expect(cuon.title).toBe("Phở bò");
  });
});
