import {
  DEFAULT_DISPLAY,
  mergeBaskets,
  type BasketLine,
  type DisplayPrefs,
  type IngredientChoice,
  type StoreLayout,
} from "@atlas-gourmand/ui";
import type { CookedStamp } from "@atlas-gourmand/site/content";

/*
 * The visitor's journal: everything the site keeps from one visit to the next. Without an account it
 * lives on the device; signed in, on the account — the fake auth service's (`auth.ts`). One shape for
 * both, so a sign-in only has to merge two of them (`mergeJournals`). Words never go in here: refs,
 * ids, ISO dates and numbers only, so a journal reads the same in every language.
 */

/* ===== Preferences ========================================================== */

/** The regime: one at a time, omnivore unless said otherwise. */
export const REGIMES = ["omnivore", "pescatarian", "vegetarian", "vegan"] as const;
export type Regime = (typeof REGIMES)[number];

/**
 * What the reader avoids besides, as the pantry's `breaks` keys (`data.ts`): cumulative, in the
 * profile's order — the meats, then what swims, then the rest. Pork is not a red meat.
 */
export const AVOIDS = [
  "no-red-meat",
  "no-pork",
  "no-alcohol",
  "no-poultry",
  "no-offal",
  "no-fish",
  "no-seafood",
  "no-milk",
  "no-gluten",
  "no-alliums",
  "no-coriander",
  "no-mushroom",
] as const;
export type Avoid = (typeof AVOIDS)[number];

/** What each regime already leaves out: those « sans » show ticked and locked, « compris ». */
export const REGIME_IMPLIES: Record<Regime, readonly Avoid[]> = {
  omnivore: [],
  pescatarian: ["no-red-meat", "no-pork", "no-poultry", "no-offal"],
  vegetarian: ["no-red-meat", "no-pork", "no-poultry", "no-offal", "no-fish", "no-seafood"],
  vegan: ["no-red-meat", "no-pork", "no-poultry", "no-offal", "no-fish", "no-seafood", "no-milk"],
};

/**
 * The allergies: the fourteen allergens EU labeling lists, as `breaks` keys. Stronger than a
 * choice: a recipe that can't do without one says so in red, and the search leaves it out.
 */
export const ALLERGENS = [
  "no-sesame",
  "no-peanut",
  "no-nuts",
  "no-celery",
  "no-shellfish",
  "no-molluscs",
  "no-fish",
  "no-milk",
  "no-egg",
  "no-gluten",
  "no-soy",
  "no-mustard",
  "no-lupin",
  "no-sulphites",
] as const;
export type Allergen = (typeof ALLERGENS)[number];

/** The measures the converter offers first besides the metric ones (`groupUnits`' sections). */
export const MEASURE_SYSTEMS = ["fr", "us", "uk", "au"] as const;
export type MeasureSystem = (typeof MEASURE_SYSTEMS)[number];

export interface Prefs {
  regime: Regime;
  /** What the reader avoids besides the regime, never one it already implies */
  avoid: Avoid[];
  allergies: Allergen[];
  /** The servings a recipe opens with — `null`: as the recipe writes it */
  servings: number | null;
  /** A fan oven takes the recipes' temperatures 20 °C lower */
  oven: "fan" | "conventional";
  /** The store the shopping list opens in (`stores`' layout id) */
  store: string;
  /** The measures read besides the metric ones, French household ones first */
  measures: MeasureSystem[];
  /** « De saison » follows it */
  hemisphere: "north" | "south";
}

export const DEFAULT_PREFS: Prefs = {
  regime: "omnivore",
  avoid: [],
  allergies: [],
  servings: null,
  oven: "fan",
  store: "supermarket",
  measures: ["fr"],
  hemisphere: "north",
};

/** The servings a reader may ask for by default. */
export const SERVINGS_RANGE = { min: 1, max: 12 } as const;

/** Every « sans » in force: the regime's, then the reader's own. */
export function avoided(prefs: Pick<Prefs, "regime" | "avoid">): Avoid[] {
  const implied = REGIME_IMPLIES[prefs.regime];
  return AVOIDS.filter((a) => implied.includes(a) || prefs.avoid.includes(a));
}

/**
 * What a recipe adapts to: the `breaks` keys a foodstuff mustn't carry — the regime's own key (an
 * egg breaks « vegan » alone), every « sans », then the allergies. Allergies last, so a page can
 * tell them apart (`isAllergy`).
 */
export function dietsOf(prefs: Pick<Prefs, "regime" | "avoid" | "allergies">): string[] {
  const keys: string[] = prefs.regime === "omnivore" ? [] : [prefs.regime];
  for (const k of [...avoided(prefs), ...prefs.allergies]) if (!keys.includes(k)) keys.push(k);
  return keys;
}

/** A `breaks` key the reader declared as an allergy. */
export const isAllergy = (prefs: Pick<Prefs, "allergies">, key: string) =>
  (prefs.allergies as string[]).includes(key);

/* ===== What happened: the history labels are computed from ================== */

/** A sheet of the encyclopedia, opened (a preview doesn't count): the first time only. */
export interface SheetOpened {
  tab: "ingredients" | "utensils" | "gestures";
  id: string;
  date: string;
}

/**
 * What the journal keeps besides the stamps, each the first time it happened, dated: what the
 * labels (`labels.ts`) are computed from, so a label added later counts the past too.
 */
export interface History {
  sheets: SheetOpened[];
  /** The map opened down to a region */
  mapRegion?: string;
  /** A conversion that used a unit of that system */
  conversions: Partial<Record<"us" | "uk" | "au", string>>;
  /** Recipes poured into the shopping list */
  filled: Array<{ recipe: string; date: string }>;
  /** A preparation poured in by the batch */
  preparation?: { recipe: string; date: string };
  /** A shopping list checked down to its last line, and where */
  listsDone: Array<{ store: string; date: string }>;
  /** A store's aisles arranged */
  arranged?: string;
  /** A line checked in a world grocery */
  worldShop?: { store: string; date: string };
}

export const EMPTY_HISTORY: History = { sheets: [], conversions: {}, filled: [], listsDone: [] };

/* ===== The journal ========================================================== */

export interface JournalData {
  /** The stamped recipes, most recent first; a recipe cooked again counts again in `cookedTimes` */
  cooked: CookedStamp[];
  /** How many times each recipe was stamped — « cuisinée 3 fois » */
  cookedTimes: Record<string, number>;
  /** Recipe ids, most recently kept first */
  favorites: string[];
  history: History;
  prefs: Prefs;
  display: DisplayPrefs;
  /** The reader's choice on each recipe */
  choices: Record<string, IngredientChoice>;
  basket: BasketLine[];
  /** The basket's checked lines */
  checked: string[];
  /** Every store as the reader arranged it */
  layouts: Record<string, StoreLayout>;
  /** The labels already seen — one not seen yet puts a dot on the header's icon */
  seenLabels: string[];
}

export function emptyJournal(
  basket: BasketLine[] = [],
  layouts: Record<string, StoreLayout> = {},
): JournalData {
  return {
    cooked: [],
    cookedTimes: {},
    favorites: [],
    history: EMPTY_HISTORY,
    prefs: DEFAULT_PREFS,
    display: DEFAULT_DISPLAY,
    choices: {},
    basket,
    checked: [],
    layouts,
    seenLabels: [],
  };
}

/**
 * A journal read back from storage, written by an older version or by hand: every field it lacks
 * takes its default, so nothing downstream meets an `undefined`.
 */
export function reviveJournal(
  raw: Partial<JournalData> | undefined,
  base: JournalData,
): JournalData {
  if (!raw || typeof raw !== "object") return base;
  return {
    ...base,
    ...raw,
    history: { ...EMPTY_HISTORY, ...raw.history, conversions: { ...raw.history?.conversions } },
    prefs: { ...DEFAULT_PREFS, ...raw.prefs },
    display: { ...DEFAULT_DISPLAY, ...raw.display },
  };
}

/** The earlier of two ISO dates; a missing one gives way. */
const earlier = (a?: string, b?: string) => (!a ? b : !b ? a : a <= b ? a : b);

/** Two dated lists made one, keyed: each key once, at its earliest date. */
function unionDated<T extends { date: string }>(a: T[], b: T[], key: (x: T) => string): T[] {
  const out = new Map<string, T>();
  for (const x of [...a, ...b]) {
    const k = key(x);
    const had = out.get(k);
    if (!had || x.date < had.date) out.set(k, x);
  }
  return [...out.values()];
}

export function mergeHistory(a: History, b: History): History {
  const conversions: History["conversions"] = { ...a.conversions };
  for (const [sys, date] of Object.entries(b.conversions) as Array<["us" | "uk" | "au", string]>)
    conversions[sys] = earlier(conversions[sys], date);
  const firstOf = <T extends { date: string }>(x?: T, y?: T) =>
    !x ? y : !y ? x : x.date <= y.date ? x : y;
  return {
    sheets: unionDated(a.sheets, b.sheets, (s) => `${s.tab}|${s.id}`),
    mapRegion: earlier(a.mapRegion, b.mapRegion),
    conversions,
    filled: [...a.filled, ...b.filled].sort((x, y) => x.date.localeCompare(y.date)),
    preparation: firstOf(a.preparation, b.preparation),
    listsDone: [...a.listsDone, ...b.listsDone].sort((x, y) => x.date.localeCompare(y.date)),
    arranged: earlier(a.arranged, b.arranged),
    worldShop: firstOf(a.worldShop, b.worldShop),
  };
}

/** What a sign-in brought from the device — the banner says it. */
export interface MergeReport {
  /** Stamps the account didn't have */
  stamps: number;
  /** Shopping-list lines the account didn't have */
  lines: number;
}

/**
 * The device's journal joined to the account's, at sign-in, without a question: the stamps and the
 * favorites gathered (a stamp keeps its earliest date), the history too — so the labels earned on
 * the device count —, the basket summed line by line. The account's preferences and display win;
 * the device only fills in a recipe's choice or a store's arrangement the account never made.
 */
export function mergeJournals(
  account: JournalData,
  device: JournalData,
): { journal: JournalData; report: MergeReport } {
  const stamps = unionDated(account.cooked, device.cooked, (c) => c.id).sort((x, y) =>
    y.date.localeCompare(x.date),
  );
  const newStamps = device.cooked.filter((c) => !account.cooked.some((a) => a.id === c.id)).length;
  const cookedTimes = { ...account.cookedTimes };
  for (const [id, n] of Object.entries(device.cookedTimes))
    cookedTimes[id] = (cookedTimes[id] ?? 0) + n;
  const { basket, added } = mergeBaskets(account.basket, device.basket);
  return {
    journal: {
      cooked: stamps,
      cookedTimes,
      favorites: [...new Set([...account.favorites, ...device.favorites])],
      history: mergeHistory(account.history, device.history),
      prefs: account.prefs,
      display: account.display,
      choices: { ...device.choices, ...account.choices },
      basket,
      checked: [...new Set([...account.checked, ...device.checked])],
      layouts: { ...device.layouts, ...account.layouts },
      seenLabels: [...new Set([...account.seenLabels, ...device.seenLabels])],
    },
    report: { stamps: newStamps, lines: added },
  };
}

/** A journal holds something worth keeping — a stamp, a favorite, a line, a step of history. */
export function hasContent(j: JournalData): boolean {
  const h = j.history;
  return (
    j.cooked.length > 0 ||
    j.favorites.length > 0 ||
    h.sheets.length > 0 ||
    h.filled.length > 0 ||
    h.listsDone.length > 0
  );
}
