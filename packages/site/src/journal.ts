import {
  DEFAULT_DISPLAY,
  grammarOf,
  AISLES,
  mergeBaskets,
  PSEUDO,
  storeArrangement,
  WORLD_ZONES,
  pseudoWords,
  type BasketEntry,
  type DisplayPrefs,
  type IngredientChoice,
  type Locale,
  type StoreArrangement,
  type StoreKind,
  type Unit,
} from "@atlas-gourmand/ui";

/*
 * The reader's journal: everything the site keeps from one visit to the next — the stamps, the
 * favorites, the history the labels are computed from, the preferences, the display, the choices
 * left on each recipe, the basket and the stores' arrangements. Without an account it lives on the
 * device; signed in, on the account (`AccountService`, `./account.ts`). One shape for both, so a
 * sign-in only has to merge two of them (`mergeJournals`, which the backend applies by the same
 * rules). Refs, ids, ISO dates and numbers only, never a word, so a journal reads the same in every
 * language. No content and no component: the site's client bundle imports it.
 */

/* ===== The recipes' part ================================================== */

/** A recipe stamped in the journal: the recipe, and the day it was first made. */
export interface CookedStamp {
  id: string;
  /**
   * The day it was first made, as an ISO date (« 2026-09-04 », `isoDate()`): the journal writes
   * it in the reader's language only when it shows it (`formatStampDate`). A stamp from an earlier
   * visit may still hold the date as French wrote it (« 4 septembre 2026 »), and is shown as it is.
   */
  date: string;
}

/** The recipes' part of the journal: the stamps, how many times, and the choices left on each. */
export interface RecipeJournal {
  /** The stamped recipes, most recent first — one stamp per recipe, its first day kept */
  cooked: CookedStamp[];
  /**
   * How many times each recipe was cooked — « cuisinée 3 fois »: 1 once stamped, one more each time
   * the cooking mode sees every step of an already-stamped recipe done (`stampJournal`'s `again`)
   */
  cookedTimes: Record<string, number>;
  /** The reader's choice on each recipe, by recipe id */
  choices: Record<string, IngredientChoice>;
}

/** A day as an ISO date, `YYYY-MM-DD` — in the cook's own time zone: the day they cooked. */
export function isoDate(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** One date format per `Intl` locale, made the first time it is asked for. */
const STAMP_DATES = new Map<string, Intl.DateTimeFormat>();

/**
 * An ISO date as you'd write it by hand in the journal, in the reader's language: « 4 septembre
 * 2026 », "September 4, 2026" — the pseudo-locale's mirrored like its other words. Anything that
 * isn't an ISO date (a date stored by an earlier visit, already written out) is returned as it is.
 */
export function formatStampDate(date: string, locale: Locale = "fr"): string {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!day) return date;
  const { intl } = grammarOf(locale);
  let format = STAMP_DATES.get(intl);
  if (!format) {
    // The day is read in UTC and written in UTC: no time zone can move it to the day before.
    format = new Intl.DateTimeFormat(intl, {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
    STAMP_DATES.set(intl, format);
  }
  const text = format.format(new Date(Date.UTC(+day[1], +day[2] - 1, +day[3])));
  return locale === PSEUDO ? pseudoWords(text) : text;
}

export interface StampOptions {
  /** The day (ISO) — today by default */
  date?: string;
  /**
   * The cooking mode's word that the recipe was cooked once more: an already-stamped recipe counts
   * again (`cookedTimes` + 1), its first day kept. Without it, a recipe the journal holds is left
   * as it is — the recipe page's stamp is a gesture made once.
   */
  again?: boolean;
}

/**
 * A recipe stamped in a journal, on a day (today by default). A journal can't be un-stamped; a
 * recipe it already holds counts again only on the cooking mode's word (`again`).
 */
export function stampJournal<J extends RecipeJournal>(
  journal: J,
  id: string,
  { date = isoDate(), again = false }: StampOptions = {},
): J {
  const times = { ...journal.cookedTimes, [id]: (journal.cookedTimes[id] ?? 0) + 1 };
  if (journal.cooked.some((c) => c.id === id))
    return again ? { ...journal, cookedTimes: times } : journal;
  return { ...journal, cooked: [{ id, date }, ...journal.cooked], cookedTimes: times };
}

/* ===== Preferences ========================================================== */

/** The regime: one at a time, omnivore unless said otherwise. */
export const REGIMES = ["omnivore", "pescatarian", "vegetarian", "vegan"] as const;
export type Regime = (typeof REGIMES)[number];

/**
 * What the reader avoids besides, as the pantry's `breaks` keys: cumulative, in the profile's order
 * — the meats, then what swims, then the rest. Pork is not a red meat.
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
  /** The servings a recipe never cooked opens with — `null`: as the recipe writes it */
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
 * labels (`labelStates`) are computed from, so a label added later counts the past too.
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

/** The whole journal: the recipes' part (`RecipeJournal`), and everything else the site keeps. */
export interface JournalData extends RecipeJournal {
  /** Recipe ids, most recently kept first */
  favorites: string[];
  history: History;
  prefs: Prefs;
  display: DisplayPrefs;
  basket: BasketEntry[];
  /** The basket's checked lines */
  checked: string[];
  /** Every store as the reader arranged it */
  layouts: Record<string, StoreArrangement>;
  /** The labels already seen — one not seen yet puts a dot on the header's icon */
  seenLabels: string[];
}

/** A journal nobody wrote in — the basket and the stores' layouts an app starts from, if any. */
export function emptyJournal(
  basket: BasketEntry[] = [],
  layouts: Record<string, StoreArrangement> = {},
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

const isObject = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);

/**
 * A journal read back from storage, written by an earlier version or by hand: every field it lacks
 * takes its default (a device journal of M03–M05 holds `cooked`, `cookedTimes` and `choices`
 * alone), so nothing downstream meets an `undefined`. Fields it doesn't know are kept.
 */
export function reviveJournal(raw: unknown, base: JournalData = emptyJournal()): JournalData {
  if (!isObject(raw)) return base;
  const j = raw as Partial<JournalData>;
  const history = isObject(j.history) ? (j.history as Partial<History>) : {};
  return {
    ...base,
    ...j,
    history: {
      ...EMPTY_HISTORY,
      ...history,
      conversions: { ...(isObject(history.conversions) ? history.conversions : {}) },
    },
    prefs: { ...DEFAULT_PREFS, ...(isObject(j.prefs) ? j.prefs : {}) },
    display: { ...DEFAULT_DISPLAY, ...(isObject(j.display) ? j.display : {}) },
    basket: Array.isArray(j.basket) ? reviveBasket(j.basket) : base.basket,
    checked: keys(j.checked).slice(0, MAX_LINES),
    layouts: isObject(j.layouts) ? reviveLayouts(j.layouts) : base.layouts,
  };
}

/** A ref, an id: lowercase words joined by single hyphens — what the API accepts (#206). */
export const JOURNAL_KEY = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const KEY = JOURNAL_KEY;
const isKey = (v: unknown): v is string => typeof v === "string" && v.length <= 64 && KEY.test(v);

/** A buying criterion's key: the recipe line that wrote it, `<recipe>:<group>:<ref>`. */
export const isNoteKey = (note: unknown): note is string => {
  if (typeof note !== "string" || note.length > 200) return false;
  const parts = note.split(":");
  return parts.length >= 1 && parts.length <= 4 && parts.every(isKey);
};

/** The units a basket's amount may carry — the recipes' `Unit`, or none. */
const UNITS: Record<Unit, true> = {
  g: true,
  kg: true,
  ml: true,
  cl: true,
  dl: true,
  l: true,
  tbsp: true,
  tsp: true,
  bunch: true,
  clove: true,
  leaf: true,
  branch: true,
  stem: true,
  sprig: true,
  stick: true,
  piece: true,
  slice: true,
  packet: true,
};
/** The units a basket's amount may carry beside none — the API's list must say the same. */
export const BASKET_UNITS = Object.keys(UNITS) as Unit[];
const isUnit = (v: unknown): v is BasketEntry["amounts"][number]["unit"] =>
  v === "" || (typeof v === "string" && Object.hasOwn(UNITS, v));

/** What the API keeps of a basket, and refuses beyond (#206). */
const MAX_LINES = 300;
const MAX_NOTES = 20;

/**
 * The basket as the journal keeps it, whatever an earlier version wrote: refs, amounts and the
 * keys of the lines that brought a criterion — a catalog name, an aisle, a criterion written in
 * words are dropped (M07, #196), and so is a line that isn't one. Two amounts in one unit are
 * summed: the API takes each unit once a line.
 */
function reviveBasket(raw: unknown[]): BasketEntry[] {
  const out: BasketEntry[] = [];
  for (const line of raw) {
    if (out.length === MAX_LINES) break;
    if (!isObject(line) || !isKey(line.ref)) continue;
    if (out.some((l) => l.ref === line.ref)) continue;
    const amounts: BasketEntry["amounts"] = [];
    for (const a of Array.isArray(line.amounts) ? line.amounts : []) {
      if (!isObject(a) || typeof a.qty !== "number" || !Number.isFinite(a.qty) || a.qty <= 0)
        continue;
      const unit = a.unit === undefined ? "" : a.unit;
      if (!isUnit(unit)) continue;
      const same = amounts.find((m) => m.unit === unit);
      if (same) same.qty += a.qty;
      else amounts.push({ qty: a.qty, unit });
    }
    const notes = [
      ...new Set((Array.isArray(line.notes) ? line.notes : []).filter(isNoteKey)),
    ].slice(0, MAX_NOTES);
    out.push({ ref: line.ref, amounts, notes });
  }
  return out;
}

/** A list of keys, each once. */
const keys = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter(isKey))] : []);

/** A record of keys to keys (`moves`) or to lists of keys (`lineOrder`), 300 entries at most. */
function keyed<T>(
  v: unknown,
  value: (x: unknown) => T | undefined,
  isKeyOf: (k: string) => boolean = isKey,
): Record<string, T> {
  const out: Record<string, T> = {};
  if (!isObject(v)) return out;
  for (const [k, x] of Object.entries(v)) {
    if (Object.keys(out).length === MAX_LINES) break;
    const kept = isKeyOf(k) ? value(x) : undefined;
    if (kept !== undefined) out[k] = kept;
  }
  return out;
}

/** The stores the content walks the list through — the only ones the API keeps an arrangement for. */
export const STORE_IDS = ["supermarket", "market", "asian-grocery"] as const;

/** Each of those stores' kind — what the labels read of a store (« Épicerie du monde »). */
export const STORE_KINDS: Readonly<Record<(typeof STORE_IDS)[number], StoreKind>> = {
  supermarket: "classic",
  market: "classic",
  "asian-grocery": "world",
};

/** A shelf a store may arrange: one of the site's aisles, or a world zone. */
const SHELVES: ReadonlySet<string> = new Set<string>([...AISLES, ...WORLD_ZONES]);
const isShelf = (v: unknown): v is string => typeof v === "string" && SHELVES.has(v);
const shelves = (v: unknown): string[] => keys(v).filter(isShelf);

/**
 * The stores' arrangements as the journal keeps them: their codes alone, no name nor kind, each
 * list once per key, only the content's stores and the site's shelves — what the API accepts, so a
 * stale or tampered device never has its merge refused.
 */
function reviveLayouts(raw: Record<string, unknown>): Record<string, StoreArrangement> {
  const out: Record<string, StoreArrangement> = {};
  for (const [id, layout] of Object.entries(raw)) {
    if (!(STORE_IDS as readonly string[]).includes(id) || !isObject(layout)) continue;
    out[id] = storeArrangement({
      id,
      order: shelves(layout.order) as StoreArrangement["order"],
      hidden: shelves(layout.hidden) as StoreArrangement["hidden"],
      moves: keyed(layout.moves, (x) => (isShelf(x) ? x : undefined)) as StoreArrangement["moves"],
      lineOrder: keyed(
        layout.lineOrder,
        // The API takes 300 refs a shelf at most, like the basket's lines.
        (x) => (Array.isArray(x) ? keys(x).slice(0, MAX_LINES) : undefined),
        isShelf,
      ) as StoreArrangement["lineOrder"],
      zoneOrder: keys(layout.zoneOrder).filter((z) =>
        (WORLD_ZONES as readonly string[]).includes(z),
      ) as StoreArrangement["zoneOrder"],
    });
  }
  return out;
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

/** Two histories made one: each thing that happened once, at its earliest date. */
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
  /** Labels the account hadn't earned */
  labels: number;
  /** Shopping-list lines the account didn't have */
  lines: number;
}

/**
 * The device's journal joined to the account's, at sign-in, without a question: the stamps and the
 * favorites gathered (a stamp keeps its earliest date, the counts summed — the device holds only
 * what was cooked since the last merge), the history too — so the labels earned on the device count
 * —, the basket summed line by line. The account's preferences and display win; the device only
 * fills in a recipe's choice or a store's arrangement the account never made. `labelsOf` names the
 * labels a journal has earned (`labelStates` over the content's facts), to count those that came.
 */
export function mergeJournals(
  account: JournalData,
  device: JournalData,
  labelsOf?: (journal: JournalData) => string[],
): { journal: JournalData; report: MergeReport } {
  const stamps = unionDated(account.cooked, device.cooked, (c) => c.id).sort((x, y) =>
    y.date.localeCompare(x.date),
  );
  const newStamps = device.cooked.filter((c) => !account.cooked.some((a) => a.id === c.id)).length;
  const cookedTimes = { ...account.cookedTimes };
  for (const [id, n] of Object.entries(device.cookedTimes))
    cookedTimes[id] = (cookedTimes[id] ?? 0) + n;
  const { basket, added } = mergeBaskets(account.basket, device.basket);
  const journal: JournalData = {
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
  };
  const before = new Set(labelsOf?.(account) ?? []);
  const labels = labelsOf ? labelsOf(journal).filter((id) => !before.has(id)).length : 0;
  return { journal, report: { stamps: newStamps, labels, lines: added } };
}

/**
 * A journal holds something worth keeping: a stamp, a favorite, a store arranged, a step of history.
 * Its basket is the caller's to weigh: the mockup's starts filled.
 */
export function hasContent(j: JournalData): boolean {
  const h = j.history;
  return (
    j.cooked.length > 0 ||
    j.favorites.length > 0 ||
    h.sheets.length > 0 ||
    h.filled.length > 0 ||
    h.listsDone.length > 0 ||
    !!h.mapRegion ||
    Object.keys(h.conversions).length > 0 ||
    !!h.preparation ||
    !!h.arranged ||
    !!h.worldShop ||
    Object.keys(j.layouts).length > 0
  );
}

/* ===== One write ============================================================ */

/**
 * One change to a journal, as the account's service is asked for it: earn or count a stamp, keep
 * or drop a favorite, replace the preferences, the display, a recipe's choice or a store's layout,
 * add to the history, mark labels seen, replace the basket. The additive ones commute (a stamp, a
 * favorite, the history, the labels seen); the others are the last write's.
 */
export type JournalOp =
  | { kind: "stamp"; recipe: string; date: string; again?: boolean }
  | { kind: "favorite"; recipe: string; kept: boolean }
  | { kind: "prefs"; prefs: Prefs }
  | { kind: "display"; display: DisplayPrefs }
  | { kind: "choice"; recipe: string; choice: IngredientChoice | null }
  | { kind: "history"; history: Partial<History> }
  | { kind: "seenLabels"; labels: string[] }
  | { kind: "basket"; basket: BasketEntry[]; checked: string[] }
  | { kind: "layout"; store: string; layout: StoreArrangement };

/** A journal with one write applied — what the account's service does with it, and the device too. */
export function applyJournalOp(j: JournalData, op: JournalOp): JournalData {
  switch (op.kind) {
    case "stamp":
      return stampJournal(j, op.recipe, { date: op.date, again: op.again });
    case "favorite": {
      const rest = j.favorites.filter((f) => f !== op.recipe);
      return { ...j, favorites: op.kept ? [op.recipe, ...rest] : rest };
    }
    case "prefs":
      return { ...j, prefs: op.prefs };
    case "display":
      return { ...j, display: op.display };
    case "choice": {
      const choices = { ...j.choices };
      if (op.choice) choices[op.recipe] = op.choice;
      else delete choices[op.recipe];
      return { ...j, choices };
    }
    case "history":
      return {
        ...j,
        history: mergeHistory(j.history, {
          ...EMPTY_HISTORY,
          ...op.history,
          conversions: { ...op.history.conversions },
        }),
      };
    case "seenLabels":
      return { ...j, seenLabels: [...new Set([...j.seenLabels, ...op.labels])] };
    case "basket":
      return { ...j, basket: op.basket, checked: op.checked };
    case "layout":
      return { ...j, layouts: { ...j.layouts, [op.store]: op.layout } };
  }
}
