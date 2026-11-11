// Ingredient scaling logic — intelligent rounding, French formats.

import type { Aisle, WorldZone } from "../explore/aisles";
import type { FoodMeasure } from "./conversion";

/** What, besides the quantity, decides the rounding and the agreement to the count. */
export interface ScaleOptions {
  /** Ingredient name — agreed to the count when the quantity has no unit */
  name?: string;
  /** Plural spelled out by hand when the automatic agreement gets it wrong: « piments oiseau » */
  plural?: string;
  /**
   * A foodstuff that can't be cut in two: rounded to a whole number, never below one piece.
   * Without a caliber the number stands bare — « 4 anis étoilés ».
   */
  whole?: boolean;
  /**
   * A foodstuff sold by caliber: the rounding gap is made up in the size —
   * « 1 gros œuf » when rounding down, « 3 petits œufs » when rounding up.
   * Implies `whole`; `"f"` agrees the caliber in the feminine (« 1 grosse tomate »).
   */
  caliber?: boolean | "f";
}

/** Metric units — the basket folds them into a base (g, ml); their symbols read the same in French. */
export type MetricUnit = "g" | "kg" | "ml" | "cl" | "dl" | "l";

/**
 * Kitchen units, keyed in English and written in French on the page (`UNIT_LABELS`).
 * Everything here is counted in quarters — a spoon, a bunch or a clove splits into ¼ ½ ¾.
 */
export type KitchenUnit =
  | "tbsp"
  | "tsp"
  | "bunch"
  | "clove"
  | "leaf"
  | "branch"
  | "stem"
  | "sprig"
  | "stick"
  | "piece"
  | "slice"
  | "packet";

/**
 * A unit of measure. Something counted by the piece carries none: the number stands
 * alone and the name agrees — « 2 citrons verts », never « 2 citrons citron vert ».
 */
export type Unit = MetricUnit | KitchenUnit;

/**
 * A foodstuff in the catalog: what is true of it whatever the recipe — its name, its
 * agreement, how it's counted, its aisle. Recipes only cite its `ref`, and that key is
 * what brings them together in the basket.
 */
export interface Foodstuff extends ScaleOptions {
  name: string;
  /**
   * Its aisle in a French supermarket (`AISLES`). Only what is found nowhere but a world
   * grocery is filed under `world` — the nuoc-mâm, not the star anise.
   */
  aisle: Aisle;
  /**
   * The culinary zone a world grocery files it under (`WORLD_ZONES`): star anise sits with the
   * spices at the supermarket, in « Asie de l'Est » at the Asian grocery. In a supermarket's
   * « produits du monde », its heading.
   */
  zone?: WorldZone;
  /** `false` for what is never bought — tap water: it never enters the basket */
  bought?: false;
  /**
   * Grams per milliliter, as it is measured in the kitchen — the bridge the converter needs
   * between a mass and a volume. For a powder, the loose density: spooned in, leveled off.
   */
  density?: number;
  /** How that density was taken, shown beside a converted result: « non tassée, arasée » */
  densityNote?: string;
  /** Measures only this foodstuff knows — a stick of butter, a pinch of salt */
  measures?: FoodMeasure[];
  /**
   * The diets this foodstuff breaks, by the site's keys (`"no-fish"`, `"vegetarian"`…): the
   * nuoc-mâm breaks « sans poisson », the beef « végétarien ». It is what lets a diet declared
   * once pick the right alternative in every recipe (`dietChoice`), and what tells a page which
   * diets the reader's selection now meets (`dietsMet`).
   */
  breaks?: string[];
}

/** Foodstuff catalog, indexed by `ref`. Lives on the data side, not in the design system. */
export type Pantry = Record<string, Foodstuff>;

/**
 * Why an alternative is offered — what it tells the reader, and the sign it is written with:
 * - `choice`: as good as the original, either will do (« Ou : menthe »);
 * - `fallback`: when the original can't be found, and the dish shows it (« À défaut : … »);
 * - `diet`: for a diet — its `label` names it (« Sans poisson : sauce soja claire »);
 * - `taste`: to turn the dish up or down — its `label` says which way (« Plus doux : … »).
 */
export type AlternativeSense = "choice" | "fallback" | "diet" | "taste";

/** The type written before an alternative when it carries no `label` of its own. */
export const SENSE_LABELS: Record<AlternativeSense, string> = {
  choice: "Ou",
  fallback: "À défaut",
  diet: "Pour un régime",
  taste: "Selon ton goût",
};

/** An alternative offered in place of an ingredient — « À défaut : 3 cardamomes vertes ». */
export interface IngredientAlternative extends ScaleOptions {
  /** Another foodstuff, hence another catalog key — it's the one that goes into the basket */
  ref: string;
  /** Name written by the recipe — inherited from the catalog if absent */
  name?: string;
  /** The alternative's own quantity — takes the ingredient's if absent */
  qty?: number;
  /** The alternative's own unit — takes the ingredient's if absent ("" to remove it) */
  unit?: Unit | "";
  /** The alternative's own gesture — never inherited from the ingredient: the foodstuff has changed */
  prep?: string;
  /** The alternative's own buying criterion — never inherited either: « bien ferme » */
  note?: string;
  /** Why it is offered (default `choice`) */
  sense?: AlternativeSense;
  /**
   * The type written before it, in sentence case — « Sans poisson », « Plus doux ». Defaults
   * to the sense's own (`SENSE_LABELS`); a `diet` or a `taste` alternative always names its own.
   */
  label?: string;
  /** What it changes to the dish, a few words: « plus sucrée, sale un peu plus » */
  comment?: string;
  /**
   * The diet it serves, by the site's key (`"no-fish"`) — only for the sign the site draws
   * beside it; which diet a foodstuff breaks is the catalog's `breaks`.
   */
  diet?: string;
  /**
   * How the steps cite it, by the words they cite the ingredient with: the mark
   * « [[fish-sauce|au nuoc-mâm]] » reads « à la sauce soja claire » with
   * `{ "au nuoc-mâm": "à la sauce soja claire" }`. A mark it doesn't list reads its name.
   */
  rewrites?: Record<string, string>;
}

export interface Ingredient extends ScaleOptions {
  /** The foodstuff's catalog key — two recipes that share it add up in the basket */
  ref: string;
  /** Name written by the recipe — inherited from the catalog if absent, the recipe has the last word */
  name?: string;
  qty: number;
  /**
   * Unit of measure (`g`, `ml`, `tbsp`, `bunch`…), written in French on the page (« c. à s. »,
   * « botte »). When absent, the quantity counts pieces: nothing is written to the right of the
   * number and it's the name that agrees — « 2 citrons verts ».
   */
  unit?: Unit | "";
  /**
   * Gesture or use specific to this recipe: « à trancher fin », « pour le bò tái ».
   * Written in italics beside the name and never follows the foodstuff into the basket —
   * you don't buy beef sliced thin, you buy beef.
   */
  prep?: string;
  /**
   * Buying criterion shown beside the name: « bien mûre », « le plus doux ».
   * It concerns the foodstuff itself: the basket picks it up.
   */
  note?: string;
  /**
   * What the original brings, a few words — written beside it once an alternative has taken
   * its place: « La recette : 3 c. à s. nuoc-mâm – le sel profond du bouillon ».
   */
  comment?: string;
  /** Optional: written « facultatif » and removable — once removed, it leaves the selection */
  optional?: boolean;
  /** Kept on first render (default true) — no effect without `optional` */
  defaultIncluded?: boolean;
  /** Alternatives to choose from — the ingredient itself stays the first option */
  alternatives?: IngredientAlternative[];
}

/** A recipe's sub-preparation — broth, side sauce, garnish for serving. */
export interface IngredientGroup {
  /** English key, unique within the recipe (`"broth"`, `"dipping-sauce"`) — the title is only displayed */
  id: string;
  /** Handwritten title, in lowercase: « Pour le bouillon », « Pour la sauce nuoc-mâm » */
  title: string;
  items: Ingredient[];
  /** Aside under the title: « à lancer la veille », « se garde 3 jours au frais » */
  note?: string;
  /** Group open on first render (default true) — no effect without `collapsible` */
  defaultOpen?: boolean;
  /** A whole optional sub-preparation: removed and put back as one */
  optional?: boolean;
  /** Group checked on first render (default true) — no effect without `optional` */
  defaultIncluded?: boolean;
}

/** The ingredient as it stands on screen: the chosen alternative substituted for the ingredient. */
export function resolveIngredient(ing: Ingredient, pick = 0): Ingredient {
  const alt = ing.alternatives?.[pick - 1];
  if (!alt) return ing;
  return {
    ...ing,
    ref: alt.ref,
    name: alt.name,
    qty: alt.qty ?? ing.qty,
    unit: alt.unit ?? ing.unit,
    // The name has changed: a plural spelled out by hand for the ingredient no longer applies.
    plural: alt.plural,
    whole: alt.whole ?? ing.whole,
    caliber: alt.caliber ?? ing.caliber,
    // The foodstuff has changed, so the gesture has too: you don't slice soy sauce thin.
    prep: alt.prep,
    note: alt.note,
    comment: alt.comment,
  };
}

/**
 * What the reader has chosen in a recipe's list, by line key (`lineKey`) — the alternative
 * picked (0 = the recipe's own), the optionals removed, the optional groups removed. Plain
 * data: a page can keep it, store it per recipe and seed it from a diet (`dietChoice`).
 */
export interface IngredientChoice {
  picks: Record<string, number>;
  off: Record<string, boolean>;
  groupsOff: Record<string, boolean>;
}

/** A line's key in a choice: its group's id and its ref — stable whatever the order. */
export function lineKey(groupId: string, ref: string): string {
  return `${groupId}:${ref}`;
}

/** A flat list reads as one untitled group. */
export function asGroups(list: Ingredient[] | IngredientGroup[]): IngredientGroup[] {
  if (list.length > 0 && "items" in list[0]) return list as IngredientGroup[];
  return [{ id: "", title: "", items: list as Ingredient[] }];
}

/** The choice a list starts with: every alternative on the recipe's own, `defaultIncluded` applied. */
export function defaultChoice(list: Ingredient[] | IngredientGroup[]): IngredientChoice {
  const choice: IngredientChoice = { picks: {}, off: {}, groupsOff: {} };
  for (const g of asGroups(list)) {
    if (g.optional && g.defaultIncluded === false) choice.groupsOff[g.id] = true;
    for (const ing of g.items)
      if (ing.optional && ing.defaultIncluded === false) choice.off[lineKey(g.id, ing.ref)] = true;
  }
  return choice;
}

/**
 * The lines a choice keeps, as they will be cooked and bought: alternatives substituted,
 * removed optionals and groups left out, names filled in from the catalog. Base quantities —
 * scale them with `scaleQty`, or pour them as they are into `addToBasket`.
 */
export function selectIngredients(
  list: Ingredient[] | IngredientGroup[],
  choice: IngredientChoice,
  pantry?: Pantry,
): Array<Ingredient & { name: string }> {
  const kept: Array<Ingredient & { name: string }> = [];
  for (const g of asGroups(list)) {
    if (g.optional && choice.groupsOff[g.id]) continue;
    for (const ing of g.items) {
      const k = lineKey(g.id, ing.ref);
      if (ing.optional && choice.off[k]) continue;
      kept.push(hydrateIngredient(resolveIngredient(ing, choice.picks[k] ?? 0), pantry));
    }
  }
  return kept;
}

/**
 * How each line of the recipe stands in a choice — what the steps need to follow it: `null`
 * when it is out (an optional removed, or its group), the alternative that took its place when
 * one did, `undefined` (absent from the map) when it stays as written. Keyed twice: by line key
 * (`lineKey`), exact, and by ref — where a ref sits in two groups, the later group speaks for it.
 */
export function choiceSwaps(
  list: Ingredient[] | IngredientGroup[],
  choice: IngredientChoice,
): Record<string, IngredientAlternative | null> {
  const swaps: Record<string, IngredientAlternative | null> = {};
  for (const g of asGroups(list)) {
    const groupOut = !!(g.optional && choice.groupsOff[g.id]);
    for (const ing of g.items) {
      const k = lineKey(g.id, ing.ref);
      if (groupOut || (ing.optional && choice.off[k])) swaps[ing.ref] = swaps[k] = null;
      else {
        const alt = ing.alternatives?.[(choice.picks[k] ?? 0) - 1];
        if (alt) swaps[ing.ref] = swaps[k] = alt;
      }
    }
  }
  return swaps;
}

/**
 * The ingredient filled in from the catalog: the foodstuff's name and agreements flow down
 * into the recipe, which keeps the last word on each ("the journal's spelling wins").
 * Without a catalog, the ingredient is self-sufficient; lacking a name, the `ref` is written as is.
 */
export function hydrateIngredient<T extends Ingredient>(
  ing: T,
  pantry?: Pantry,
): T & Ingredient & { name: string } {
  const f = pantry?.[ing.ref];
  return {
    ...ing,
    name: ing.name ?? f?.name ?? ing.ref,
    plural: ing.plural ?? f?.plural,
    whole: ing.whole ?? f?.whole,
    caliber: ing.caliber ?? f?.caliber,
  };
}

export interface ScaledQty {
  qty: string;
  /** The unit as written on the page, in French and agreed to the count (« c. à s. », « bottes ») */
  unit: string;
  /** Name agreed to the count — returned whenever `name` is passed as an option */
  name?: string;
}

const FRACTIONS: Array<[number, string]> = [
  [0, ""],
  [0.25, "¼"],
  [0.33, "⅓"],
  [0.5, "½"],
  [0.67, "⅔"],
  [0.75, "¾"],
  [1, ""],
];
/** French spelling of each unit, singular then plural — the code is English, the page is French. */
const UNIT_LABELS: Record<Unit, [one: string, other: string]> = {
  g: ["g", "g"],
  kg: ["kg", "kg"],
  ml: ["ml", "ml"],
  cl: ["cl", "cl"],
  dl: ["dl", "dl"],
  l: ["l", "l"],
  tbsp: ["c. à s.", "c. à s."],
  tsp: ["c. à c.", "c. à c."],
  bunch: ["botte", "bottes"],
  clove: ["gousse", "gousses"],
  leaf: ["feuille", "feuilles"],
  branch: ["branche", "branches"],
  stem: ["tige", "tiges"],
  sprig: ["brin", "brins"],
  stick: ["bâton", "bâtons"],
  piece: ["pièce", "pièces"],
  slice: ["tranche", "tranches"],
  packet: ["sachet", "sachets"],
};

/** Words after which the agreement stops: « bâtons de cannelle », « œufs (pour le bò tái) ». */
const STOP_WORDS = new Set([
  "de",
  "du",
  "des",
  "à",
  "au",
  "aux",
  "en",
  "pour",
  "avec",
  "sans",
  "et",
  "ou",
  "&",
  "dans",
  "sur",
  "par",
  "le",
  "la",
  "les",
]);
/** Irregular plurals you come across in cooking — the rest follow the general rules. */
const AL_TAKES_S = new Set(["bal", "carnaval", "festival", "récital", "régal", "chacal"]);
const OU_TAKES_X = new Set(["bijou", "caillou", "chou", "genou", "hibou", "joujou", "pou"]);
const EU_TAKES_S = new Set(["pneu", "bleu", "émeu", "landau", "sarrau"]);

function pluralWord(w: string): string {
  const l = w.toLocaleLowerCase("fr");
  if (/[sxz]$/.test(l)) return w;
  if (/al$/.test(l) && !AL_TAKES_S.has(l)) return w.slice(0, -2) + "aux";
  if (/(eau|au|eu)$/.test(l)) return EU_TAKES_S.has(l) ? w + "s" : w + "x";
  if (/ou$/.test(l)) return OU_TAKES_X.has(l) ? w + "x" : w + "s";
  return w + "s";
}

/**
 * Agrees an ingredient name to the count: each word takes the plural mark up to the
 * first preposition, elision or parenthesis — « citron vert » → « citrons verts »,
 * « bâton de cannelle » → « bâtons de cannelle », « œuf (pour le bò tái) » → « œufs
 * (pour le bò tái) ». `override` short-circuits the rule for appositions it would
 * over-agree (« piments oiseau »).
 */
export function pluralName(name: string, count: number, override?: string): string {
  if (count < 2) return name;
  if (override) return override;
  let done = false;
  return name
    .split(" ")
    .map((w) => {
      if (done) return w;
      const l = w.toLocaleLowerCase("fr");
      if (STOP_WORDS.has(l) || /^[dl]['’]/.test(l) || w.startsWith("(")) {
        done = true;
        return w;
      }
      return pluralWord(w);
    })
    .join(" ");
}

function nearestFraction(frac: number): [number, string] {
  let best = FRACTIONS[0];
  for (const f of FRACTIONS) if (Math.abs(f[0] - frac) < Math.abs(best[0] - frac)) best = f;
  return best;
}
function frenchNum(n: number, dec = 1): string {
  const r = Math.round(n * 10 ** dec) / 10 ** dec;
  return String(r).replace(".", ",");
}
function withFraction(v: number): string {
  const whole = Math.floor(v + 1e-6);
  const [fv, glyph] = nearestFraction(v - whole);
  const w = whole + (fv === 1 ? 1 : 0);
  if (fv === 0 || fv === 1) return w === 0 ? "0" : String(w);
  return w === 0 ? glyph : `${w} ${glyph}`;
}
/** The unit as written on the page, agreed to the count — 1.5 stays singular in French. */
function unitLabel(unit: Unit | "", v: number): string {
  if (!unit) return "";
  const [one, other] = UNIT_LABELS[unit];
  return v < 2 ? one : other;
}

/** The agreement falls on the unit when there is one, on the ingredient name otherwise. */
function agree(qty: string, unit: Unit | "", count: number, opts: ScaleOptions): ScaledQty {
  const u = unitLabel(unit, count);
  if (opts.name === undefined) return { qty, unit: u };
  return { qty, unit: u, name: u ? opts.name : pluralName(opts.name, count, opts.plural) };
}

/** Scales and formats a quantity. Returns displayable { qty, unit, name }. */
export function scaleQty(
  qty: number,
  unit: Unit | "" | undefined,
  servings: number,
  baseServings: number,
  opts: ScaleOptions = {},
): ScaledQty {
  const v = (qty * servings) / baseServings;
  const u = unit || "";
  // Indivisible foodstuff: no half piece, never less than one. What is sold by caliber makes
  // up the gap in the size — beyond a sixth of a piece; below that it doesn't show.
  if (opts.whole || opts.caliber) {
    const n = Math.floor(v + 1e-6);
    const frac = v - n;
    const rounded = frac < 0.6 ? n : n + 1;
    const c = Math.max(1, rounded);
    // Below one piece we serve one anyway: no caliber makes up that gap.
    const gap = rounded < 1 ? 0 : v - c;
    const fem = opts.caliber === "f";
    const size = gap > 0 ? (fem ? "grosse" : "gros") : fem ? "petite" : "petit";
    const q = opts.caliber && Math.abs(gap) >= 0.15 ? `${c} ${pluralName(size, c)}` : String(c);
    return agree(q, u, c, opts);
  }
  if (u === "g" || u === "ml") {
    let r;
    if (v < 10) r = Math.round(v * 2) / 2;
    else if (v < 100) r = Math.round(v / 5) * 5;
    else r = Math.round(v / 10) * 10;
    if (r >= 1000) return agree(frenchNum(r / 1000), u === "g" ? "kg" : "l", r / 1000, opts);
    return agree(frenchNum(r), u, r, opts);
  }
  // The other metric units keep one decimal; kitchen units and bare counts go by quarters.
  if (u === "kg" || u === "cl" || u === "dl" || u === "l") return agree(frenchNum(v), u, v, opts);
  const r = Math.round(v * 4) / 4;
  return agree(withFraction(r), u, r, opts);
}

/** The diets a meat breaks, and a fish — the demo catalog's keys. */
const MEAT = ["vegetarian", "vegan"];
const FISH = ["no-fish", "vegetarian", "vegan"];

/**
 * Demo catalog. The agreements (`plural`, `whole`, `caliber`) are written here once and
 * for all: star anise can't be cut, eggs are sold by caliber, « piment oiseau » (bird's-eye
 * chili) doesn't agree on its apposition — that's true of the foodstuff, not of the recipe.
 * So are the aisle and the zone it is bought in, and tap water, which is never bought.
 */
export const DEMO_PANTRY: Pantry = {
  "banh-pho-noodles": { name: "nouilles de riz bánh phở", aisle: "world", zone: "southeast-asia" },
  "beef-short-rib": { name: "plat de côte de bœuf", aisle: "meat", breaks: MEAT },
  "marrow-bone": { name: "os à moelle", aisle: "meat", breaks: MEAT },
  "beef-shank": { name: "gîte de bœuf", aisle: "meat", breaks: MEAT },
  water: { name: "eau", aisle: "drinks", bought: false },
  onion: { name: "oignon", aisle: "produce" },
  ginger: { name: "gingembre frais", aisle: "produce" },
  "star-anise": { name: "anis étoilé", aisle: "spices", zone: "east-asia", whole: true },
  "cinnamon-stick": { name: "bâton de cannelle", aisle: "spices" },
  "fish-sauce": { name: "nuoc-mâm", aisle: "world", zone: "southeast-asia", breaks: FISH },
  "soy-sauce": { name: "sauce soja claire", aisle: "sauces", zone: "east-asia" },
  "rice-vinegar": { name: "vinaigre de riz", aisle: "world", zone: "east-asia" },
  garlic: { name: "ail", aisle: "produce" },
  egg: {
    name: "œuf",
    aisle: "dairy",
    caliber: true,
    // Weighed in the shell, the middle of each size grade: M 53–63 g, L 63–73 g.
    measures: [
      {
        id: "medium",
        label: ["œuf moyen", "œufs moyens"],
        name: "œuf moyen (calibre M)",
        grams: 58,
        approx: true,
        namesFood: true,
        note: "coquille comprise",
      },
      {
        id: "large",
        label: ["gros œuf", "gros œufs"],
        name: "gros œuf (calibre L)",
        grams: 68,
        approx: true,
        namesFood: true,
        note: "coquille comprise",
      },
    ],
  },
  tomato: { name: "tomate", aisle: "produce", caliber: "f" },
  cilantro: { name: "coriandre", aisle: "produce" },
  "thai-basil": { name: "basilic thaï", aisle: "produce", zone: "southeast-asia" },
  "bean-sprouts": { name: "germes de soja", aisle: "produce" },
  lime: { name: "citron vert", aisle: "produce" },
  "birds-eye-chili": {
    name: "piment oiseau",
    aisle: "produce",
    zone: "southeast-asia",
    plural: "piments oiseau",
  },
  "cayenne-pepper": { name: "piment de Cayenne", aisle: "spices" },
  "espelette-pepper": { name: "piment d'Espelette", aisle: "spices" },
  "smoked-paprika": { name: "paprika fumé", aisle: "spices" },
  "dried-shrimp": { name: "crevettes séchées", aisle: "world", zone: "southeast-asia" },
  "hoisin-sauce": { name: "sauce hoisin", aisle: "world", zone: "east-asia" },
  sriracha: { name: "sriracha", aisle: "sauces", zone: "southeast-asia" },
  // What the converter weighs: a density, and the measures only one foodstuff knows.
  "wheat-flour": {
    name: "farine de blé",
    aisle: "baking",
    density: 0.53,
    densityNote: "versée à la cuillère puis arasée, non tassée",
  },
  "caster-sugar": { name: "sucre en poudre", aisle: "baking", density: 0.85 },
  butter: {
    name: "beurre",
    aisle: "dairy",
    density: 0.96,
    measures: [
      { id: "stick", label: ["stick", "sticks"], name: "stick américain", grams: 113.4 },
      { id: "knob", label: ["noix", "noix"], name: "noix de beurre", grams: 15, approx: true },
    ],
  },
  milk: { name: "lait entier", aisle: "dairy", density: 1.03 },
  honey: { name: "miel", aisle: "breakfast", density: 1.42 },
  "fine-salt": {
    name: "sel fin",
    aisle: "spices",
    density: 1.2,
    measures: [{ id: "pinch", label: ["pincée", "pincées"], grams: 0.4, approx: true }],
  },
};

/** Demo ingredient set (Phở bò, base of 4 servings). */
export const DEMO_INGREDIENTS: Ingredient[] = [
  { ref: "banh-pho-noodles", qty: 400, unit: "g" },
  { ref: "beef-short-rib", qty: 800, unit: "g" },
  { ref: "water", qty: 2000, unit: "ml", prep: "pour le bouillon" },
  { ref: "onion", qty: 2 },
  { ref: "ginger", qty: 60, unit: "g" },
  { ref: "star-anise", qty: 3 },
  { ref: "fish-sauce", qty: 3, unit: "tbsp" },
  { ref: "egg", qty: 1.33, prep: "pour le bò tái" },
  { ref: "cilantro", qty: 0.5, unit: "bunch" },
  { ref: "thai-basil", qty: 0.5, unit: "bunch" },
];

/** The same Phở bò split into sub-preparations (base of 4 servings). */
export const DEMO_INGREDIENT_GROUPS: IngredientGroup[] = [
  {
    id: "broth",
    title: "Pour le bouillon",
    note: "À lancer la veille — il ne doit jamais bouillir, seulement frémir.",
    items: [
      { ref: "marrow-bone", qty: 1500, unit: "g" },
      { ref: "beef-short-rib", qty: 800, unit: "g" },
      { ref: "water", qty: 2000, unit: "ml" },
      { ref: "onion", qty: 2, prep: "à griller à sec" },
      { ref: "ginger", qty: 60, unit: "g" },
      { ref: "star-anise", qty: 3 },
      { ref: "cinnamon-stick", qty: 1 },
      {
        ref: "fish-sauce",
        qty: 3,
        unit: "tbsp",
        comment: "le sel profond du bouillon",
        alternatives: [
          {
            ref: "soy-sauce",
            sense: "diet",
            label: "Sans poisson",
            diet: "no-fish",
            comment: "plus sucrée, sale un peu plus",
          },
        ],
      },
    ],
  },
  {
    id: "bowls",
    title: "Pour les bols",
    items: [
      { ref: "banh-pho-noodles", qty: 400, unit: "g" },
      { ref: "beef-shank", qty: 300, unit: "g", prep: "à trancher fin" },
      { ref: "egg", qty: 1.33, prep: "pour le bò tái" },
    ],
  },
  {
    id: "garnishes",
    title: "Pour le service",
    note: "Tout arrive cru sur la table, chacun compose son bol.",
    items: [
      { ref: "cilantro", qty: 0.5, unit: "bunch" },
      { ref: "thai-basil", qty: 0.5, unit: "bunch" },
      { ref: "bean-sprouts", qty: 150, unit: "g" },
      { ref: "lime", qty: 2 },
      {
        ref: "birds-eye-chili",
        qty: 2,
        optional: true,
        alternatives: [
          {
            ref: "cayenne-pepper",
            qty: 0.5,
            unit: "tsp",
            sense: "taste",
            label: "Plus fort",
            comment: "une chaleur qui dure",
          },
        ],
      },
    ],
  },
  {
    id: "hot-sauce",
    title: "Pour la sauce piquante",
    note: "Les puristes de Hanoï s'en passent — c'est une habitude du Sud.",
    optional: true,
    items: [
      { ref: "hoisin-sauce", qty: 2, unit: "tbsp" },
      { ref: "sriracha", qty: 1, unit: "tbsp" },
    ],
  },
];
