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
  pantry as frPantry,
  recipes as frRecipes,
  type Ahead,
  type Cooking,
  type Course,
  type DemoRecipe,
  type Occasion,
  type Protein,
  type Season,
  type Spirit,
} from "./data";
import { search as frSearch } from "./content/fr/search";
import {
  dressSearch,
  interpolate,
  writeMinutes,
  type FacetValues,
  type SearchContent,
  type SearchWords,
} from "./content/searchTexts";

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

/** TODO(i18n): the search's words in French, for the screens that don't read `useContent()` yet. */
const FR_SEARCH: SearchWords = dressSearch(searchStructures, frSearch);
/** TODO(i18n): what the functions below write from when the screens give them nothing — the French. */
const FR: SearchContent = { search: FR_SEARCH, recipes: frRecipes, pantry: frPantry };

/* ===== Values and their labels ===== */

/**
 * `[value, label]` for every facet whose values are a fixed list.
 * @deprecated TODO(i18n): the French — read `useContent().search.values`.
 */
export const VALUES: FacetValues = FR_SEARCH.values;

type ValueList = ReadonlyArray<readonly [string, string]>;

const label = (list: ValueList, v: string) => list.find((x) => x[0] === v)?.[1] ?? v;

/** A fixed facet's value's label, by its key — `diet` reads the allergies too. */
export function valueLabel(
  facet: string,
  v: string,
  content: Pick<SearchContent, "search"> = FR, // TODO(i18n): the screens pass their content
): string {
  const values = content.search.values as unknown as Record<string, ValueList | undefined>;
  if (facet === "diet") return label([...values.diet!, ...values.allergy!], v);
  return label(values[facet] ?? [], v);
}

/** A diet's name, by its key — the search's « Régime et allergies » wording. */
export function dietLabel(
  key: string,
  content: Pick<SearchContent, "search"> = FR, // TODO(i18n): the screens pass their content
): string {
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

/**
 * The facets of the column, in its order, with their titles.
 * @deprecated TODO(i18n): the French — read `useContent().search.panels`.
 */
export const PANELS: ReadonlyArray<readonly [PanelId, string]> = FR_SEARCH.panels;

/** A panel's title. */
export function panelTitle(
  id: PanelId,
  content: Pick<SearchContent, "search"> = FR, // TODO(i18n): the screens pass their content
): string {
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

/** The season it is, in the northern hemisphere — where the journal's kitchen stands. */
export function currentSeason(d = new Date()): Season {
  const m = d.getMonth();
  return m < 2 || m === 11 ? "winter" : m < 5 ? "spring" : m < 8 ? "summer" : "autumn";
}

/**
 * A season named inside a sentence (« De saison (été) »).
 * @deprecated TODO(i18n): the French — read `useContent().search.seasons`.
 */
export const SEASON_NAME: Record<Season, string> = FR_SEARCH.seasons;

/* ===== Places: zone › country › region ===== */

/**
 * Keys of the « Pays et région » tree: `z:southeast-asia`, `k:VN`, `r:VN|hanoi` (the `regionId`), and `n:KR` for a country's
 * recipes that name no region — the box that keeps ticking every region from ticking the country.
 */
export function placeHit(r: DemoRecipe, key: string): boolean {
  const body = key.slice(2);
  switch (key[0]) {
    case "z":
      return countryZone[r.countryCode] === body;
    case "k":
      return r.countryCode === body;
    case "n":
      return r.countryCode === body && !r.regionId;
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
  content: Pick<SearchContent, "search" | "recipes"> = FR, // TODO(i18n): the screens pass their content
): string {
  const { search, recipes } = content;
  const body = key.slice(2);
  if (key[0] === "z") return search.zones[body as WorldZone] ?? body;
  if (key[0] === "k") return countryName(body, recipes);
  if (key[0] === "n") return search.places.noRegion;
  const [cc, id] = body.split("|");
  return recipes.find((r) => r.countryCode === cc && r.regionId === id)?.region ?? id;
}

/**
 * A place's name standing alone, out of the tree — as a tag.
 *
 * TODO(i18n): a number stands for no content — it is the index `list.map(placeTag)` passes, which
 * the screens still do; it reads as the French. Drop it from the type once they pass their content.
 */
export function placeTag(
  key: string,
  content: Pick<SearchContent, "search" | "recipes"> | number = FR,
): string {
  const c = typeof content === "number" ? FR : content;
  return key[0] === "n"
    ? interpolate(c.search.places.countryNoRegion, {
        country: countryName(key.slice(2), c.recipes),
      })
    : placeLabel(key, c);
}

/**
 * The tree, built from the recipes: the aisles' culinary zones in their order (those with a recipe),
 * countries and regions alphabetical in the reading language — the names its cards write.
 */
export function placeTree(
  content: Pick<SearchContent, "search" | "recipes"> = FR, // TODO(i18n): the screens pass their content
): TreeNode[] {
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
 * The tree, in French.
 * @deprecated TODO(i18n): read `placeTree(useContent())` — the order follows the language.
 */
export const PLACE_TREE: TreeNode[] = placeTree(FR);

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
  content: Pick<SearchContent, "pantry"> = FR, // TODO(i18n): the screens pass their content
): boolean {
  if (!q) return true;
  const texts = [
    r.title,
    r.native,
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
  content: SearchContent = FR, // TODO(i18n): the screens pass their content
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
export function formatMinutes(
  m: number,
  content: Pick<SearchContent, "search"> = FR, // TODO(i18n): the screens pass their content
): string {
  return writeMinutes(m, content.search.time, content.search.locale);
}

/** @deprecated TODO(i18n): the French — read `useContent().search.meta.ease`. */
export const EASE_LABEL: Record<number, string> = FR_SEARCH.meta.ease;
/** @deprecated TODO(i18n): the French — read `useContent().search.meta.cost`. */
export const COST_LABEL: Record<number, string> = FR_SEARCH.meta.cost;
/** @deprecated TODO(i18n): the French — read `useContent().search.meta.spice`. */
export const SPICE_LABEL: Record<number, string> = FR_SEARCH.meta.spice;

/**
 * Keywords that call up a protein from the search field (« poulet » → Volaille).
 * @deprecated TODO(i18n): the French — read `useContent().search.proteinWords`.
 */
export const PROTEIN_WORDS: Record<string, string[]> = FR_SEARCH.proteinWords;
