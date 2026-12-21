import type { FacetSelection } from "@atlas-gourmand/ui";
import type { Ahead, Cooking, Course, Occasion, Protein, Season, Spirit } from "../content/data";
import type { SearchWords } from "../content/searchTexts";

/*
 * What the faceted search is made of, in every language — pure, without the content: the facets'
 * values and their order, the panels, the sorts, which facets a panel holds. The content dresses
 * them in its words (`dressSearch`); the engine and the screens read them over a slice.
 */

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
export function valueLabel(facet: string, v: string, content: { search: SearchWords }): string {
  const values = content.search.values as unknown as Record<string, ValueList | undefined>;
  if (facet === "diet") return label([...values.diet!, ...values.allergy!], v);
  return label(values[facet] ?? [], v);
}

/** A diet's name, by its key — the search's « Régime et allergies » wording. */
export function dietLabel(key: string, content: { search: SearchWords }): string {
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
export function panelTitle(id: PanelId, content: { search: SearchWords }): string {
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

/** The panels whose values AND together — their tags are joined by « ET ». */
export const AND_PANELS: ReadonlySet<PanelId> = new Set(["time", "ingredients", "diet"]);

/** The selection, emptied. */
export const EMPTY: FacetSelection = Object.fromEntries(
  Object.values(PANEL_FACETS)
    .flat()
    .map((id) => [id, []]),
);
