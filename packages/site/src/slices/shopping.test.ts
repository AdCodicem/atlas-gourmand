import { describe, expect, it } from "vitest";
import { addToBasket, LANGS } from "@atlas-gourmand/ui";
import { withNoteKeys } from "../content/basketNotes";
import { storeStructures } from "../content/data";
import { STORE_IDS, STORE_KINDS } from "../journal";
import { recipePageStructures } from "../content/recipePages";
import { conversionsData, MEMO_TABLES } from "./conversions";
import { sheetData } from "./encyclopedia";
import { recipeData } from "./recipe";
import { arrangedStore, dressedBasket, shareText, shoppingData } from "./shopping";

/** The slice as the page carries it, read back. */
const carried = <T>(slice: T): T => JSON.parse(JSON.stringify(slice)) as T;

describe("the shopping slice", () => {
  for (const lang of LANGS)
    it(`is plain data in ${lang}`, () => {
      const data = shoppingData(lang);
      expect(carried(data)).toEqual(data);
    });

  it("dresses a basket poured from a recipe in either language, the same entries", () => {
    // A recipe whose lines write a buying criterion.
    const id = Object.keys(recipePageStructures).find((r) =>
      recipeData(r, "fr").page.ingredients.some((g) => g.items.some((l) => l.note)),
    )!;
    const page = recipeData(id, "fr");
    const items = withNoteKeys(
      id,
      page.page.ingredients,
      page.page.ingredients.flatMap((g) => g.items),
    );
    const basket = addToBasket([], items, {
      pantry: page.pantry,
      servings: 4,
      baseServings: page.page.baseServings,
      preparations: page.batches,
    });
    const fr = dressedBasket(basket, shoppingData("fr"));
    const en = dressedBasket(basket, shoppingData("en"));
    expect(fr.map((l) => l.ref)).toEqual(en.map((l) => l.ref));
    const words = shoppingData("fr");
    for (const l of fr)
      expect(l, l.ref).toMatchObject({
        name: words.pantry[l.ref]?.name,
        aisle: words.pantry[l.ref]?.aisle,
      });
    expect(fr.some((l) => l.notes.length > 0)).toBe(true);
    expect(fr.map((l) => l.name)).not.toEqual(en.map((l) => l.name));
  });

  it("keeps the criteria and the previews to the published recipes", () => {
    const none = shoppingData("fr", { published: () => false });
    expect(none.notes).toEqual({});
    const pho = shoppingData("fr", { published: (id) => id === "pho-bo" });
    expect(Object.keys(pho.notes).every((k) => k.startsWith("pho-bo:"))).toBe(true);
  });

  it("leaves out what is never bought, and walks the content's stores", () => {
    const data = shoppingData("fr");
    expect(data.pantry.water).toBeUndefined();
    expect(data.stores.map((s) => s.layout.id)).toEqual(["supermarket", "market", "asian-grocery"]);
  });

  it("lays the reader's arrangement over a store, under the content's name and kind", () => {
    const [store] = shoppingData("en").stores;
    const layout = arrangedStore(store!, {
      id: "supermarket",
      order: ["meat", "produce"],
      hidden: ["wine"],
      moves: {},
      lineOrder: {},
      zoneOrder: [],
    });
    expect(layout).toMatchObject({ id: "supermarket", name: store!.layout.name, kind: "classic" });
    expect(layout.order.slice(0, 2)).toEqual(["meat", "produce"]);
    expect(layout.hidden).toEqual(["wine"]);
    expect(arrangedStore(store!, undefined)).toEqual(store!.layout);
  });
});

describe("the conversions slice", () => {
  for (const lang of LANGS)
    it(`is plain data in ${lang}, its six tables computed`, () => {
      const data = conversionsData(lang);
      expect(carried(data)).toEqual(data);
      expect(Object.keys(data.tables)).toEqual([...MEMO_TABLES]);
      for (const id of MEMO_TABLES) expect(data.tables[id].length, id).toBeGreaterThan(0);
      expect(data.pantry["wheat-flour"]?.density).toBeGreaterThan(0);
      expect(Object.values(data.pantry).every((f) => f.density || f.measures?.length)).toBe(true);
    });

  it("writes the tables in the page's language", () => {
    expect(conversionsData("fr").tables.us[0]).not.toEqual(conversionsData("en").tables.us[0]);
    expect(conversionsData("fr").tables.oven[0]).toEqual(["1", "30"]);
  });
});

describe("what pouring needs", () => {
  it("carries a recipe's preparations' batches, and the foodstuffs they take", () => {
    const withPreparation = Object.keys(recipePageStructures).filter(
      (id) => recipeData(id, "fr").preparations.length > 0,
    );
    expect(withPreparation.length).toBeGreaterThan(0);
    for (const id of withPreparation) {
      const { preparations, batches, pantry } = recipeData(id, "fr");
      for (const { ref } of preparations) {
        expect(batches[ref], `${id}: ${ref}`).toBeDefined();
        for (const it of batches[ref]!.items) expect(pantry[it.ref], it.ref).toBeDefined();
      }
    }
  });

  it("carries an ingredient sheet's units and the foodstuff's words", () => {
    const sheet = sheetData("ingredients", "culantro", "fr");
    expect(sheet?.tab).toBe("ingredients");
    if (sheet?.tab !== "ingredients") return;
    expect(sheet.sheet.buy.units.length).toBeGreaterThan(0);
    expect(sheet.sheet.buy.units).toContain(sheet.sheet.buy.defaultUnit);
    expect(sheet.food?.name).toBeTruthy();
  });
});

describe("the stores", () => {
  it("are the ones the journal keeps an arrangement for", () => {
    expect(storeStructures.map((s) => s.id)).toEqual([...STORE_IDS]);
    for (const st of storeStructures)
      expect(st.kind, st.id).toBe(STORE_KINDS[st.id as keyof typeof STORE_KINDS]);
  });
});

describe("the shared list", () => {
  const basket = [
    { ref: "lime", amounts: [{ qty: 8, unit: "" as const }], notes: ["demo"] },
    { ref: "cilantro", amounts: [{ qty: 1, unit: "bunch" as const }], notes: [] },
    { ref: "sea-bass-fillet", amounts: [{ qty: 600, unit: "g" as const }], notes: [] },
  ];

  for (const [lang, title, words] of [
    [
      "fr",
      "Liste de courses · Supermarché",
      { lime: "8 citrons verts – bien mûrs", cilantro: "1 botte" },
    ],
    ["en", "Shopping list · Supermarket", { lime: "8 limes – nice and ripe", cilantro: "1 bunch" }],
  ] as const)
    it(`writes what is left, aisle by aisle in the store's order, in ${lang}`, () => {
      const data = shoppingData(lang);
      const items = dressedBasket(basket, {
        ...data,
        notes: { demo: lang === "fr" ? "bien mûrs" : "nice and ripe" },
      });
      const store = arrangedStore(data.stores[0]!, undefined);
      const text = shareText(items, store, ["sea-bass-fillet"], lang, title);
      const [head, ...sections] = text.split("\n\n");
      expect(head).toBe(title);
      // Produce by the door: one section, its lines in the shelf's order; the checked fish left out.
      expect(sections).toHaveLength(1);
      const [aisle, ...lines] = sections[0]!.split("\n");
      expect(aisle).toBe(lang === "fr" ? "Fruits et légumes" : "Produce");
      expect(lines.some((l) => l.startsWith(`- ${words.lime}`))).toBe(true);
      expect(lines.some((l) => l.startsWith(`- ${words.cilantro}`))).toBe(true);
      expect(text).not.toMatch(/bar|bass/i);
    });

  it("follows the store's order and moves, and writes what it hasn't under « Autres »", () => {
    const data = shoppingData("fr");
    const items = dressedBasket(basket, data);
    const market = arrangedStore(data.stores[1]!, undefined);
    const text = shareText(items, market, [], "fr", "Liste");
    expect(text.split("\n\n").map((s) => s.split("\n")[0])).toEqual([
      "Liste",
      "Fruits et légumes",
      "Poissonnerie",
    ]);
    const nothing = arrangedStore(data.stores[0]!, {
      id: "supermarket",
      order: [],
      hidden: ["produce"],
      moves: {},
      lineOrder: {},
      zoneOrder: [],
    });
    expect(shareText(items, nothing, ["sea-bass-fillet"], "fr", "Liste")).toContain("Autres\n- ");
  });
});
