import { describe, expect, it } from "vitest";
import { addToBasket, formatLine, removeFromBasket } from "./basket";
import { DEMO_PANTRY, type Ingredient, type Pantry } from "../recipe/scaling";

const opts = { pantry: DEMO_PANTRY };
/** What gets written on a line, flattened for the assertion. */
const written = (basket: ReturnType<typeof addToBasket>, ref: string) => {
  const line = basket.find((l) => l.ref === ref)!;
  const { amounts, name } = formatLine(line);
  return {
    qty: amounts.map((a) => (a.unit ? `${a.qty} ${a.unit}` : a.qty)).join(" + "),
    name,
    notes: line.notes,
  };
};

describe("addToBasket — grouping by foodstuff", () => {
  it("merges two recipes that don't write the foodstuff the same way", () => {
    const pho: Ingredient[] = [{ ref: "beef-shank", qty: 300, unit: "g", prep: "à trancher fin" }];
    const other: Ingredient[] = [{ ref: "beef-shank", name: "bœuf à fondue", qty: 200, unit: "g" }];
    const basket = addToBasket(addToBasket([], pho, opts), other, opts);
    expect(basket).toHaveLength(1);
    // the basket name is the catalog's, not a recipe's wording
    expect(written(basket, "beef-shank")).toEqual({
      qty: "500 g",
      name: "gîte de bœuf",
      notes: [],
    });
  });

  it("sums on every add — going back over the recipe doubles the quantity", () => {
    const items: Ingredient[] = [{ ref: "lime", qty: 2 }];
    const once = addToBasket([], items, opts);
    const twice = addToBasket(once, items, opts);
    expect(written(once, "lime")).toMatchObject({ qty: "2", name: "citrons verts" });
    expect(written(twice, "lime")).toMatchObject({ qty: "4", name: "citrons verts" });
    // the basket stays a value: the first one hasn't moved
    expect(once[0].amounts[0].qty).toBe(2);
  });

  it("enters quantities scaled to the number of servings displayed", () => {
    const basket = addToBasket([], [{ ref: "banh-pho-noodles", qty: 400, unit: "g" }], {
      ...opts,
      servings: 6,
      baseServings: 4,
    });
    expect(written(basket, "banh-pho-noodles").qty).toBe("600 g");
  });

  it("removes a foodstuff from the basket", () => {
    const basket = addToBasket(
      [],
      [
        { ref: "lime", qty: 2 },
        { ref: "onion", qty: 1 },
      ],
      opts,
    );
    expect(removeFromBasket(basket, "lime").map((l) => l.ref)).toEqual(["onion"]);
  });
});

describe("addToBasket — units", () => {
  it("converts metric before summing", () => {
    const basket = addToBasket(
      [],
      [
        { ref: "beef-short-rib", qty: 500, unit: "g" },
        { ref: "beef-short-rib", qty: 0.8, unit: "kg" },
      ],
      opts,
    );
    expect(basket[0].amounts).toEqual([{ qty: 1300, unit: "g" }]);
    expect(written(basket, "beef-short-rib").qty).toBe("1,3 kg");
  });

  it("converts volumes too, cl and dl included", () => {
    const basket = addToBasket(
      [],
      [
        { ref: "water", qty: 1, unit: "l" },
        { ref: "water", qty: 25, unit: "cl" },
        { ref: "water", qty: 5, unit: "dl" },
      ],
      opts,
    );
    expect(basket[0].amounts).toEqual([{ qty: 1750, unit: "ml" }]);
    expect(written(basket, "water").qty).toBe("1,8 l");
  });

  it("lets what doesn't convert sit side by side", () => {
    const basket = addToBasket(
      [],
      [
        { ref: "beef-shank", qty: 300, unit: "g" },
        { ref: "beef-shank", qty: 2, unit: "slice" },
      ],
      opts,
    );
    expect(written(basket, "beef-shank").qty).toBe("300 g + 2 tranches");
  });

  it("doesn't mistake a spoon for a volume", () => {
    const basket = addToBasket(
      [],
      [
        { ref: "fish-sauce", qty: 3, unit: "tbsp" },
        { ref: "fish-sauce", qty: 20, unit: "ml" },
      ],
      opts,
    );
    expect(written(basket, "fish-sauce").qty).toBe("3 c. à s. + 20 ml");
  });

  it("rounds only at display time, never on each add", () => {
    // three thirds of a spoon make one spoon; three quarters rounded on the fly would
    // only make ¾ — rounding must remain the last step.
    const third: Ingredient[] = [{ ref: "cayenne-pepper", qty: 0.33, unit: "tsp" }];
    let basket = addToBasket([], third, opts);
    basket = addToBasket(basket, third, opts);
    basket = addToBasket(basket, third, opts);
    expect(written(basket, "cayenne-pepper").qty).toBe("1 c. à c.");
  });
});

describe("addToBasket — what the foodstuff takes along with it", () => {
  it("keeps the buying criteria, without duplicates, and leaves the gesture on the recipe", () => {
    const basket = addToBasket(
      [],
      [
        { ref: "tomato", qty: 3, note: "bien mûre", prep: "à concasser" },
        { ref: "tomato", qty: 2, note: "bien mûre" },
        { ref: "tomato", qty: 1, note: "la plus douce" },
      ],
      opts,
    );
    expect(basket[0].notes).toEqual(["bien mûre", "la plus douce"]);
  });

  it("applies the catalog's agreements to the total", () => {
    // eggs are sold by caliber: 1.33 × 2 recipes = 2.66, i.e. « 3 petits œufs »
    const basket = addToBasket(
      [],
      [
        { ref: "egg", qty: 1.33, prep: "pour le bò tái" },
        { ref: "egg", qty: 1.33 },
      ],
      opts,
    );
    expect(written(basket, "egg")).toMatchObject({ qty: "3 petits", name: "œufs" });
  });

  it("follows the plural the catalog spells out by hand", () => {
    const basket = addToBasket([], [{ ref: "birds-eye-chili", qty: 4 }], opts);
    expect(written(basket, "birds-eye-chili")).toMatchObject({ qty: "4", name: "piments oiseau" });
  });

  it("keeps the foodstuff's aisle", () => {
    const basket = addToBasket([], [{ ref: "lime", qty: 2 }], opts);
    expect(basket[0].aisle).toBe("produce");
  });

  it("does without a catalog when the recipe writes everything itself", () => {
    const pantry: Pantry = {};
    const basket = addToBasket([], [{ ref: "yuzu", name: "yuzu", qty: 2 }], { pantry });
    expect(written(basket, "yuzu")).toMatchObject({ qty: "2", name: "yuzus" });
  });
});
