import { STORE_KINDS, type JournalData } from "./journal";

/*
 * « Tes étiquettes » — the luggage labels a journal earns, like the ones pasted on a trunk at every
 * port. Each is computed from what the journal keeps (the stamps and the history), never stored: a
 * rule added later counts the past too, and a sign-in that merges two journals merges their labels
 * with them. The rules read no content: what they need to know of the recipes and the sheets comes
 * as `LabelFacts`, which the content writes (`labelFacts()` in `@atlas-gourmand/site/content`) and
 * a page carries. The labels' cuts, inks, slugs, briefs, pictures and words are the content's
 * (`labelStructures`, a page's `LabelEntry`).
 */

export const LABEL_FAMILIES = ["cook", "gesture", "explore", "shop"] as const;
export type LabelFamily = (typeof LABEL_FAMILIES)[number];

/** A luggage label's cut — the placeholder takes it, and so does the image. */
export type LabelShape = "round" | "oval" | "rect" | "tall";

/** The 21 labels, in the catalog's order: six to cook, five gestures, five to explore, five to shop. */
export const LABEL_IDS = [
  "first-departure",
  "five-ports",
  "ten-covers",
  "southeast-asia",
  "whole-family",
  "grand-tour",
  "sharp-blade",
  "golden-pestle",
  "patience",
  "light-hand",
  "five-gestures",
  "bookworm",
  "herbalist",
  "cartographer",
  "measure-changer",
  "three-tabs",
  "full-basket",
  "list-done",
  "your-way",
  "world-grocery",
  "made-ahead",
] as const;
export type LabelId = (typeof LABEL_IDS)[number];

/** The gestures' families a label counts: cutting, pounding, keeping, binding. */
export type GestureFamily = "cut" | "cook" | "bind" | "pound" | "keep";

/** What the rules know of one recipe. */
export interface LabelRecipeFact {
  countryCode: string;
  /** The culinary zone its country stands in (`WorldZone`) */
  zone?: string;
  /** The inhabited continent that zone stands on — the Americas count as one */
  continent?: string;
  /** The gestures it asks for, by family */
  gestures: GestureFamily[];
  /** The recipe it declines, if it is a declination */
  mother?: string;
}

/** What the rules know of the content — the recipes they may meet, the sheets that are plants'. */
export interface LabelFacts {
  recipes: Record<string, LabelRecipeFact>;
  /** The ingredients whose sheet opens on « Botanique » */
  plants: string[];
}

/** What earned a label, written by hand beside it. */
export type LabelVia =
  | { kind: "recipe"; id: string }
  | { kind: "sheets"; count: number }
  | { kind: "store"; id: string }
  | { kind: "region" };

export interface LabelState {
  id: LabelId;
  /** The day it was earned (ISO), and what earned it */
  earned?: { date: string; via?: LabelVia };
  /** How far along a label not earned yet is */
  progress: { n: number; of: number };
}

/** The store kinds the rules tell apart: a world grocery's checks count for « Épicerie du monde ». */
export type StoreKind = "classic" | "world";

/** A stamp in the order it was struck, with what the rules read of its recipe. */
interface Struck extends LabelRecipeFact {
  id: string;
  date: string;
}

const CONTINENTS = 5;

/**
 * The first stamp at which a count reaches its goal — `count` gives the running count after each
 * stamp, oldest first.
 */
function firstReaching(
  struck: Struck[],
  of: number,
  count: (upTo: Struck[]) => number,
): LabelState["earned"] {
  for (let k = 0; k < struck.length; k++)
    if (count(struck.slice(0, k + 1)) >= of)
      return { date: struck[k].date, via: { kind: "recipe", id: struck[k].id } };
  return undefined;
}

const distinct = <T>(xs: T[]) => new Set(xs).size;

/** The families: each mother, and her declinations. */
function familiesOf(facts: LabelFacts): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const [id, r] of Object.entries(facts.recipes))
    if (r.mother) out.set(r.mother, [...(out.get(r.mother) ?? []), id]);
  return out;
}

/**
 * Every label's state, from a journal and the content's facts: earned (when, and through what) or
 * how far along. `kinds` says what each store is — a world grocery's checks count for « Épicerie du
 * monde ». A stamp of a recipe the facts don't know counts for nothing.
 */
export function labelStates(
  journal: Pick<JournalData, "cooked" | "history">,
  facts: LabelFacts,
  kinds: Readonly<Record<string, StoreKind>> = STORE_KINDS,
): LabelState[] {
  const struck: Struck[] = [...journal.cooked]
    .sort((a, b) => a.date.localeCompare(b.date))
    .flatMap((c) => {
      const r = facts.recipes[c.id];
      return r ? [{ ...r, id: c.id, date: c.date }] : [];
    });
  const h = journal.history;
  const all = struck;
  const countries = (xs: Struck[]) => distinct(xs.map((x) => x.countryCode));
  const inZone = (xs: Struck[]) =>
    distinct(xs.filter((x) => x.zone === "southeast-asia").map((x) => x.countryCode));
  const continents = (xs: Struck[]) => distinct(xs.flatMap((x) => x.continent ?? []));
  const withGesture = (f: GestureFamily) => (xs: Struck[]) =>
    distinct(xs.filter((x) => x.gestures.includes(f)).map((x) => x.id));
  const gestureFamilies = (xs: Struck[]) => distinct(xs.flatMap((x) => x.gestures));
  const fams = familiesOf(facts);
  const bestFamily = (xs: Struck[]) => {
    let best = { n: 0, of: 0 };
    for (const [mother, daughters] of fams) {
      const members = [mother, ...daughters];
      const n = members.filter((m) => xs.some((x) => x.id === m)).length;
      if (best.of === 0 || n / members.length > best.n / best.of) best = { n, of: members.length };
    }
    return best.of ? best : { n: 0, of: 1 };
  };

  const counted = (id: LabelId, of: number, count: (xs: Struck[]) => number): LabelState => ({
    id,
    earned: firstReaching(struck, of, count),
    progress: { n: Math.min(of, count(all)), of },
  });

  const plantRefs = new Set(facts.plants);
  const sheets = [...h.sheets].sort((a, b) => a.date.localeCompare(b.date));
  const plants = sheets.filter((s) => s.tab === "ingredients" && plantRefs.has(s.id));
  const nth = <T extends { date: string }>(xs: T[], n: number) =>
    xs.length >= n ? xs[n - 1] : undefined;
  const threeTabsDay = (() => {
    const days = new Map<string, Set<string>>();
    for (const s of sheets) {
      const tabs = days.get(s.date) ?? new Set();
      tabs.add(s.tab);
      days.set(s.date, tabs);
      if (tabs.size === 3) return s.date;
    }
    return undefined;
  })();
  const systems = (["us", "uk", "au"] as const).flatMap((k) =>
    h.conversions[k] ? [h.conversions[k]!] : [],
  );
  const filled = h.filled.filter((f, k) => h.filled.findIndex((g) => g.recipe === f.recipe) === k);
  const family = (() => {
    for (let k = 0; k < struck.length; k++) {
      const b = bestFamily(struck.slice(0, k + 1));
      if (b.n === b.of && b.of > 1)
        return { date: struck[k].date, via: { kind: "recipe" as const, id: struck[k].id } };
    }
    return undefined;
  })();
  const flag = (id: LabelId, date?: string, via?: LabelVia): LabelState => ({
    id,
    earned: date ? { date, via } : undefined,
    progress: { n: date ? 1 : 0, of: 1 },
  });

  return [
    counted("first-departure", 1, (xs) => xs.length),
    counted("five-ports", 5, countries),
    counted("ten-covers", 10, (xs) => distinct(xs.map((x) => x.id))),
    counted("southeast-asia", 3, inZone),
    { id: "whole-family", earned: family, progress: bestFamily(all) },
    counted("grand-tour", CONTINENTS, continents),
    counted("sharp-blade", 3, withGesture("cut")),
    counted("golden-pestle", 2, withGesture("pound")),
    counted("patience", 1, withGesture("keep")),
    counted("light-hand", 3, withGesture("bind")),
    counted("five-gestures", 5, gestureFamilies),
    {
      id: "bookworm",
      earned: nth(sheets, 10) && {
        date: nth(sheets, 10)!.date,
        via: { kind: "sheets", count: 10 },
      },
      progress: { n: Math.min(10, sheets.length), of: 10 },
    },
    {
      id: "herbalist",
      earned: nth(plants, 5) && { date: nth(plants, 5)!.date, via: { kind: "sheets", count: 5 } },
      progress: { n: Math.min(5, plants.length), of: 5 },
    },
    flag("cartographer", h.mapRegion, { kind: "region" }),
    {
      id: "measure-changer",
      earned: systems.length === 3 ? { date: [...systems].sort().at(-1)! } : undefined,
      progress: { n: systems.length, of: 3 },
    },
    flag("three-tabs", threeTabsDay),
    {
      id: "full-basket",
      earned: nth(filled, 3) && {
        date: nth(filled, 3)!.date,
        via: { kind: "recipe", id: nth(filled, 3)!.recipe },
      },
      progress: { n: Math.min(3, filled.length), of: 3 },
    },
    flag(
      "list-done",
      h.listsDone[0]?.date,
      h.listsDone[0] && { kind: "store", id: h.listsDone[0].store },
    ),
    flag("your-way", h.arranged),
    flag(
      "world-grocery",
      h.worldShop && kinds[h.worldShop.store] !== "classic" ? h.worldShop.date : undefined,
      h.worldShop && { kind: "store", id: h.worldShop.store },
    ),
    flag(
      "made-ahead",
      h.preparation?.date,
      h.preparation && { kind: "recipe", id: h.preparation.recipe },
    ),
  ];
}

/** A label earned, its date sure. */
export type EarnedLabel = LabelState & { earned: NonNullable<LabelState["earned"]> };

/** The labels earned, the most recent first. */
export function earnedLabels(states: LabelState[]): EarnedLabel[] {
  return states
    .filter((s): s is EarnedLabel => !!s.earned)
    .sort((a, b) => b.earned.date.localeCompare(a.earned.date));
}
