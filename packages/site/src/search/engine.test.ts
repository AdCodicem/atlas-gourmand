import { describe, expect, it } from "vitest";
import type { FacetSelection } from "@atlas-gourmand/ui";
import { contentOf } from "../content/contentOf";
import { searchData } from "../slices/search";
import {
  readSearchQuery,
  searchContext,
  searchQuery,
  searchResults,
  SEARCH_START,
  suggestionGroups,
  type SearchState,
} from "./engine";
import { EMPTY, type SortId } from "./model";
import frozen from "./engine.frozen.json";

interface FrozenCase {
  sel?: Partial<FacetSelection>;
  q?: string;
  sort?: SortId;
  cooked?: string[];
  season?: "winter" | "spring" | "summer" | "autumn";
  expected: Record<"fr" | "en", { recipes: string[]; sheets: string[] }>;
}

describe("the engine over the slice", () => {
  for (const locale of ["fr", "en"] as const) {
    const data = searchData(locale);
    it(`lists, in ${locale}, what the model listed over the content before the split`, () => {
      for (const c of frozen.cases as FrozenCase[]) {
        const cooked = new Set(c.cooked ?? []);
        const ctx = searchContext(data.recipes, (id) => cooked.has(id), c.season ?? "winter");
        const result = searchResults(
          data,
          {
            sel: { ...EMPTY, ...c.sel } as FacetSelection,
            q: c.q ?? "",
            sort: c.sort ?? "relevance",
            grouped: false,
          },
          ctx,
        );
        const label = JSON.stringify({ ...c, expected: undefined });
        expect(
          result.found.map((r) => r.id),
          label,
        ).toEqual(c.expected[locale].recipes);
        // The gestures' sheets came with the split: the others are found as they were.
        expect(
          result.sheets.filter((s) => s.tab !== "gestures").map((s) => s.tile.id),
          label,
        ).toEqual(c.expected[locale].sheets);
      }
    });
  }

  it("finds the gestures' sheets", () => {
    const data = searchData("fr");
    const ctx = searchContext(data.recipes, () => false, "winter");
    const julienne = data.sheets.find((s) => s.tab === "gestures" && s.tile.id === "julienne");
    expect(julienne).toBeDefined();
    const found = searchResults(data, { ...SEARCH_START, q: julienne!.tile.name }, ctx);
    expect(found.sheets.map((s) => s.tile.id)).toContain("julienne");
    for (const id of julienne!.recipes) expect(found.found.map((r) => r.id)).toContain(id);
  });
});

describe("the search's slice", () => {
  const published = new Set(["laab-ngua", "laab-moo", "flamiche-au-maroilles"]);
  const data = searchData("fr", { published: (id) => published.has(id) });

  it("survives a JSON round trip", () => {
    expect(JSON.parse(JSON.stringify(searchData("en")))).toEqual(searchData("en"));
  });

  it("holds the published recipes alone, and its sheets cite them alone", () => {
    expect(data.recipes.map((r) => r.id).sort()).toEqual([...published].sort());
    for (const sheet of data.sheets)
      for (const id of sheet.recipes) expect(published).toContain(id);
    expect(data.places.tree.map((z) => z.value)).toEqual(["z:southeast-asia", "z:europe"]);
    const refs = new Set(data.recipes.flatMap((r) => r.facets.ingredients));
    expect(data.ingredients.map((x) => x.value).sort()).toEqual([...refs].sort());
  });

  it("names its places and pins its subdivisions", () => {
    expect(data.places.names["s:FR-59"]).toBe("Nord");
    expect(data.places.pins["s:FR-59"]).toBeDefined();
    expect(data.recipes.find((r) => r.id === "flamiche-au-maroilles")?.detailed).toBe(true);
  });

  it("writes the scripts its words write", () => {
    expect(data.scripts).toContain("lao");
  });
});

describe("the address", () => {
  const data = searchData("fr");
  const states: Array<Partial<SearchState>> = [
    {},
    { sel: { ...EMPTY, with: ["egg"], place: ["k:FR"] }, q: "fromage" },
    { sel: { ...EMPTY, diet: ["vegan", "no-mustard"], total: ["45"] }, sort: "quick" },
    { sel: { ...EMPTY, place: ["s:FR-59", "r:VN|hanoi"], season: ["now"] }, grouped: false },
  ];

  it("reads back the selection that wrote it", () => {
    for (const s of states) {
      const state = { ...SEARCH_START, ...s };
      expect(readSearchQuery(searchQuery(state), data)).toEqual({ ...state, q: state.q.trim() });
    }
  });

  it("is no query for the unfiltered search", () => {
    expect(searchQuery(SEARCH_START)).toBe("");
    expect(searchQuery({ sel: { ...EMPTY, with: ["egg"] }, q: "riz" })).toBe("?with=egg&q=riz");
  });

  it("ignores a parameter or a value the engine doesn't know", () => {
    const read = readSearchQuery("?with=unicorn&with=egg&colour=red&sort=random&total=7", data);
    expect(read.sel.with).toEqual(["egg"]);
    expect(read.sel.total).toEqual([]);
    expect(read.sort).toBe("relevance");
    expect(read).toEqual(readSearchQuery("?with=egg", data));
  });
});

describe("the suggestions", () => {
  const data = searchData("fr");
  const ctx = searchContext(data.recipes, () => false, "winter");
  const groups = suggestionGroups({
    q: "coriandre",
    sel: EMPTY,
    facets: searchResults(data, SEARCH_START, ctx).facets,
    data,
    words: {
      ingredient: "Ingrédient",
      recipe: "Recette",
      without: "sans",
      withoutLabel: (l) => `sans ${l}`,
    },
    href: { search: (sel) => `/fr/recherche${searchQuery({ sel })}`, recipe: (id) => `/r/${id}` },
  });

  it("leads each pick to the search with its filter ticked", () => {
    const ingredient = groups.find((g) => g.id === "ingredient")!.items[0];
    expect(ingredient.href).toBe(`/fr/recherche?with=${ingredient.id}`);
    expect(ingredient.alt?.href).toBe(`/fr/recherche?without=${ingredient.id}`);
  });

  it("adds no place already ticked, nor one under a ticked place", () => {
    const placeGroup = (q: string, sel: typeof EMPTY) =>
      suggestionGroups({
        q,
        sel,
        facets: searchResults(data, SEARCH_START, ctx).facets,
        data,
        words: { ingredient: "", recipe: "", without: "", withoutLabel: (l) => l },
        href: { search: (s) => `/fr/recherche${searchQuery({ sel: s })}`, recipe: (id) => id },
      }).find((g) => g.id === "place")!;
    const laos = placeGroup("laos", EMPTY).items.find((i) => i.id === "k:LA")!;
    expect(laos.href).toBe("/fr/recherche?place=k%3ALA");
    const under = placeGroup("laos", { ...EMPTY, place: ["z:southeast-asia"] }).items.find(
      (i) => i.id === "k:LA",
    )!;
    expect(under.href).toBe("/fr/recherche?place=z%3Asoutheast-asia");
  });

  it("names the ingredients as the pantry does", () => {
    const names = contentOf("fr").pantry;
    for (const item of groups.find((g) => g.id === "ingredient")!.items)
      expect(item.label).toBe(names[item.id]?.name);
  });
});
