import { describe, expect, it } from "vitest";
import {
  addToBasket as pour,
  basketEntry,
  demoBasket,
  dressBasket,
  formatLine,
  MAX_BASKET_LINES,
  MAX_LINE_NOTES,
  mergeBaskets,
  pourIntoBasket,
  removeFromBasket,
  type Batch,
  type BasketEntry,
  type BasketLine,
  type BasketOptions,
} from "./basket";
import { DEMO_PANTRY, type Ingredient, type Pantry } from "../recipe/scaling";
import { grammarOf } from "../../i18n/grammar";

/** Pours and dresses at once, each criterion keyed by its words: what a page would show. */
const addToBasket = (
  start: readonly BasketEntry[],
  items: Ingredient[],
  options: BasketOptions & { pantry: Pantry },
): BasketLine[] => demoBasket(items, options, start.map(basketEntry));

const opts = { pantry: DEMO_PANTRY };
/** What gets written on a line, flattened for the assertion — an entry dressed by its keys. */
const written = (basket: readonly BasketEntry[], ref: string) => {
  const line = dressBasket(basket, DEMO_PANTRY, (k) => k).find((l) => l.ref === ref)!;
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
        { ref: "milk", qty: 1, unit: "l" },
        { ref: "milk", qty: 25, unit: "cl" },
        { ref: "milk", qty: 5, unit: "dl" },
      ],
      opts,
    );
    expect(basket[0].amounts).toEqual([{ qty: 1750, unit: "ml" }]);
    expect(written(basket, "milk").qty).toBe("1,8 l");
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

  it("keeps the foodstuff's world zone, for a world grocery", () => {
    const basket = addToBasket([], [{ ref: "star-anise", qty: 3 }], opts);
    expect(basket[0]).toMatchObject({ aisle: "spices", zone: "east-asia" });
  });

  it("never puts what isn't bought on the list — tap water", () => {
    const basket = addToBasket(
      [],
      [
        { ref: "water", qty: 2000, unit: "ml" },
        { ref: "onion", qty: 2 },
      ],
      opts,
    );
    expect(basket.map((l) => l.ref)).toEqual(["onion"]);
  });

  it("does without a catalog when the recipe writes everything itself", () => {
    const pantry: Pantry = {};
    const basket = addToBasket([], [{ ref: "yuzu", name: "yuzu", qty: 2 }], { pantry });
    expect(written(basket, "yuzu")).toMatchObject({ qty: "2", name: "yuzus" });
  });
});

describe("addToBasket — preparations", () => {
  /** Dấm tỏi: a 250 ml jar of rice vinegar with garlic and chili. */
  const JAR: Batch = {
    yield: { qty: 250, unit: "ml" },
    items: [
      { ref: "garlic", qty: 10, unit: "clove" },
      { ref: "birds-eye-chili", qty: 2 },
      { ref: "rice-vinegar", qty: 250, unit: "ml" },
    ],
  };
  const made = { ...opts, preparations: { "garlic-vinegar": JAR } };
  const spoonfuls = (qty: number): Ingredient[] => [{ ref: "garlic-vinegar", qty, unit: "tbsp" }];

  it("pours what a whole batch takes in place of the line — nobody makes two spoonfuls", () => {
    const basket = addToBasket([], spoonfuls(2), made);
    expect(basket.map((l) => l.ref)).toEqual(["garlic", "birds-eye-chili", "rice-vinegar"]);
    expect(written(basket, "garlic").qty).toBe("10 gousses");
    expect(written(basket, "rice-vinegar").qty).toBe("250 ml");
  });

  it("keeps to one batch however many servings, as long as the jar covers them", () => {
    // 2 c. à s. for 4 becomes 6 c. à s. for 12: 90 ml, still one 250 ml jar
    const basket = addToBasket([], spoonfuls(2), { ...made, servings: 12, baseServings: 4 });
    expect(written(basket, "rice-vinegar").qty).toBe("250 ml");
  });

  it("makes a second batch only when the line asks for more than the first gives", () => {
    // 20 c. à s. is 300 ml: more than a jar, so two
    const basket = addToBasket([], spoonfuls(20), made);
    expect(written(basket, "rice-vinegar").qty).toBe("500 ml");
    expect(written(basket, "garlic").qty).toBe("20 gousses");
    // exactly a jar's worth stays one jar, even through the scaling's arithmetic
    const exact: Ingredient[] = [{ ref: "garlic-vinegar", qty: 0.25 / 3, unit: "l" }];
    const one = addToBasket([], exact, { ...made, servings: 3 });
    expect(written(one, "rice-vinegar").qty).toBe("250 ml");
  });

  it("calls for one batch when the line can't be measured against what it gives", () => {
    // counted by the piece, or a batch that states no yield: there is nothing to compare
    const pieces = addToBasket([], [{ ref: "garlic-vinegar", qty: 3 }], made);
    expect(written(pieces, "rice-vinegar").qty).toBe("250 ml");
    const open = addToBasket([], spoonfuls(40), {
      ...opts,
      preparations: { "garlic-vinegar": { items: JAR.items } },
    });
    expect(written(open, "rice-vinegar").qty).toBe("250 ml");
  });

  it("sums what the batch takes with what the recipes already brought", () => {
    const pho: Ingredient[] = [{ ref: "birds-eye-chili", qty: 2 }, ...spoonfuls(2)];
    const basket = addToBasket([], pho, made);
    expect(written(basket, "birds-eye-chili")).toMatchObject({ qty: "4", name: "piments oiseau" });
    // every add pours its own batch, like everything else in the basket
    expect(written(addToBasket(basket, pho, made), "rice-vinegar").qty).toBe("500 ml");
  });

  it("pours a preparation made of another one, down to what is bought", () => {
    const preparations = {
      ...made.preparations,
      // a dipping sauce that starts from the garlic vinegar
      "dipping-sauce": {
        items: [
          { ref: "garlic-vinegar", qty: 4, unit: "tbsp" as const },
          { ref: "fish-sauce", qty: 3, unit: "tbsp" as const },
        ],
      },
    };
    const basket = addToBasket([], [{ ref: "dipping-sauce", qty: 1 }], { ...opts, preparations });
    expect(basket.map((l) => l.ref)).toEqual([
      "garlic",
      "birds-eye-chili",
      "rice-vinegar",
      "fish-sauce",
    ]);
  });

  it("takes a preparation that calls for itself as a foodstuff instead of pouring forever", () => {
    const preparations = {
      starter: { items: [{ ref: "starter", name: "levain", qty: 50, unit: "g" as const }] },
    };
    const basket = addToBasket([], [{ ref: "starter", qty: 100, unit: "g" }], {
      preparations,
      pantry: {},
    });
    // A foodstuff the pantry doesn't know is written by its ref: the basket keeps no word.
    expect(written(basket, "starter")).toMatchObject({ qty: "50 g", name: "starter" });
  });

  it("buys it like any foodstuff when nothing says it is made", () => {
    const basket = addToBasket(
      [],
      [{ ref: "garlic-vinegar", name: "dấm tỏi", qty: 2, unit: "tbsp" }],
      { pantry: {} },
    );
    expect(written(basket, "garlic-vinegar")).toMatchObject({
      qty: "2 c. à s.",
      name: "garlic-vinegar",
    });
  });
});

/** The same foodstuffs, as the English catalog names them. */
const EN_PANTRY: Pantry = {
  "banh-pho-noodles": { name: "bánh phở rice noodles", aisle: "world", zone: "southeast-asia" },
  "fish-sauce": { name: "fish sauce", aisle: "world", zone: "southeast-asia" },
  "birds-eye-chili": { name: "bird’s eye chili", aisle: "produce", zone: "southeast-asia" },
  egg: { name: "egg", aisle: "dairy", caliber: true },
  lime: { name: "lime", aisle: "produce" },
};
const en = grammarOf("en");
const writtenIn = (line: BasketLine) => {
  const { amounts, name } = formatLine(line, en);
  return `${amounts.map((a) => (a.unit ? `${a.qty} ${a.unit}` : a.qty)).join(" + ")} ${name}`;
};

describe("the basket in another language", () => {
  it("writes a line by the reader's grammar", () => {
    const basket = addToBasket(
      [],
      [
        { ref: "banh-pho-noodles", qty: 1500, unit: "g" },
        { ref: "fish-sauce", qty: 1.5, unit: "tbsp" },
        { ref: "lime", qty: 2 },
        { ref: "egg", qty: 1.33 },
      ],
      { pantry: EN_PANTRY },
    );
    expect(basket.map(writtenIn)).toEqual([
      "1.5 kg bánh phở rice noodles",
      "1 ½ tbsp fish sauce",
      "2 limes",
      "1 large egg",
    ]);
  });

  it("dresses the same entries in the other language, quantities untouched", () => {
    const entries = pour(
      pour(
        [],
        [
          { ref: "birds-eye-chili", qty: 3 },
          { ref: "egg", qty: 1.33, note: "bien frais", noteKey: "pho-bo:garnish:egg" },
          { ref: "lime", qty: 2, note: "bien mûr", noteKey: "pho-bo:garnish:lime" },
          { ref: "garlic-vinegar", name: "dấm tỏi", qty: 2, unit: "tbsp" },
        ],
        opts,
      ),
      [{ ref: "lime", qty: 1, note: "très mûr", noteKey: "ceviche:garnish:lime" }],
      opts,
    );
    // The journal keeps no word: refs, amounts, the keys of the lines that brought a criterion.
    expect(entries.map((e) => Object.keys(e).sort())).toEqual(
      entries.map(() => ["amounts", "notes", "ref"]),
    );
    expect(entries[2].notes).toEqual(["pho-bo:garnish:lime", "ceviche:garnish:lime"]);
    const fr: Record<string, string> = {
      "pho-bo:garnish:egg": "bien frais",
      "pho-bo:garnish:lime": "bien mûr",
      "ceviche:garnish:lime": "très mûr",
    };
    const en: Record<string, string> = {
      "pho-bo:garnish:egg": "very fresh",
      "pho-bo:garnish:lime": "nice and ripe",
      "ceviche:garnish:lime": "nice and ripe",
    };
    const inFrench = dressBasket(entries, DEMO_PANTRY, (k) => fr[k]);
    const inEnglish = dressBasket(entries, EN_PANTRY, (k) => en[k]);
    expect(inEnglish.map(writtenIn)).toEqual([
      // French spells this plural by hand (« piments oiseau »): English agrees by its own rule
      "3 bird’s eye chilies",
      "1 large egg",
      "3 limes",
      // a foodstuff the pantry doesn't know is written by its ref
      "2 tbsp garlic-vinegar",
    ]);
    expect(inFrench.map((l) => l.notes)).toEqual([
      [],
      ["bien frais"],
      ["bien mûr", "très mûr"],
      [],
    ]);
    // two criteria that read the same in English make one note
    expect(inEnglish.map((l) => l.notes)).toEqual([[], ["very fresh"], ["nice and ripe"], []]);
    expect(inEnglish.map((l) => [l.amounts, l.aisle, l.zone])).toEqual(
      inFrench.map((l) => [l.amounts, l.aisle, l.zone]),
    );
  });

  it("keeps a foodstuff one line whatever the recipes, its notes' keys without duplicates", () => {
    const pho = [{ ref: "lime", qty: 2, note: "bien mûr", noteKey: "pho-bo:garnish:lime" }];
    const ceviche = [{ ref: "lime", qty: 3, note: "bien mûr", noteKey: "ceviche:marinade:lime" }];
    const entries = pour(pour(pour([], pho, opts), ceviche, opts), pho, opts);
    expect(entries).toHaveLength(1);
    expect(entries[0].amounts).toEqual([{ qty: 7, unit: "" }]);
    // The same line poured twice keeps its key once; two lines keep theirs.
    expect(entries[0].notes).toEqual(["pho-bo:garnish:lime", "ceviche:marinade:lime"]);
    // Two keys that read the same words are written once.
    expect(dressBasket(entries, DEMO_PANTRY, () => "bien mûr")[0].notes).toEqual(["bien mûr"]);
    // A key whose recipe or line is gone writes nothing; a line without a key brings none.
    expect(dressBasket(entries, DEMO_PANTRY, () => undefined)[0].notes).toEqual([]);
    expect(pour([], [{ ref: "lime", qty: 1, note: "bien mûr" }], opts)[0].notes).toEqual([]);
  });
});

describe("mergeBaskets", () => {
  const a = addToBasket(
    [],
    [
      { ref: "egg", qty: 2 },
      { ref: "butter", qty: 50, unit: "g" },
    ],
    opts,
  );
  const b = addToBasket(
    [],
    [
      { ref: "butter", qty: 0.1, unit: "kg", note: "doux" },
      { ref: "milk", qty: 20, unit: "cl" },
    ],
    opts,
  );

  it("sums a foodstuff on both lists, unit by unit, and keeps the device's notes", () => {
    const { basket } = mergeBaskets(a, b);
    expect(written(basket, "butter").qty).toBe("150 g");
    expect(basket.find((l) => l.ref === "butter")!.notes).toEqual(["doux"]);
  });

  it("puts what only the device had at the end, and counts it", () => {
    const { basket, added } = mergeBaskets(a, b);
    expect(basket.map((l) => l.ref)).toEqual(["egg", "butter", "milk"]);
    expect(added).toBe(1);
  });

  it("changes neither basket", () => {
    mergeBaskets(a, b);
    expect(written(a, "butter").qty).toBe("50 g");
    expect(a).toHaveLength(2);
  });
});

describe("pourIntoBasket — a checked line poured into again (#226)", () => {
  const limes = (qty: number): Ingredient[] => [{ ref: "lime", qty }];

  it("unchecks a bought line it adds to, holding only what this pour brings", () => {
    const { basket, checked } = pourIntoBasket(pour([], limes(2), opts), ["lime"], limes(2), opts);
    expect(written(basket, "lime").qty).toBe("2");
    expect(checked).toEqual([]);
  });

  it("restarts every unit of the line, and its criteria' keys, from the pour", () => {
    const start = pour(
      [],
      [{ ref: "beef-shank", qty: 300, unit: "g", note: "x", noteKey: "pho-bo:broth:beef-shank" }],
      opts,
    );
    const items: Ingredient[] = [
      { ref: "beef-shank", qty: 2, unit: "slice", note: "y", noteKey: "bo-kho:meat:beef-shank" },
    ];
    const { basket } = pourIntoBasket(start, ["beef-shank"], items, opts);
    expect(basket.find((l) => l.ref === "beef-shank")).toEqual({
      ref: "beef-shank",
      amounts: [{ qty: 2, unit: "slice" }],
      notes: ["bo-kho:meat:beef-shank"],
    });
  });

  it("restarts a checked line a preparation's batch lands on", () => {
    const made = {
      ...opts,
      preparations: {
        "garlic-vinegar": { items: [{ ref: "garlic", qty: 10, unit: "clove" as const }] },
      },
    };
    const start = pour([], [{ ref: "garlic", qty: 3, unit: "clove" }], opts);
    const { basket, checked } = pourIntoBasket(
      start,
      ["garlic"],
      [{ ref: "garlic-vinegar", qty: 2, unit: "tbsp" }],
      made,
    );
    expect(written(basket, "garlic").qty).toBe("10 gousses");
    expect(checked).toEqual([]);
  });

  it("sums an unchecked line as every add does, and keeps the other checks", () => {
    const start = pour([], [...limes(2), { ref: "egg", qty: 1 }], opts);
    const { basket, checked } = pourIntoBasket(start, ["egg"], limes(2), opts);
    expect(written(basket, "lime").qty).toBe("4");
    expect(checked).toEqual(["egg"]);
  });

  it("keeps the checks to the basket's refs, each once", () => {
    const { checked } = pourIntoBasket(pour([], limes(1), opts), ["egg", "egg", "gone"], [], opts);
    expect(checked).toEqual([]);
  });
});

describe("the bounds the API keeps a basket to (#227)", () => {
  const many = (n: number, from = 0): Ingredient[] =>
    Array.from({ length: n }, (_, i) => ({ ref: `food-${from + i}`, qty: 1 }));

  it("adds no foodstuff past 300 lines, and still sums onto one already there", () => {
    const full = pour([], many(MAX_BASKET_LINES), {});
    const next = pour(full, [...many(1, MAX_BASKET_LINES), { ref: "food-0", qty: 1 }], {});
    expect(next).toHaveLength(MAX_BASKET_LINES);
    expect(next[0]!.amounts).toEqual([{ qty: 2, unit: "" }]);
  });

  it("keeps a line's criteria' keys to 20", () => {
    const items: Ingredient[] = Array.from({ length: 25 }, (_, i) => ({
      ref: "lime",
      qty: 1,
      note: "mûr",
      noteKey: `r${i}:g:lime`,
    }));
    expect(pour([], items, {})[0]!.notes).toHaveLength(MAX_LINE_NOTES);
  });

  it("merges two baskets within the same bounds", () => {
    const account = pour([], many(MAX_BASKET_LINES), {});
    const { basket, added } = mergeBaskets(account, pour([], many(2, MAX_BASKET_LINES), {}));
    expect(basket).toHaveLength(MAX_BASKET_LINES);
    expect(added).toBe(0);
    const keys = (n: number, tag: string): BasketEntry => ({
      ref: "lime",
      amounts: [],
      notes: Array.from({ length: n }, (_, i) => `${tag}${i}:g:lime`),
    });
    expect(mergeBaskets([keys(15, "a")], [keys(15, "b")]).basket[0]!.notes).toHaveLength(
      MAX_LINE_NOTES,
    );
  });
});
