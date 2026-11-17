import { describe, expect, it } from "vitest";
import {
  ancestorsOf,
  clearFacets,
  countValues,
  filterByFacets,
  foldText,
  indexTree,
  relaxations,
  selectionSize,
  tally,
  toggleTreeValue,
  toggleValue,
  treeState,
  type FacetDef,
  type TreeNode,
} from "./facets";

interface Dish {
  id: string;
  types: string[];
  country: string;
  region?: string;
  allergens: string[];
  minutes: number;
}

const DISHES: Dish[] = [
  {
    id: "pho-bo",
    types: ["soup", "main"],
    country: "VN",
    region: "hanoi",
    allergens: ["fish"],
    minutes: 210,
  },
  {
    id: "bun-cha",
    types: ["main"],
    country: "VN",
    region: "hanoi",
    allergens: ["fish"],
    minutes: 40,
  },
  {
    id: "som-tam",
    types: ["salad", "starter"],
    country: "TH",
    region: "isan",
    allergens: ["fish", "peanut"],
    minutes: 20,
  },
  {
    id: "tom-kha",
    types: ["soup"],
    country: "TH",
    region: "bangkok",
    allergens: ["fish"],
    minutes: 35,
  },
  {
    id: "kimchi",
    types: ["side"],
    country: "KR",
    region: "seoul",
    allergens: ["fish"],
    minutes: 4320,
  },
  {
    id: "bibimbap",
    types: ["main"],
    country: "KR",
    allergens: ["soy", "egg", "gluten"],
    minutes: 60,
  },
  {
    id: "gazpacho",
    types: ["soup", "starter"],
    country: "ES",
    region: "andalusia",
    allergens: ["gluten"],
    minutes: 20,
  },
];

const CONTINENT: Record<string, string> = { VN: "asia", TH: "asia", KR: "asia", ES: "europe" };
const geoHit = (d: Dish, key: string) => {
  const [kind, rest] = key.split(":");
  if (kind === "c") return CONTINENT[d.country] === rest;
  if (kind === "k") return d.country === rest;
  if (kind === "n") return d.country === rest && !d.region;
  return `${d.country}|${d.region}` === rest;
};

const FACETS: FacetDef<Dish>[] = [
  { id: "type", match: (d, v) => d.types.includes(v) },
  { id: "geo", match: geoHit },
  { id: "diet", mode: "all", match: (d, v) => !d.allergens.includes(v) },
  { id: "time", match: (d, v) => d.minutes <= Number(v) },
];
const ids = (list: Dish[]) => list.map((d) => d.id);

describe("filterByFacets — OR inside a facet, AND across", () => {
  it("filters nothing on an empty selection", () => {
    expect(filterByFacets(DISHES, FACETS, {})).toHaveLength(DISHES.length);
    expect(filterByFacets(DISHES, FACETS, { type: [] })).toHaveLength(DISHES.length);
  });

  it("widens with a second value of the same facet", () => {
    expect(ids(filterByFacets(DISHES, FACETS, { type: ["salad"] }))).toEqual(["som-tam"]);
    expect(ids(filterByFacets(DISHES, FACETS, { type: ["salad", "side"] }))).toEqual([
      "som-tam",
      "kimchi",
    ]);
  });

  it("narrows with a value of another facet", () => {
    expect(ids(filterByFacets(DISHES, FACETS, { type: ["soup"], geo: ["k:TH"] }))).toEqual([
      "tom-kha",
    ]);
  });

  it("ANDs the values of an `all` facet: every diet is a constraint", () => {
    expect(ids(filterByFacets(DISHES, FACETS, { diet: ["fish"] }))).toEqual([
      "bibimbap",
      "gazpacho",
    ]);
    expect(ids(filterByFacets(DISHES, FACETS, { diet: ["fish", "gluten"] }))).toEqual([]);
  });

  it("applies the extra test on top", () => {
    const quick = (d: Dish) => d.minutes < 30;
    expect(ids(filterByFacets(DISHES, FACETS, { type: ["starter"] }, quick))).toEqual([
      "som-tam",
      "gazpacho",
    ]);
  });
});

describe("countValues — what ticking a value would show", () => {
  it("counts an `any` facet against the other facets only", () => {
    const sel = { type: ["soup"], geo: ["c:asia"] };
    // « Salade » isn't narrowed by « Soupe »: the two would be ORed
    expect(countValues(DISHES, FACETS, sel, "type", ["soup", "salad", "dessert"])).toEqual({
      soup: 2,
      salad: 1,
      dessert: 0,
    });
  });

  it("counts an `all` facet against everything, its own ticks included", () => {
    const sel = { diet: ["fish"] };
    expect(countValues(DISHES, FACETS, sel, "diet", ["fish", "gluten", "peanut"])).toEqual({
      fish: 2,
      gluten: 0,
      peanut: 2,
    });
  });

  it("counts a ceiling the same way: each threshold against the rest", () => {
    expect(
      countValues(DISHES, FACETS, { time: ["20"], type: ["main"] }, "time", ["20", "45", "90"]),
    ).toEqual({
      "20": 0,
      "45": 1,
      "90": 2,
    });
  });

  it("honors the extra test and an unknown facet", () => {
    const vn = (d: Dish) => d.country === "VN";
    expect(countValues(DISHES, FACETS, {}, "type", ["main"], vn)).toEqual({ main: 2 });
    expect(countValues(DISHES, FACETS, {}, "nope", ["x"])).toEqual({ x: 0 });
  });
});

describe("selection helpers", () => {
  it("toggles a value in and out, or as the only one", () => {
    const a = toggleValue({}, "type", "soup");
    expect(a).toEqual({ type: ["soup"] });
    expect(toggleValue(a, "type", "main")).toEqual({ type: ["soup", "main"] });
    expect(toggleValue(a, "type", "soup")).toEqual({ type: [] });
    expect(toggleValue({ time: ["20"] }, "time", "45", { single: true })).toEqual({ time: ["45"] });
    expect(toggleValue({ time: ["45"] }, "time", "45", { single: true })).toEqual({ time: [] });
  });

  it("clears some facets or all, and counts the ticks", () => {
    const sel = { type: ["soup", "main"], geo: ["k:VN"], diet: [] };
    expect(clearFacets(sel, "type")).toEqual({ type: [], geo: ["k:VN"], diet: [] });
    expect(selectionSize(clearFacets(sel))).toBe(0);
    expect(selectionSize(sel)).toBe(3);
    expect(selectionSize(sel, ["geo", "diet"])).toBe(1);
  });
});

describe("relaxations — a filter less, and the road opens again", () => {
  it("lists the ticked values that give something back, the most generous first", () => {
    const sel = { type: ["soup", "main"], geo: ["k:VN"], diet: ["fish"] };
    expect(filterByFacets(DISHES, FACETS, sel)).toHaveLength(0);
    // without « Việt Nam »: the bibimbap and the gaspacho; without « Sans poisson »: the phở and
    // the bún chả; without « Soupe » or « Plat »: nothing — the bún chả has fish, like the phở
    expect(relaxations(DISHES, FACETS, sel)).toEqual([
      { facet: "geo", value: "k:VN", count: 2 },
      { facet: "diet", value: "fish", count: 2 },
    ]);
    expect(relaxations(DISHES, FACETS, { type: ["salad"], geo: ["k:ES"] })).toEqual([
      { facet: "type", value: "salad", count: 1 },
      { facet: "geo", value: "k:ES", count: 1 },
    ]);
  });

  it("keeps the selection's order between equal counts", () => {
    // without « Accompagnement », the gaspacho; without « Espagne », the kimchi
    expect(relaxations(DISHES, FACETS, { type: ["side"], geo: ["k:ES"] })).toEqual([
      { facet: "type", value: "side", count: 1 },
      { facet: "geo", value: "k:ES", count: 1 },
    ]);
  });
});

describe("tally and foldText", () => {
  it("counts each value once per item, most frequent first, ties alphabetical", () => {
    expect(tally(DISHES.slice(0, 4), (d) => [...d.allergens, ...d.allergens])).toEqual([
      { value: "fish", count: 4 },
      { value: "peanut", count: 1 },
    ]);
    expect(tally([{ v: ["œuf", "ail", "épice"] }], (x) => x.v).map((t) => t.value)).toEqual([
      "ail",
      "épice",
      "œuf",
    ]);
  });

  it("breaks ties in the collation of the reading language", () => {
    const items = [{ v: ["zucchini", "äpple"] }];
    // German files « ä » with « a », Swedish after « z »
    expect(tally(items, (x) => x.v, "de").map((t) => t.value)).toEqual(["äpple", "zucchini"]);
    expect(tally(items, (x) => x.v, "sv").map((t) => t.value)).toEqual(["zucchini", "äpple"]);
  });

  it("folds case and diacritics, and the ligatures", () => {
    expect(foldText("Phở Bò")).toBe("pho bo");
    expect(foldText("Bœuf")).toBe("boeuf");
    expect(foldText("Đà Nẵng")).toBe("da nang");
    expect(foldText("Ichigo DAIFUKU")).toBe("ichigo daifuku");
  });
});

describe("trees — continent › country › region", () => {
  const NODES: TreeNode[] = [
    {
      value: "c:asia",
      children: [
        { value: "k:VN", children: [{ value: "r:VN|hanoi" }] },
        { value: "k:TH", children: [{ value: "r:TH|bangkok" }, { value: "r:TH|isan" }] },
        { value: "k:KR", children: [{ value: "r:KR|seoul" }, { value: "n:KR" }] },
      ],
    },
    { value: "c:europe", children: [{ value: "k:ES", children: [{ value: "r:ES|andalusia" }] }] },
  ];
  const T = indexTree(NODES);

  it("indexes parents and children", () => {
    expect(ancestorsOf(T, "r:TH|isan")).toEqual(["k:TH", "c:asia"]);
    expect(T.children.get("k:KR")).toEqual(["r:KR|seoul", "n:KR"]);
  });

  it("reads a box as ticked through an ancestor, partly through a descendant", () => {
    expect(treeState(T, ["k:TH"], "r:TH|isan")).toBe("on");
    expect(treeState(T, ["r:TH|isan"], "c:asia")).toBe("some");
    expect(treeState(T, ["r:TH|isan"], "k:VN")).toBe("off");
  });

  it("drops the descendants a tick covers", () => {
    expect(toggleTreeValue(T, ["r:TH|isan", "k:ES"], "k:TH")).toEqual(["k:ES", "k:TH"]);
  });

  it("rolls the ticks up once every child is ticked", () => {
    const a = toggleTreeValue(T, [], "r:TH|bangkok");
    expect(toggleTreeValue(T, a, "r:TH|isan")).toEqual(["k:TH"]);
    // a lone child never rolls up: Hanoï isn't all of Việt Nam's recipes to come
    expect(toggleTreeValue(T, [], "r:VN|hanoi")).toEqual(["r:VN|hanoi"]);
    // nor does Séoul while Korea's region-less recipes stay unticked
    expect(toggleTreeValue(T, [], "r:KR|seoul")).toEqual(["r:KR|seoul"]);
    expect(toggleTreeValue(T, ["r:KR|seoul"], "n:KR")).toEqual(["k:KR"]);
  });

  it("rolls up as far as it goes", () => {
    expect(toggleTreeValue(T, ["k:VN", "k:TH"], "k:KR")).toEqual(["c:asia"]);
  });

  it("unticking under a ticked ancestor ticks the rest of the branch", () => {
    expect(toggleTreeValue(T, ["c:asia"], "r:TH|isan")).toEqual(["k:VN", "k:KR", "r:TH|bangkok"]);
  });

  it("unticks a value ticked itself", () => {
    expect(toggleTreeValue(T, ["k:TH", "k:ES"], "k:TH")).toEqual(["k:ES"]);
  });
});
