import { describe, expect, it } from "vitest";
import { searchData } from "./search";
import { searchContext, searchResults, SEARCH_START } from "../search/engine";
import { LANGS } from "@atlas-gourmand/ui";
import { contentOf } from "../content/contentOf";
import { recipePageStructures } from "../content/recipePages";
import type { EncyclopediaTab } from "../paths";
import { encyclopediaIndexData, sheetData, sheetIds } from "./encyclopedia";
import { citedIn, peekData } from "./peeks";
import { citedBy, recipeData } from "./recipe";

/*
 * The encyclopedia's slices and the previews are plain data — what JSON writes and reads back
 * unchanged (ADR 0013) —, carry a preview for exactly what their page cites, and name the
 * published recipes alone.
 */

const carried = <T>(slice: T): T => JSON.parse(JSON.stringify(slice)) as T;

const TABS: EncyclopediaTab[] = ["ingredients", "utensils", "gestures"];
const withPages = Object.keys(recipePageStructures);

describe("the encyclopedia's slices", () => {
  for (const lang of LANGS)
    describe(`in ${lang}`, () => {
      it("are plain data, every tab and every sheet", () => {
        for (const tab of TABS) {
          const index = encyclopediaIndexData(tab, lang);
          expect(carried(index), tab).toEqual(index);
          for (const id of sheetIds(tab)) {
            const sheet = sheetData(tab, id, lang);
            expect(sheet, `${tab}/${id}`).toBeDefined();
            expect(carried(sheet), `${tab}/${id}`).toEqual(sheet);
          }
        }
      });

      it("give every sheet of a tab a tile, and every gesture a section", () => {
        for (const tab of ["ingredients", "utensils"] as const) {
          const index = encyclopediaIndexData(tab, lang);
          expect(index.tab === tab && index.tiles.map((t) => t.id)).toEqual(sheetIds(tab));
        }
        const gestures = encyclopediaIndexData("gestures", lang);
        expect(
          gestures.tab === "gestures" &&
            gestures.families.flatMap((f) => f.sheets.map((s) => s.id)).sort(),
        ).toEqual(sheetIds("gestures").sort());
      });

      it("keep the address book out of a sheet, and what the list's form needs in it", () => {
        const sheet = sheetData("ingredients", sheetIds("ingredients")[0], lang)!;
        expect(sheet.tab === "ingredients" && Object.keys(sheet.sheet.buy)).toEqual([
          "where",
          "units",
          "defaultQty",
          "defaultUnit",
        ]);
        expect(JSON.stringify(sheet)).not.toContain("example.com");
      });
    });

  it("has no sheet at an unknown key", () => {
    expect(sheetData("ingredients", "nothing-here", "fr")).toBeUndefined();
  });

  it("names the published recipes alone in « Dans le carnet », one per family, three at most", () => {
    for (const tab of TABS)
      for (const id of sheetIds(tab)) {
        const all = sheetData(tab, id, "fr")!;
        expect(all.mentions.length).toBeLessThanOrEqual(3);
        const families = all.mentions.map(
          (m) => contentOf("fr").recipes.find((r) => r.id === m.id)?.mother ?? m.id,
        );
        expect(new Set(families).size, `${tab}/${id}`).toBe(families.length);
        const only = all.mentions[0]?.id;
        const kept = sheetData(tab, id, "fr", { published: (r) => r === only })!;
        expect(kept.mentions.map((m) => m.id)).toEqual(only ? [only] : []);
        expect(kept.mentionCount).toBe(only ? 1 : 0);
        const none = sheetData(tab, id, "fr", { published: () => false })!;
        expect(none.mentions).toEqual([]);
      }
  });
});

describe("the previews", () => {
  it("lead a sheet's card to its sheet, and a preparation's to its recipe", () => {
    expect(peekData("culantro", "fr")?.route).toEqual({
      screen: "encyclopedia",
      view: { tab: "ingredients", item: "culantro" },
    });
    expect(peekData("garlic-vinegar", "fr")?.route).toEqual({ screen: "recipe", id: "dam-toi" });
    expect(peekData("water", "fr")).toBeUndefined();
  });

  it("give a cut its gauge as plain props", () => {
    const julienne = peekData("julienne", "en")!;
    expect(julienne.gauge).toMatchObject({ shape: "stick" });
    expect(carried(julienne)).toEqual(julienne);
  });

  it("leave out a preparation whose recipe isn't published", () => {
    expect(peekData("garlic-vinegar", "fr", { published: () => false })).toBeUndefined();
  });

  for (const lang of LANGS)
    it(`ride on a recipe's slice for exactly what its page cites, in ${lang}`, () => {
      for (const id of withPages) {
        const data = recipeData(id, lang);
        const cited = citedBy(data.page);
        const expected = [...cited].filter((key) => peekData(key, lang)).sort();
        expect(Object.keys(data.peeks).sort(), id).toEqual(expected);
      }
    });

  it("leave an unpublished preparation out of a recipe's slice", () => {
    const id = withPages.find((r) => citedBy(recipeData(r, "fr").page).has("garlic-vinegar"))!;
    expect(recipeData(id, "fr").peeks["garlic-vinegar"]).toBeDefined();
    const kept = recipeData(id, "fr", { published: (r) => r !== "dam-toi" });
    expect(kept.peeks["garlic-vinegar"]).toBeUndefined();
  });

  it("aren't carried by a page that doesn't preview", () => {
    expect(recipeData("pho-bo", "fr", { previews: false }).peeks).toEqual({});
  });

  it("read a group's line by its ref, and never an oven", () => {
    expect(
      citedIn("[[sauce:fish-sauce|nuoc-mâm]] puis [[oven:180]] et [[culantro|ngò gai]]"),
    ).toEqual(["fish-sauce", "culantro"]);
  });
});

describe("« Voir les N recettes »", () => {
  it("leads, for every sheet in both languages, to a search that lists N recipes, « Dans le carnet »'s among them", () => {
    for (const locale of ["fr", "en"] as const) {
      const search = searchData(locale);
      const ctx = searchContext(search.recipes, () => false, "winter");
      for (const tab of TABS)
        for (const id of sheetIds(tab)) {
          const sheet = sheetData(tab, id, locale)!;
          expect(sheet.seeAll).toBe(sheet.sheet.name);
          const listed = searchResults(search, { ...SEARCH_START, q: sheet.seeAll }, ctx).found;
          expect(listed.length, `${locale} ${tab}/${id}`).toBe(sheet.mentionCount);
          for (const m of sheet.mentions) expect(listed.map((r) => r.id)).toContain(m.id);
        }
    }
  });
});
