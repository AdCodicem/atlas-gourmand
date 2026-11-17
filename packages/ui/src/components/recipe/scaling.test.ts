import { describe, expect, it } from "vitest";
import {
  choiceSwaps,
  defaultChoice,
  hydrateIngredient,
  lineKey,
  pluralName,
  selectIngredients,
  resolveIngredient,
  scaleQty,
  senseLabel,
  SENSE_LABELS,
  type Ingredient,
  type IngredientGroup,
  type Pantry,
} from "./scaling";
import { isPseudo, PSEUDO } from "../../i18n/pseudo";

describe("scaleQty — grams and milliliters", () => {
  it("keeps the base quantity when servings are unchanged", () => {
    expect(scaleQty(400, "g", 4, 4)).toEqual({ qty: "400", unit: "g" });
  });
  it("rounds to the nearest 10 above 100", () => {
    // 400 g × 6/4 = 600; 555 → 560
    expect(scaleQty(370, "g", 6, 4)).toEqual({ qty: "560", unit: "g" });
  });
  it("rounds to the nearest 5 between 10 and 100", () => {
    // 60 g × 6/4 = 90; 62 × 1.5 = 93 → 95
    expect(scaleQty(62, "g", 6, 4)).toEqual({ qty: "95", unit: "g" });
  });
  it("rounds to the half below 10", () => {
    // 3 g × 5/4 = 3.75 → 4
    expect(scaleQty(3, "g", 5, 4)).toEqual({ qty: "4", unit: "g" });
  });
  it("crosses over g → kg at 1000 with a French decimal comma", () => {
    expect(scaleQty(800, "g", 6, 4)).toEqual({ qty: "1,2", unit: "kg" });
  });
  it("crosses over ml → l at 1000", () => {
    expect(scaleQty(2000, "ml", 4, 4)).toEqual({ qty: "2", unit: "l" });
  });
});

describe("scaleQty — indivisible foodstuffs and calibers", () => {
  const egg = { name: "œuf (pour le bò tái)", caliber: true };
  it("rounds 1.33 eggs for 4 down to « 1 gros œuf »", () => {
    expect(scaleQty(1.33, undefined, 4, 4, egg)).toEqual({
      qty: "1 gros",
      unit: "",
      name: "œuf (pour le bò tái)",
    });
  });
  it("rounds up to the next whole number beyond 0.6 — and the caliber switches to « petit »", () => {
    // 1.33 × 8/4 = 2.66: we serve 3, so slightly too many, so small ones
    expect(scaleQty(1.33, undefined, 8, 4, egg)).toEqual({
      qty: "3 petits",
      unit: "",
      name: "œufs (pour le bò tái)",
    });
  });
  it("leaves the number bare when the rounding lands almost exactly", () => {
    // within a sixth of a piece, the caliber makes up nothing visible
    expect(scaleQty(2.9, undefined, 4, 4, egg)).toEqual({
      qty: "3",
      unit: "",
      name: "œufs (pour le bò tái)",
    });
    expect(scaleQty(3.1, undefined, 4, 4, egg)).toEqual({
      qty: "3",
      unit: "",
      name: "œufs (pour le bò tái)",
    });
  });
  it("below one piece, serves one without a caliber", () => {
    // 0.4 egg × 1/4 = 0.1 → floor of 1 egg, which no size makes up
    expect(scaleQty(0.4, undefined, 1, 4, egg)).toEqual({
      qty: "1",
      unit: "",
      name: "œuf (pour le bò tái)",
    });
    // 0.7 egg, on the other hand, rounds to 1: a small one
    expect(scaleQty(0.7, undefined, 4, 4, egg)).toEqual({
      qty: "1 petit",
      unit: "",
      name: "œuf (pour le bò tái)",
    });
  });
  it("also agrees the caliber, and the unit if the ingredient keeps one", () => {
    // 2.4 bunches → « 2 grosses bottes »
    expect(scaleQty(1.2, "bunch", 8, 4, { name: "coriandre", caliber: "f" })).toEqual({
      qty: "2 grosses",
      unit: "bottes",
      name: "coriandre",
    });
  });
  it('takes the feminine caliber with caliber: "f"', () => {
    expect(scaleQty(1.33, undefined, 4, 4, { name: "tomate", caliber: "f" })).toEqual({
      qty: "1 grosse",
      unit: "",
      name: "tomate",
    });
    expect(scaleQty(2.33, undefined, 4, 4, { name: "tomate", caliber: "f" })).toEqual({
      qty: "2 grosses",
      unit: "",
      name: "tomates",
    });
    expect(scaleQty(2.66, undefined, 4, 4, { name: "tomate", caliber: "f" })).toEqual({
      qty: "3 petites",
      unit: "",
      name: "tomates",
    });
  });
  it("whole alone rounds without ever qualifying the size", () => {
    // star anise can't be cut and isn't sold by caliber
    const anise = { name: "anis étoilé", whole: true };
    expect(scaleQty(3, undefined, 6, 4, anise)).toEqual({
      qty: "4",
      unit: "",
      name: "anis étoilés",
    });
    expect(scaleQty(3, undefined, 8, 4, anise)).toEqual({
      qty: "6",
      unit: "",
      name: "anis étoilés",
    });
    expect(scaleQty(3, undefined, 1, 4, anise)).toEqual({
      qty: "1",
      unit: "",
      name: "anis étoilé",
    });
  });
  it("passes the caliber on to an alternative that gives none", () => {
    const ing = {
      ref: "egg",
      name: "œuf",
      qty: 1.33,
      caliber: true as const,
      alternatives: [{ ref: "quail-egg", name: "œuf de caille" }],
    };
    expect(resolveIngredient(ing, 1).caliber).toBe(true);
  });
});

describe("name agreement when the quantity has no unit", () => {
  it("agrees the name and leaves the quantity column bare", () => {
    expect(scaleQty(2, undefined, 8, 4, { name: "citron vert" })).toEqual({
      qty: "4",
      unit: "",
      name: "citrons verts",
    });
  });
  it("keeps the singular below 2", () => {
    expect(scaleQty(2, undefined, 2, 4, { name: "citron vert" })).toEqual({
      qty: "1",
      unit: "",
      name: "citron vert",
    });
    // 1.5 stays singular in French
    expect(scaleQty(2, undefined, 3, 4, { name: "oignon" })).toEqual({
      qty: "1 ½",
      unit: "",
      name: "oignon",
    });
  });
  it("leaves the name untouched when a unit already carries the agreement", () => {
    expect(scaleQty(1, "bunch", 8, 4, { name: "coriandre" })).toEqual({
      qty: "2",
      unit: "bottes",
      name: "coriandre",
    });
  });
  it("stops at the first preposition, elision or parenthesis", () => {
    expect(pluralName("bâton de cannelle", 2)).toBe("bâtons de cannelle");
    expect(pluralName("gousse d'ail", 3)).toBe("gousses d'ail");
    expect(pluralName("œuf (pour le bò tái)", 2)).toBe("œufs (pour le bò tái)");
  });
  it("follows the irregular plurals useful in cooking", () => {
    expect(pluralName("anis étoilé", 3)).toBe("anis étoilés"); // -s is invariable
    expect(pluralName("chou chinois", 2)).toBe("choux chinois"); // -ou takes -x, -ois is invariable
    expect(pluralName("poireau nouveau", 2)).toBe("poireaux nouveaux"); // -eau takes -x
    expect(pluralName("bocal", 2)).toBe("bocaux"); // -al becomes -aux
    expect(pluralName("clou de girofle", 4)).toBe("clous de girofle"); // -ou takes -s
  });
  it("hands control over appositions to plural", () => {
    expect(pluralName("piment oiseau", 2)).toBe("piments oiseaux"); // over-agreed without an override
    expect(
      scaleQty(2, undefined, 4, 4, { name: "piment oiseau", plural: "piments oiseau" }),
    ).toEqual({ qty: "2", unit: "", name: "piments oiseau" });
  });
  it("doesn't pass the hand-written plural on to an alternative", () => {
    const ing = {
      ref: "birds-eye-chili",
      name: "piment oiseau",
      qty: 2,
      plural: "piments oiseau",
      alternatives: [{ ref: "green-chili", name: "piment vert" }],
    };
    expect(resolveIngredient(ing, 1).plural).toBeUndefined();
    expect(resolveIngredient(ing, 0).plural).toBe("piments oiseau");
  });
});

describe("scaleQty — kitchen units and spoons", () => {
  it("uses Unicode fractions", () => {
    // 3 tbsp × 2/4 = 1.5 → « 1 ½ c. à s. »
    expect(scaleQty(3, "tbsp", 2, 4)).toEqual({ qty: "1 ½", unit: "c. à s." });
  });
  it("uses a bare fraction below 1", () => {
    // 1 bunch × 2/4 = 0.5 → « ½ botte »
    expect(scaleQty(1, "bunch", 2, 4)).toEqual({ qty: "½", unit: "botte" });
  });
  it("writes the unit in French, agreed to the count", () => {
    expect(scaleQty(2, "clove", 8, 4)).toEqual({ qty: "4", unit: "gousses" });
    expect(scaleQty(1, "sprig", 8, 4)).toEqual({ qty: "2", unit: "brins" });
    // 1.5 stays singular in French
    expect(scaleQty(1, "packet", 6, 4)).toEqual({ qty: "1 ½", unit: "sachet" });
  });
  it("keeps spoons invariable", () => {
    expect(scaleQty(2, "tsp", 8, 4)).toEqual({ qty: "4", unit: "c. à c." });
  });
  it("handles a missing unit", () => {
    expect(scaleQty(2, "", 6, 4)).toEqual({ qty: "3", unit: "" });
  });
});

describe("scaleQty — other metric units", () => {
  it("uses French format to one decimal", () => {
    expect(scaleQty(1, "cl", 6, 4)).toEqual({ qty: "1,5", unit: "cl" });
    expect(scaleQty(0.5, "kg", 5, 4)).toEqual({ qty: "0,6", unit: "kg" });
  });
});

describe("hydrateIngredient — the recipe and the catalog", () => {
  const pantry: Pantry = {
    egg: { name: "œuf", aisle: "dairy", caliber: true },
    "birds-eye-chili": { name: "piment oiseau", aisle: "produce", plural: "piments oiseau" },
  };

  it("brings the foodstuff's name and agreements down into the recipe", () => {
    const ing = hydrateIngredient({ ref: "egg", qty: 1.33 }, pantry);
    expect(ing.name).toBe("œuf");
    expect(ing.caliber).toBe(true);
    expect(scaleQty(ing.qty, ing.unit, 4, 4, ing)).toEqual({
      qty: "1 gros",
      unit: "",
      name: "œuf",
    });
  });

  it("lets the recipe rewrite the name and force an agreement", () => {
    const ing = hydrateIngredient(
      { ref: "egg", name: "œuf de poule", qty: 2, caliber: false },
      pantry,
    );
    expect(ing.name).toBe("œuf de poule");
    expect(ing.caliber).toBe(false);
  });

  it("writes the ref as is when nothing names it", () => {
    expect(hydrateIngredient({ ref: "yuzu", qty: 1 }).name).toBe("yuzu");
  });

  it("doesn't pass the gesture on to an alternative — the foodstuff has changed", () => {
    const ing: Ingredient = {
      ref: "beef-shank",
      qty: 300,
      unit: "g",
      prep: "à trancher fin",
      alternatives: [{ ref: "firm-tofu" }],
    };
    expect(resolveIngredient(ing, 1).prep).toBeUndefined();
    expect(resolveIngredient(ing, 0).prep).toBe("à trancher fin");
  });
});

describe("choices — what the reader keeps", () => {
  const groups: IngredientGroup[] = [
    {
      id: "broth",
      title: "Pour le bouillon",
      items: [
        {
          ref: "fish-sauce",
          qty: 3,
          unit: "tbsp",
          alternatives: [{ ref: "soy-sauce", name: "sauce soja claire", comment: "plus sucrée" }],
        },
        { ref: "onion", name: "oignon", qty: 2 },
      ],
    },
    {
      id: "garnish",
      title: "Pour le service",
      items: [
        { ref: "culantro", name: "ngò gai", qty: 0.5, unit: "bunch", optional: true },
        { ref: "lime", name: "citron vert", qty: 2, optional: true, defaultIncluded: false },
      ],
    },
    {
      id: "hot",
      title: "Pour la sauce piquante",
      optional: true,
      defaultIncluded: false,
      items: [{ ref: "sriracha", name: "sriracha", qty: 1, unit: "tbsp" }],
    },
  ];

  it("keys a line by its group and its ref", () => {
    expect(lineKey("broth", "fish-sauce")).toBe("broth:fish-sauce");
  });

  it("starts from the recipe's own, defaultIncluded applied", () => {
    expect(defaultChoice(groups)).toEqual({
      picks: {},
      off: { "garnish:lime": true },
      groupsOff: { hot: true },
    });
  });

  it("selects the lines kept, alternatives substituted", () => {
    const choice = {
      picks: { "broth:fish-sauce": 1 },
      off: { "garnish:culantro": true },
      groupsOff: {},
    };
    expect(selectIngredients(groups, choice).map((i) => i.ref)).toEqual([
      "soy-sauce",
      "onion",
      "lime",
      "sriracha",
    ]);
    expect(selectIngredients(groups, choice)[0].comment).toBe("plus sucrée");
  });

  it("reads a flat list as one untitled group", () => {
    const flat: Ingredient[] = [{ ref: "lime", qty: 1, optional: true }];
    expect(selectIngredients(flat, { picks: {}, off: { ":lime": true }, groupsOff: {} })).toEqual(
      [],
    );
  });

  it("tells the steps what was swapped and what is out", () => {
    const choice = {
      picks: { "broth:fish-sauce": 1 },
      off: { "garnish:culantro": true },
      groupsOff: { hot: true },
    };
    const swaps = choiceSwaps(groups, choice);
    expect(swaps["fish-sauce"]?.ref).toBe("soy-sauce");
    expect(swaps["broth:fish-sauce"]?.ref).toBe("soy-sauce");
    expect(swaps.culantro).toBeNull();
    expect(swaps.sriracha).toBeNull();
    expect("onion" in swaps).toBe(false);
  });
});

describe("senseLabel", () => {
  it("writes an alternative's type in the reader's locale, French by default", () => {
    expect(senseLabel("fallback")).toBe("À défaut");
    expect(senseLabel("choice", "en")).toBe("Or");
    expect(senseLabel("fallback", "en")).toBe("Failing that");
    expect(senseLabel("taste", "en")).toBe("To your taste");
    expect(isPseudo(senseLabel("diet", PSEUDO))).toBe(true);
  });
  it("keeps the deprecated French table in step with the catalog", () => {
    for (const sense of ["choice", "fallback", "diet", "taste"] as const)
      expect(SENSE_LABELS[sense]).toBe(senseLabel(sense));
  });
});
