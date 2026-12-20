import {
  foldText,
  langOf,
  WORLD_ZONES,
  type FacetDef,
  type FacetSelection,
  type TreeNode,
  type WorldZone,
} from "@atlas-gourmand/ui";
import {
  countryZone,
  pantryStructures,
  type Ahead,
  type Cooking,
  type Course,
  type DemoRecipe,
  type Occasion,
  type Protein,
  type Season,
  type Spirit,
} from "./data";
import { DETAILED_COUNTRIES, OVERSEAS } from "./subdivisions";
import { interpolate, writeMinutes, type SearchContent, type SearchWords } from "./searchTexts";

/* ===== The structure: the facets' values, the panels, the sorts ===== */

/**
 * What the search is made of, in every language: each fixed facet's values (their keys, in the
 * order a panel lists them), the column's panels in order, the sort menu's orders. Their words are
 * in `content/<lang>/search.ts`, laid on by `dressSearch`.
 */
export const searchStructures = {
  values: {
    course: [
      "starter",
      "main",
      "side",
      "soup",
      "salad",
      "dessert",
      "snack",
      "breakfast",
      "drink",
      "preparation",
    ],
    spirit: [
      "traditional",
      "revisited",
      "fusion",
      "family",
      "local",
      "express",
      "chef",
      "street",
      "festive",
    ],
    /** The ceilings, in minutes — their pills are written from the time (`time.under`) */
    time: ["20", "45", "90"],
    ease: ["1", "2", "3", "4"],
    cost: ["1", "2", "3"],
    protein: [
      "poultry",
      "pork",
      "beef",
      "lamb",
      "fish",
      "seafood",
      "egg",
      "cheese",
      "legumes",
      "vegetables",
    ],
    diet: ["vegetarian", "vegan", "no-gluten", "no-milk", "no-pork"],
    allergy: [
      "no-nuts",
      "no-peanut",
      "no-egg",
      "no-fish",
      "no-shellfish",
      "no-soy",
      "no-sesame",
      "no-celery",
      // read from the key ingredients' `breaks`, not entered by hand (`BREAKS_ONLY`)
      "no-molluscs",
      "no-mustard",
      "no-lupin",
      "no-sulphites",
    ],
    spice: ["0", "1", "2"],
    cooking: ["raw", "simmered", "baked", "grilled", "sauteed", "fried", "steamed", "boiled"],
    season: ["spring", "summer", "autumn", "winter"],
    occasion: ["weeknight", "comfort", "aperitif", "sharing", "picnic"],
    ahead: ["better-next-day", "keeps", "freezes", "batch"],
    journal: ["todo", "done", "new"],
  },
  panels: [
    "course",
    "spirit",
    "time",
    "ingredients",
    "place",
    "ease",
    "cost",
    "protein",
    "diet",
    "spice",
    "cooking",
    "season",
    "occasion",
    "ahead",
    "journal",
  ],
  sorts: ["relevance", "quick", "easy", "cheap", "discovery"],
} as const satisfies {
  values: {
    course: readonly Course[];
    spirit: readonly Spirit[];
    protein: readonly Protein[];
    cooking: readonly Cooking[];
    season: readonly Season[];
    occasion: readonly Occasion[];
    ahead: readonly Ahead[];
    [facet: string]: readonly string[];
  };
  panels: readonly string[];
  sorts: readonly string[];
};
export type SearchStructures = typeof searchStructures;
export type PanelId = SearchStructures["panels"][number];
export type SortId = SearchStructures["sorts"][number];

/* ===== Values and their labels ===== */

type ValueList = ReadonlyArray<readonly [string, string]>;

const label = (list: ValueList, v: string) => list.find((x) => x[0] === v)?.[1] ?? v;

/** A fixed facet's value's label, by its key — `diet` reads the allergies too. */
export function valueLabel(
  facet: string,
  v: string,
  content: Pick<SearchContent, "search">,
): string {
  const values = content.search.values as unknown as Record<string, ValueList | undefined>;
  if (facet === "diet") return label([...values.diet!, ...values.allergy!], v);
  return label(values[facet] ?? [], v);
}

/** A diet's name, by its key — the search's « Régime et allergies » wording. */
export function dietLabel(key: string, content: Pick<SearchContent, "search">): string {
  return valueLabel("diet", key, content);
}

/** The diets a reader can declare in their profile, in the order the profile lists them. */
export const PROFILE_DIETS = [
  "vegetarian",
  "vegan",
  "no-pork",
  "no-fish",
  "no-shellfish",
  "no-gluten",
  "no-milk",
  "no-peanut",
] as const;

/** A panel's title. */
export function panelTitle(id: PanelId, content: Pick<SearchContent, "search">): string {
  return content.search.panels.find(([p]) => p === id)?.[1] ?? id;
}

/** The engine's facets each panel holds — « Temps » holds two ceilings, « Ingrédients » two lists. */
export const PANEL_FACETS: Record<PanelId, string[]> = {
  course: ["course"],
  spirit: ["spirit"],
  time: ["total", "active"],
  ingredients: ["with", "without"],
  place: ["place"],
  ease: ["ease"],
  cost: ["cost"],
  protein: ["protein"],
  diet: ["diet"],
  spice: ["spice"],
  cooking: ["cooking"],
  season: ["season"],
  occasion: ["occasion"],
  ahead: ["ahead"],
  journal: ["journal"],
};

/** The season it is in the reader's hemisphere — the northern one, where the journal's kitchen stands, by default. */
export function currentSeason(d = new Date(), hemisphere: "north" | "south" = "north"): Season {
  const m = d.getMonth();
  const north: Season =
    m < 2 || m === 11 ? "winter" : m < 5 ? "spring" : m < 8 ? "summer" : "autumn";
  if (hemisphere === "north") return north;
  const opposite: Record<Season, Season> = {
    winter: "summer",
    spring: "autumn",
    summer: "winter",
    autumn: "spring",
  };
  return opposite[north];
}

/* ===== Places: zone › country › region (› department) ===== */

/**
 * Keys of the « Pays et région » tree: `z:southeast-asia`, `k:VN`, `r:VN|hanoi` (the `regionId`), and `n:KR` for a country's
 * recipes that name no region — the box that keeps ticking every region from ticking the country.
 * A detailed country (`DETAILED_COUNTRIES`) nests its subdivisions instead of its `regionId`s:
 * `s:FR-HDF`, then `s:FR-59` — the terroir is never a node (ADR 0016).
 */
export function placeHit(r: DemoRecipe, key: string): boolean {
  const body = key.slice(2);
  switch (key[0]) {
    case "z":
      return countryZone[r.countryCode] === body;
    case "k":
      return r.countryCode === body;
    case "n":
      return r.countryCode === body && (DETAILED_COUNTRIES[body] ? !r.subdivision : !r.regionId);
    case "s":
      return r.subdivisions?.some((s) => s.id === body) ?? false;
    default:
      return `${r.countryCode}|${r.regionId}` === body;
  }
}

/** A country's name, as its recipes' cards write it. */
const countryName = (cc: string, recipes: DemoRecipe[]) =>
  recipes.find((r) => r.countryCode === cc)?.country ?? cc;

/** A place's name in the tree. */
export function placeLabel(
  key: string,
  content: Pick<SearchContent, "search" | "recipes">,
): string {
  const { search, recipes } = content;
  const body = key.slice(2);
  if (key[0] === "z") return search.zones[body as WorldZone] ?? body;
  if (key[0] === "k") return countryName(body, recipes);
  if (key[0] === "n") return search.places.noRegion;
  if (key[0] === "s") {
    for (const r of recipes) {
      const hit = r.subdivisions?.find((s) => s.id === body);
      if (hit) return hit.name;
    }
    return body;
  }
  const [cc, id] = body.split("|");
  return recipes.find((r) => r.countryCode === cc && r.regionId === id)?.region ?? id;
}

/**
 * What a place's row writes beside its name: the country an overseas region belongs to
 * (« Guadeloupe » — « France »), as the journal names it; nothing for any other place.
 */
export function placeNote(
  key: string,
  content: Pick<SearchContent, "search" | "recipes"> & {
    countries?: Array<{ countryCode: string; country: string }>;
  },
): string | undefined {
  const of = key[0] === "k" ? OVERSEAS[key.slice(2)] : undefined;
  if (!of) return undefined;
  return (
    content.recipes.find((r) => r.countryCode === of)?.country ??
    content.countries?.find((c) => c.countryCode === of)?.country ??
    of
  );
}

/** A place's name standing alone, out of the tree — as a tag. */
export function placeTag(key: string, content: Pick<SearchContent, "search" | "recipes">): string {
  return key[0] === "n"
    ? interpolate(content.search.places.countryNoRegion, {
        country: countryName(key.slice(2), content.recipes),
      })
    : placeLabel(key, content);
}

/**
 * The tree, built from the recipes: the aisles' culinary zones in their order (those with a recipe),
 * countries and regions alphabetical in the reading language — the names its cards write.
 */
export function placeTree(content: Pick<SearchContent, "search" | "recipes">): TreeNode[] {
  const { recipes } = content;
  const lang = langOf(content.search.locale);
  const byName = (a: string, b: string) => foldText(a).localeCompare(foldText(b), lang);
  return WORLD_ZONES.map((id) => {
    const inside = recipes.filter((r) => countryZone[r.countryCode] === id);
    const codes = [...new Set(inside.map((r) => r.countryCode))].sort((a, b) =>
      byName(countryName(a, recipes), countryName(b, recipes)),
    );
    return {
      value: `z:${id}`,
      children: codes.map((cc) => {
        const mine = inside.filter((r) => r.countryCode === cc);
        if (DETAILED_COUNTRIES[cc])
          return { value: `k:${cc}`, children: subdivisionNodes(cc, mine, byName) };
        const named = new Map(mine.flatMap((r) => (r.regionId ? [[r.regionId, r.region!]] : [])));
        const regions = [...named.keys()].sort((a, b) => byName(named.get(a)!, named.get(b)!));
        const rest = regions.length > 0 && mine.some((r) => !r.regionId);
        return {
          value: `k:${cc}`,
          children: [
            ...regions.map((rg) => ({ value: `r:${cc}|${rg}` })),
            ...(rest ? [{ value: `n:${cc}` }] : []),
          ],
        };
      }),
    };
  }).filter((c) => c.children.length > 0);
}

/**
 * A detailed country's branch: its regions, each with its departments, alphabetical in the reading
 * language — those its recipes lie in —, and `n:CC` for its recipes that name none.
 */
function subdivisionNodes(
  cc: string,
  mine: DemoRecipe[],
  byName: (a: string, b: string) => number,
): TreeNode[] {
  const named = new Map<string, string>();
  const under = new Map<string, Set<string>>();
  for (const r of mine) {
    const [top, ...rest] = r.subdivisions ?? [];
    if (!top) continue;
    named.set(top.id, top.name);
    const kids = under.get(top.id) ?? under.set(top.id, new Set()).get(top.id)!;
    for (const s of rest) {
      named.set(s.id, s.name);
      kids.add(s.id);
    }
  }
  const sorted = (ids: Iterable<string>) =>
    [...ids].sort((a, b) => byName(named.get(a)!, named.get(b)!));
  const nodes: TreeNode[] = sorted(under.keys()).map((id) => ({
    value: `s:${id}`,
    children: sorted(under.get(id)!).map((d) => ({ value: `s:${d}` })),
  }));
  return nodes.length > 0 && mine.some((r) => !r.subdivision)
    ? [...nodes, { value: `n:${cc}` }]
    : nodes;
}

/* ===== The facets, as the engine sees them ===== */

/** What the facets need to know about the reader. */
export interface SearchContext {
  isCooked: (id: string) => boolean;
  /** Countries with at least one stamped recipe */
  tasted: ReadonlySet<string>;
  season: Season;
}

const ALLERGEN_OF: Record<string, string> = {
  "no-gluten": "gluten",
  "no-milk": "milk",
  "no-nuts": "nuts",
  "no-peanut": "peanut",
  "no-egg": "egg",
  "no-fish": "fish",
  "no-shellfish": "shellfish",
  "no-soy": "soy",
  "no-sesame": "sesame",
  "no-celery": "celery",
};

/**
 * The allergies a card doesn't enter by hand: they are read from its key ingredients — what the
 * pantry says each one breaks — so the profile's fourteen allergens are all filters.
 */
const BREAKS_ONLY = new Set(["no-molluscs", "no-mustard", "no-lupin", "no-sulphites"]);
const breaksAllergy = (r: DemoRecipe, key: string) =>
  r.facets.ingredients.some((ref) => pantryStructures[ref]?.breaks?.includes(key));

export function searchFacets(ctx: SearchContext): FacetDef<DemoRecipe>[] {
  return [
    { id: "course", match: (r, v) => r.facets.courses.includes(v as never) },
    { id: "spirit", match: (r, v) => r.facets.spirit.includes(v as never) },
    // a ceiling: one pill at a time, « under it » passes
    { id: "total", match: (r, v) => r.facets.minutes.total <= Number(v) },
    { id: "active", match: (r, v) => r.facets.minutes.active <= Number(v) },
    // every « avec » required, every « sans » excluded
    { id: "with", mode: "all", match: (r, v) => r.facets.ingredients.includes(v) },
    { id: "without", mode: "all", match: (r, v) => !r.facets.ingredients.includes(v) },
    { id: "place", match: placeHit },
    { id: "ease", match: (r, v) => r.facets.ease === Number(v) },
    { id: "cost", match: (r, v) => r.facets.cost === Number(v) },
    { id: "protein", match: (r, v) => r.facets.protein === v },
    // every box of the diet adds a demand
    {
      id: "diet",
      mode: "all",
      match: (r, v) => {
        if (v === "vegetarian") return r.facets.diet === "vegetarian" || r.facets.diet === "vegan";
        if (v === "vegan") return r.facets.diet === "vegan";
        if (v === "no-pork") return !r.facets.pork;
        if (BREAKS_ONLY.has(v)) return !breaksAllergy(r, v);
        return !r.facets.allergens.includes(ALLERGEN_OF[v] as never);
      },
    },
    { id: "spice", match: (r, v) => r.facets.spice <= Number(v) },
    { id: "cooking", match: (r, v) => r.facets.cooking.includes(v as never) },
    // a dish of all year goes with every season
    {
      id: "season",
      match: (r, v) =>
        !r.facets.seasons.length ||
        r.facets.seasons.includes((v === "now" ? ctx.season : v) as Season),
    },
    { id: "occasion", match: (r, v) => r.facets.occasions.includes(v as never) },
    { id: "ahead", match: (r, v) => r.facets.ahead.includes(v as never) },
    {
      id: "journal",
      match: (r, v) =>
        v === "todo"
          ? !ctx.isCooked(r.id)
          : v === "done"
            ? ctx.isCooked(r.id)
            : !ctx.tasted.has(r.countryCode),
    },
  ];
}

/* ===== The typed query ===== */

/**
 * Whether a recipe answers the typed words (folded): its names, description, places, ingredients —
 * the card's words and the pantry's names in the reading language.
 */
export function queryHit(
  r: DemoRecipe,
  q: string,
  content: Pick<SearchContent, "pantry">,
): boolean {
  if (!q) return true;
  const texts = [
    r.title,
    r.native?.name,
    r.native?.romanized,
    r.subtitle,
    r.country,
    r.region,
    ...r.facets.ingredients.map((ref) => content.pantry[ref]?.name),
  ];
  return texts.some((t) => t && foldText(t).includes(q));
}

/* ===== Tags ===== */

/** A ticked value's tag, standing alone above the results. */
export function tagLabel(
  facet: string,
  v: string,
  ctx: SearchContext,
  content: SearchContent,
): string {
  const { search, pantry } = content;
  const time = () => formatMinutes(Number(v), content);
  const ingredient = () => pantry[v]?.name ?? v;
  switch (facet) {
    case "total":
      return interpolate(search.tags.total, { time: time() });
    case "active":
      return interpolate(search.tags.active, { time: time() });
    case "with":
      return interpolate(search.tags.with, { ingredient: ingredient() });
    case "without":
      return interpolate(search.tags.without, { ingredient: ingredient() });
    case "place":
      return placeTag(v, content);
    case "spice":
      return search.tags.spice[v as keyof SearchWords["tags"]["spice"]] ?? v;
    case "season":
      return v === "now"
        ? interpolate(search.tags.seasonNow, { season: search.seasons[ctx.season] })
        : valueLabel("season", v, content);
    default:
      return valueLabel(facet, v, content);
  }
}

/** The panels whose values AND together — their tags are joined by « ET ». */
export const AND_PANELS: ReadonlySet<PanelId> = new Set(["time", "ingredients", "diet"]);

/** The selection, emptied. */
export const EMPTY: FacetSelection = Object.fromEntries(
  Object.values(PANEL_FACETS)
    .flat()
    .map((id) => [id, []]),
);

/* ===== Sorting ===== */

export function sortRecipes(list: DemoRecipe[], sort: SortId, ctx: SearchContext): DemoRecipe[] {
  const f = (r: DemoRecipe) => r.facets;
  const by: Record<Exclude<SortId, "relevance">, (a: DemoRecipe, b: DemoRecipe) => number> = {
    quick: (a, b) => f(a).minutes.total - f(b).minutes.total,
    easy: (a, b) => f(a).ease - f(b).ease || f(a).minutes.active - f(b).minutes.active,
    cheap: (a, b) => f(a).cost - f(b).cost || f(a).minutes.total - f(b).minutes.total,
    // what you haven't cooked first, from countries you haven't tasted first
    discovery: (a, b) =>
      Number(ctx.isCooked(a.id)) - Number(ctx.isCooked(b.id)) ||
      Number(ctx.tasted.has(a.countryCode)) - Number(ctx.tasted.has(b.countryCode)),
  };
  return sort === "relevance" ? list : [...list].sort(by[sort]);
}

/** A time written as the journal writes it: « 45 min », « 2 h 30 », « 3 jours ». */
export function formatMinutes(m: number, content: Pick<SearchContent, "search">): string {
  return writeMinutes(m, content.search.time, content.search.locale);
}
