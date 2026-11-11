import { describe, expect, it } from "vitest";
import { brokenDiets, dietChoice, dietsMet } from "./diets";
import { selectIngredients, type IngredientGroup, type Pantry } from "./scaling";

const pantry: Pantry = {
  "fish-sauce": { name: "nuoc-mâm", aisle: "world", breaks: ["no-fish", "vegetarian"] },
  "soy-sauce": { name: "sauce soja claire", aisle: "sauces" },
  "beef-shank": { name: "gîte de bœuf", aisle: "meat", breaks: ["vegetarian"] },
  "dried-shrimp": { name: "crevettes séchées", aisle: "world", breaks: ["no-fish", "vegetarian"] },
  lime: { name: "citron vert", aisle: "produce" },
  "hoisin-sauce": { name: "sauce hoisin", aisle: "world" },
  "anchovy-paste": { name: "pâte d'anchois", aisle: "world", breaks: ["no-fish", "vegetarian"] },
};

const groups: IngredientGroup[] = [
  {
    id: "broth",
    title: "Pour le bouillon",
    items: [
      {
        ref: "fish-sauce",
        qty: 3,
        unit: "tbsp",
        alternatives: [{ ref: "soy-sauce", sense: "diet", label: "Sans poisson" }],
      },
      { ref: "beef-shank", qty: 300, unit: "g" },
    ],
  },
  {
    id: "garnish",
    title: "Pour le service",
    items: [
      { ref: "lime", qty: 2 },
      { ref: "dried-shrimp", qty: 20, unit: "g", optional: true },
    ],
  },
  {
    id: "sauce",
    title: "Pour la sauce",
    optional: true,
    items: [
      { ref: "hoisin-sauce", qty: 2, unit: "tbsp" },
      { ref: "anchovy-paste", qty: 1, unit: "tsp" },
    ],
  },
];

describe("brokenDiets", () => {
  it("reads the catalog's breaks, among the diets asked", () => {
    expect(brokenDiets("fish-sauce", ["no-fish", "vegan"], pantry)).toEqual(["no-fish"]);
    expect(brokenDiets("lime", ["no-fish"], pantry)).toEqual([]);
    expect(brokenDiets("unknown", ["no-fish"], pantry)).toEqual([]);
  });
});

describe("dietChoice", () => {
  it("picks the first alternative that breaks no diet", () => {
    const { choice, conflicts } = dietChoice(groups, ["no-fish"], pantry);
    expect(choice.picks["broth:fish-sauce"]).toBe(1);
    expect(conflicts).toEqual([]);
    const refs = selectIngredients(groups, choice, pantry).map((i) => i.ref);
    expect(refs).toContain("soy-sauce");
    expect(refs).not.toContain("fish-sauce");
  });

  it("removes an optional line no alternative saves, and an optional group as one", () => {
    const { choice } = dietChoice(groups, ["no-fish"], pantry);
    expect(choice.off["garnish:dried-shrimp"]).toBe(true);
    expect(choice.groupsOff.sauce).toBe(true);
  });

  it("reports what nothing saves, with the diets it breaks", () => {
    const { conflicts } = dietChoice(groups, ["vegetarian"], pantry);
    expect(conflicts).toEqual([
      { key: "broth:beef-shank", ref: "beef-shank", name: "gîte de bœuf", diets: ["vegetarian"] },
    ]);
  });

  it("keeps the reader's choice when it already meets the diet", () => {
    const base = { picks: {}, off: { "garnish:dried-shrimp": true }, groupsOff: {} };
    const { choice } = dietChoice(groups, [], pantry, base);
    expect(choice).toEqual(base);
    expect(choice).not.toBe(base);
  });
});

describe("dietsMet", () => {
  it("lists the diets every line meets", () => {
    expect(
      dietsMet([{ ref: "soy-sauce" }, { ref: "lime" }], ["no-fish", "vegetarian"], pantry),
    ).toEqual(["no-fish", "vegetarian"]);
    expect(
      dietsMet([{ ref: "soy-sauce" }, { ref: "beef-shank" }], ["no-fish", "vegetarian"], pantry),
    ).toEqual(["no-fish"]);
  });
});
