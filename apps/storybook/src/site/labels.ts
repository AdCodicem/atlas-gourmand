import { type ImageSource, type Lang, type StampInk, type WorldZone } from "@atlas-gourmand/ui";
import { countryZone, recipeStructures, type StoreStructure } from "./data";
import { ingredientSheetStructures } from "./encyclopediaData";
import { techniqueSheetStructures, type TechniqueFamily } from "./encyclopedia/techniques";
import { recipePageStructures } from "./recipePages";
import type { JournalData } from "./journal";
import { responsiveImage } from "./responsiveImage";

/*
 * « Tes étiquettes » — the luggage labels a journal earns, like the ones pasted on a trunk at every
 * port. Each is computed from what the journal keeps (`JournalData`: the stamps and the history),
 * never stored: a rule added later counts the past too, and a sign-in that merges two journals
 * merges their labels with them. Their words — name, condition, hint, the public page's lede — are
 * the `labels` catalog's; their pictures are images (`picture`, made with `/generate-images`), the
 * striped placeholder until then.
 */

export const LABEL_FAMILIES = ["cook", "gesture", "explore", "shop"] as const;
export type LabelFamily = (typeof LABEL_FAMILIES)[number];

/** A luggage label's cut — the placeholder takes it, and so will the image. */
export type LabelShape = "round" | "oval" | "rect" | "tall";

export interface LabelStructure {
  id: string;
  family: LabelFamily;
  shape: LabelShape;
  ink: StampInk;
  /** Shows only a « ? », its name and a hint until earned */
  secret?: boolean;
  /** Its public page's address, per language (« /fr/etiquettes/pilon-d-or ») */
  slugs: Record<Lang, string>;
  /**
   * The image's brief, for whoever draws it — never shown. Common brief: an old luggage label
   * (1930s–50s), flat lithographic print in two or three inks (the label's visa ink, cream,
   * charcoal), slightly worn edges, matte paper; a cut-out PNG, 1200 px on the long side, in its
   * shape. No word on the image.
   */
  brief: string;
  /**
   * The finished picture, once it exists — `assets/labels/<id>.png` and its smaller widths, through
   * `responsiveImage`, cut out in its shape (`/generate-images`). Until then the striped placeholder.
   */
  picture?: ImageSource;
}

/**
 * What a `LuggageLabel` takes to show an earned label's picture. Its `alt` stays empty: the label's
 * name is always written beside it (the caption, the title, the toast), so the picture says nothing
 * more to a screen reader.
 */
export function labelPicture(id: string): { image?: ImageSource; imageAlt?: string } {
  const picture = labelOf(id)?.picture;
  return picture ? { image: picture, imageAlt: "" } : {};
}

export const labelStructures: LabelStructure[] = [
  // Cooking
  {
    id: "first-departure",
    family: "cook",
    shape: "round",
    ink: "red",
    slugs: { fr: "premier-depart", en: "first-departure" },
    brief: "A liner leaving port at dawn, a plume of smoke, two gulls; a low sun behind.",
    picture: responsiveImage("labels/first-departure.png", 1200, 1200),
  },
  {
    id: "five-ports",
    family: "cook",
    shape: "oval",
    ink: "teal",
    slugs: { fr: "cinq-escales", en: "five-ports" },
    brief: "A propeller plane over five islands linked by a dotted route.",
  },
  {
    id: "ten-covers",
    family: "cook",
    shape: "rect",
    ink: "bordeaux",
    slugs: { fr: "dix-couverts", en: "ten-covers" },
    brief: "A long table seen from above, ten plates, a hanging lamp.",
  },
  {
    id: "southeast-asia",
    family: "cook",
    shape: "tall",
    ink: "green",
    slugs: { fr: "tour-d-asie-du-sud-est", en: "southeast-asia-tour" },
    brief: "A junk with ribbed sails between karst peaks, terraced rice fields behind.",
  },
  {
    id: "whole-family",
    family: "cook",
    shape: "oval",
    ink: "sepia",
    slugs: { fr: "toute-la-famille", en: "the-whole-family" },
    brief: "Four steaming bowls in a row from the largest to the smallest, chopsticks across.",
  },
  {
    id: "grand-tour",
    family: "cook",
    shape: "round",
    ink: "black",
    secret: true,
    slugs: { fr: "le-grand-tour", en: "the-grand-tour" },
    brief: "A globe girdled by a ribbon of road; a small ship sails round it.",
  },
  // Gestures
  {
    id: "sharp-blade",
    family: "gesture",
    shape: "rect",
    ink: "blue",
    slugs: { fr: "lame-affutee", en: "sharp-blade" },
    brief: "A chef's knife and a cleaver crossed on a board, a whetstone throwing three sparks.",
  },
  {
    id: "golden-pestle",
    family: "gesture",
    shape: "round",
    ink: "rust",
    slugs: { fr: "pilon-d-or", en: "golden-pestle" },
    brief: "A stone mortar and its pestle, chiles and garlic around, sun rays behind.",
  },
  {
    id: "patience",
    family: "gesture",
    shape: "tall",
    ink: "purple",
    slugs: { fr: "patience", en: "patience" },
    brief: "A shelf of jars, a crock weighed down by a stone, a crescent moon at the window.",
  },
  {
    id: "light-hand",
    family: "gesture",
    shape: "oval",
    ink: "teal",
    slugs: { fr: "main-legere", en: "light-hand" },
    brief: "A whisk in a copper bowl, a ribbon of sauce drawing a figure eight.",
  },
  {
    id: "five-gestures",
    family: "gesture",
    shape: "rect",
    ink: "black",
    secret: true,
    slugs: { fr: "cinq-gestes", en: "five-techniques" },
    brief: "Five hands in a star, each holding a tool: knife, ladle, whisk, pestle, jar.",
  },
  // Exploring
  {
    id: "bookworm",
    family: "explore",
    shape: "rect",
    ink: "blue",
    slugs: { fr: "rat-de-bibliotheque", en: "bookworm" },
    brief: "An open herbarium of pressed leaves, a magnifying glass on it.",
  },
  {
    id: "herbalist",
    family: "explore",
    shape: "round",
    ink: "green",
    slugs: { fr: "herboriste", en: "herbalist" },
    brief: "A bunch of herbs tied with string, in the manner of a botanical plate.",
  },
  {
    id: "cartographer",
    family: "explore",
    shape: "oval",
    ink: "sepia",
    slugs: { fr: "cartographe", en: "cartographer" },
    brief: "A compass rose on a map folded in eight, a pushpin planted in it.",
  },
  {
    id: "measure-changer",
    family: "explore",
    shape: "rect",
    ink: "rust",
    slugs: { fr: "changeur-de-mesures", en: "measure-changer" },
    brief: "A pair of scales, a cup on one pan and weights on the other; an oven thermometer.",
  },
  {
    id: "three-tabs",
    family: "explore",
    shape: "tall",
    ink: "black",
    secret: true,
    slugs: { fr: "les-trois-onglets", en: "the-three-tabs" },
    brief: "A cabinet of curiosities' card cabinet, three drawers ajar.",
  },
  // Shopping
  {
    id: "full-basket",
    family: "shop",
    shape: "round",
    ink: "red",
    slugs: { fr: "panier-plein", en: "full-basket" },
    brief: "A wicker market basket overflowing with vegetables and herbs.",
  },
  {
    id: "list-done",
    family: "shop",
    shape: "tall",
    ink: "green",
    slugs: { fr: "liste-bouclee", en: "list-done" },
    brief: "A pinned sheet, every line ticked, a sharpened pencil across it.",
  },
  {
    id: "your-way",
    family: "shop",
    shape: "rect",
    ink: "purple",
    slugs: { fr: "a-ta-main", en: "your-way" },
    brief: "Store aisles in perspective, hanging signs with no text.",
  },
  {
    id: "world-grocery",
    family: "shop",
    shape: "oval",
    ink: "teal",
    slugs: { fr: "epicerie-du-monde", en: "world-grocery" },
    brief: "A shopfront with lanterns, open sacks of spices, jars in the window.",
  },
  {
    id: "made-ahead",
    family: "shop",
    shape: "round",
    ink: "black",
    secret: true,
    slugs: { fr: "prepare-d-avance", en: "made-ahead" },
    brief: "A jar of garlic and chile vinegar, its label left blank.",
  },
];

export const labelOf = (id: string) => labelStructures.find((l) => l.id === id);

/* ===== What the rules read ================================================== */

/** The five inhabited continents, read from the culinary zones (`WORLD_ZONES`). */
const ZONE_CONTINENT: Record<WorldZone, string> = {
  "southeast-asia": "asia",
  "east-asia": "asia",
  "south-asia": "asia",
  "central-asia": "asia",
  "middle-east": "asia",
  maghreb: "africa",
  africa: "africa",
  "north-america": "americas",
  "central-america": "americas",
  caribbean: "americas",
  "south-america": "americas",
  europe: "europe",
  oceania: "oceania",
};
const CONTINENTS = 5;

/**
 * The gestures a recipe asks for, by family: its page's « Les gestes », and every gesture sheet
 * that names it in « Dans le carnet ».
 */
export function recipeGestures(id: string): TechniqueFamily[] {
  const ids = new Set<string>();
  const page = recipePageStructures[id] as { techniques?: Array<{ id: string }> } | undefined;
  for (const t of page?.techniques ?? []) ids.add(t.id);
  for (const t of techniqueSheetStructures) if (t.recipes.some((r) => r.id === id)) ids.add(t.id);
  const families = new Set<TechniqueFamily>();
  for (const t of techniqueSheetStructures) if (ids.has(t.id)) families.add(t.family);
  return [...families];
}

/** A plant's sheet — the ones that open on « Botanique ». */
const isPlant = (ref: string) => !!ingredientSheetStructures.find((s) => s.ref === ref)?.botany;

/** The families: each mother, and her declinations. */
function families(): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const r of recipeStructures)
    if (r.mother) out.set(r.mother, [...(out.get(r.mother) ?? []), r.id]);
  return out;
}

/* ===== The rules ============================================================ */

/** What earned a label, written by hand beside it. */
export type LabelVia =
  | { kind: "recipe"; id: string }
  | { kind: "sheets"; count: number }
  | { kind: "store"; id: string }
  | { kind: "region" };

export interface LabelState {
  id: string;
  /** The day it was earned (ISO), and what earned it */
  earned?: { date: string; via?: LabelVia };
  /** How far along a label not earned yet is */
  progress: { n: number; of: number };
}

/** A stamp in the order it was struck, with what the rules read of its recipe. */
interface Struck {
  id: string;
  date: string;
  countryCode: string;
  zone?: WorldZone;
}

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

/**
 * Every label's state, from a journal: earned (when, and through what) or how far along. `kinds`
 * says what each store is — a world grocery's checks count for « Épicerie du monde ».
 */
export function labelStates(
  journal: Pick<JournalData, "cooked" | "history">,
  kinds: Record<string, StoreStructure["kind"]> = {},
): LabelState[] {
  const struck: Struck[] = [...journal.cooked]
    .sort((a, b) => a.date.localeCompare(b.date))
    .flatMap((c) => {
      const r = recipeStructures.find((x) => x.id === c.id);
      return r
        ? [{ id: c.id, date: c.date, countryCode: r.countryCode, zone: countryZone[r.countryCode] }]
        : [];
    });
  const h = journal.history;
  const all = struck;
  const countries = (xs: Struck[]) => distinct(xs.map((x) => x.countryCode));
  const inZone = (xs: Struck[]) =>
    distinct(xs.filter((x) => x.zone === "southeast-asia").map((x) => x.countryCode));
  const continents = (xs: Struck[]) =>
    distinct(xs.flatMap((x) => (x.zone ? [ZONE_CONTINENT[x.zone]] : [])));
  const withGesture = (f: TechniqueFamily) => (xs: Struck[]) =>
    distinct(xs.filter((x) => recipeGestures(x.id).includes(f)).map((x) => x.id));
  const gestureFamilies = (xs: Struck[]) => distinct(xs.flatMap((x) => recipeGestures(x.id)));
  const fams = families();
  const bestFamily = (xs: Struck[]) => {
    let best = { n: 0, of: 0 };
    for (const [mother, daughters] of fams) {
      const members = [mother, ...daughters];
      const n = members.filter((m) => xs.some((x) => x.id === m)).length;
      if (best.of === 0 || n / members.length > best.n / best.of) best = { n, of: members.length };
    }
    return best.of ? best : { n: 0, of: 1 };
  };

  const counted = (id: string, of: number, count: (xs: Struck[]) => number): LabelState => ({
    id,
    earned: firstReaching(struck, of, count),
    progress: { n: Math.min(of, count(all)), of },
  });

  const sheets = [...h.sheets].sort((a, b) => a.date.localeCompare(b.date));
  const plants = sheets.filter((s) => s.tab === "ingredients" && isPlant(s.id));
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
      const upTo = struck.slice(0, k + 1);
      const b = bestFamily(upTo);
      if (b.n === b.of && b.of > 1)
        return { date: struck[k].date, via: { kind: "recipe" as const, id: struck[k].id } };
    }
    return undefined;
  })();
  const flag = (id: string, date?: string, via?: LabelVia): LabelState => ({
    id,
    earned: date ? { date, via } : undefined,
    progress: { n: date ? 1 : 0, of: 1 },
  });

  const states: LabelState[] = [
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
  return states;
}

/** The labels earned, the most recent first. */
export function earnedLabels(
  states: LabelState[],
): Array<LabelState & { earned: NonNullable<LabelState["earned"]> }> {
  return states
    .filter((s): s is LabelState & { earned: NonNullable<LabelState["earned"]> } => !!s.earned)
    .sort((a, b) => b.earned.date.localeCompare(a.earned.date));
}
