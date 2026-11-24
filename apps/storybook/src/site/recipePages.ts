import {
  choiceSwaps,
  dietChoice,
  dietsMet,
  defaultChoice,
  langOf,
  PSEUDO,
  pseudoDeep,
  selectIngredients,
  type CutGaugeProps,
  type Declinable,
  type DietConflict,
  type Ingredient,
  type IngredientAlternative,
  type IngredientChoice,
  type IngredientGroup,
  type Lang,
  type ImageSource,
  type ListPatch,
  type Locale,
  type Pantry,
} from "@atlas-gourmand/ui";
import { recipes as enCards } from "./content/en/recipes";
import { recipePages as enPages } from "./content/en/recipePages";
import { recipePages as frPages } from "./content/fr/recipePages";
import { recipes as frCards } from "./content/fr/recipes";
import {
  dressRecipePages,
  pseudoRecipePages,
  type RecipePageTexts,
} from "./content/recipePageTexts";
import { dressRecipes, type RecipeTexts } from "./content/recipeTexts";
import { recipeStructures, type DemoRecipe } from "./data";
import type { EquipmentItem } from "./encyclopediaData";
import { responsiveImage } from "./responsiveImage";

/*
 * The recipe pages — everything a recipe's page shows, as data: its place, its story, its
 * ingredients, its steps, what the cooking mode adds to them. A declination is written as what
 * it changes to its mother (`Declination`): the near ones in a few lines, the far ones nearly
 * whole. `recipePage(id, locale)` reads one whole, `adaptRecipe` follows the reader's choice into
 * it.
 *
 * Here lives the structure — ids, refs, quantities, units, senses, diets, what a step needs and
 * uses, its timer's seconds, the cuts' gauges, the coordinates, the postcard's picture, the
 * declinations' operations and their targets. The words are in `content/<lang>/recipePages.ts`,
 * keyed by the same ids (group id, line ref, alternative ref, step id, cut and utensil keys) and
 * laid over the structure by `dressRecipePages` — a declination's words follow its operations.
 */

/** A cut the cooking mode draws life size, by its gesture's id. */
export interface CookCut {
  /** The gesture's sheet (`techniqueSheets`) */
  technique: string;
  /** What it is done to, in the step's words (« le bœuf », « la ciboule ») */
  what: string;
  gauge: Pick<CutGaugeProps, "shape" | "section" | "length" | "thickness" | "angle">;
}

/**
 * What the cooking mode adds to a step: its timer (a structured duration, never read out of the
 * text), what it uses (pantry refs of the recipe as written — the reader's alternatives take
 * their place), the journal's tip when it belongs to that step, and the cuts it asks for.
 */
export interface CookStep {
  timer?: { seconds: number; label: string };
  /** Pantry refs — or `group:ref` when the ref sits in two groups (the garlic of the rolls, of the sauce) */
  uses: string[];
  tip?: string;
  cuts?: CookCut[];
}

/**
 * A step of the page. Its `body` cites what has a page as « [[ref|texte]] » and the words that
 * only hold while an optional is kept as « {{ref|texte}} »: removed, the clause goes. `needs`
 * lists the refs without which the step itself goes (the hot sauce's step, without the sauce).
 */
export interface PageStep {
  /** English key, unique within the recipe — what a declination patches */
  id: string;
  title: string;
  body: string;
  needs?: string[];
  cook: CookStep;
}

/** A utensil, a gesture: gone when what it serves is removed. */
export interface PageEquipment extends EquipmentItem {
  needs?: string[];
}
export interface PageTechnique {
  id: string;
  needs?: string[];
}

export interface RecipePage extends Declinable {
  /** The recipe's id — its card (`recipes`) gives the title, the place, the stamp */
  id: string;
  /** What sets it apart in its family, a few words — « au bœuf », « en rouleaux » */
  short: string;
  /** A mother's family, as its pages name it: « La famille du phở » */
  family?: { name: string; lang?: string };
  /** The line under the title */
  lead: string;
  /** Handwritten under the lead: how hard it is, said as the journal says it */
  difficulty: string;
  /** Where it was eaten: the waypoint's pin and its note */
  place: { label: string; lat: number; lon: number; note: string };
  story: { text: string; place: string };
  sketch: { caption: string; imageNote: string };
  /** The old postcard of the place — none where the journal brought none back */
  postcard: { image: ImageSource; alt: string; caption: string; printed: string } | null;
  baseServings: number;
  ingredients: IngredientGroup[];
  steps: PageStep[];
  /** The journal's tip: on the page, and on its step in the cooking mode */
  tip: string;
  equipment: PageEquipment[];
  techniques: PageTechnique[];
  /** The ingredient lines whose `prep` is a cut: the mise en place shows its gauge */
  prepCuts: Record<string, CookCut>;
  /** A declination: what changes from its mother, written by hand — never computed */
  changes?: string[];
}

/* ===== The structure: a page without its words ================================ */

/** A cut without its words: its gesture and its gauge. */
export type CookCutStructure = Omit<CookCut, "what">;

/** What the cooking mode adds to a step, without its words (the timer's label, the tip). */
export interface CookStepStructure {
  timer?: { seconds: number };
  /** Pantry refs — or `group:ref` when the ref sits in two groups */
  uses: string[];
  /** The cuts it asks for, by their key in the page's `cuts` */
  cuts?: string[];
}

/** A step without its words (title, body). */
export interface PageStepStructure {
  id: string;
  needs?: string[];
  cook: CookStepStructure;
}

/** An alternative without its words (name, prep, note, label, comment, rewrites). */
export type AlternativeStructure = Omit<
  IngredientAlternative,
  "name" | "prep" | "note" | "label" | "comment" | "rewrites"
>;

/** An ingredient line without its words (name, prep, note, comment). */
export type IngredientStructure = Omit<
  Ingredient,
  "name" | "prep" | "note" | "comment" | "alternatives"
> & { alternatives?: AlternativeStructure[] };

/** A group without its words (title, note). */
export type GroupStructure = Omit<IngredientGroup, "title" | "note" | "items"> & {
  items: IngredientStructure[];
};

/** A declination's changes to one of its mother's groups, without their words. */
export type GroupChangesStructure = Partial<Omit<GroupStructure, "items">> & {
  lines?: Array<ListPatch<IngredientStructure>>;
};

/** A utensil without its words (name, fallback) — keyed by `id`, which only the structure has. */
export interface EquipmentStructure {
  /** English key, unique within the recipe — what its words are keyed by */
  id: string;
  /** Utensil id when the encyclopedia has a sheet on it */
  ref?: string;
  needs?: string[];
}

/** A mother's page without its words. */
export interface RecipePageStructure {
  id: string;
  family?: { lang?: string };
  place: { lat: number; lon: number };
  /** `assets/photos/places/<recipe-id>.jpg` and its smaller widths, through `responsiveImage` */
  postcard: { image: ImageSource } | null;
  baseServings: number;
  /** The cuts its steps and its lines ask for, by key — a step's `cook.cuts` and `prepCuts` cite them */
  cuts?: Record<string, CookCutStructure>;
  ingredients: GroupStructure[];
  steps: PageStepStructure[];
  equipment: EquipmentStructure[];
  techniques: PageTechnique[];
  /** The cut each line's `prep` asks for, by line ref → cut key */
  prepCuts: Record<string, string>;
}

/**
 * A declination without its words: what it changes to its mother's structure — any field
 * replaced; its groups and steps whole, or as changes (`ListPatch`) to the mother's. Its cuts
 * table adds to the mother's.
 */
export interface DeclinationStructure extends Partial<
  Omit<RecipePageStructure, "id" | "ingredients" | "steps">
> {
  id: string;
  /** The mother it declines — the same as its card's `mother` */
  mother: string;
  ingredients?: GroupStructure[] | Array<ListPatch<GroupStructure, GroupChangesStructure>>;
  steps?: PageStepStructure[] | Array<ListPatch<PageStepStructure>>;
}

/** Every page's structure, by recipe id — a mother, or a declination naming its mother. */
export type RecipePageStructures = Record<string, RecipePageStructure | DeclinationStructure>;

/* ===== Phở bò — the mother ================================================== */

/** The soy sauce offered to a reader who eats no fish, in place of the nuoc-mâm. */
const SOY_FOR_FISH: AlternativeStructure = { ref: "soy-sauce", sense: "diet", diet: "no-fish" };

const phoBo: RecipePageStructure = {
  id: "pho-bo",
  family: { lang: "vi" },
  place: { lat: 21.03, lon: 105.85 },
  postcard: { image: responsiveImage("photos/places/pho-bo.jpg", 1600, 1073) },
  baseServings: 4,
  /** The two slices of the phở, as a gauge draws them: a plate of the slice's face and thickness. */
  cuts: {
    beef: {
      technique: "slice-against-grain",
      gauge: { shape: "plate", section: 40, thickness: [1, 2] },
    },
    scallion: {
      technique: "slice-thin",
      gauge: { shape: "plate", section: 10, thickness: [2, 3] },
    },
  },
  ingredients: [
    {
      id: "broth",
      items: [
        { ref: "marrow-bone", qty: 1500, unit: "g" },
        { ref: "beef-short-rib", qty: 800, unit: "g" },
        { ref: "water", qty: 2000, unit: "ml" },
        { ref: "onion", qty: 2 },
        { ref: "ginger", qty: 60, unit: "g" },
        { ref: "star-anise", qty: 3 },
        { ref: "cinnamon-stick", qty: 1 },
        {
          ref: "black-cardamom",
          qty: 1,
          alternatives: [{ ref: "green-cardamom", qty: 3, sense: "fallback" }],
        },
        { ref: "fish-sauce", qty: 3, unit: "tbsp", alternatives: [SOY_FOR_FISH] },
      ],
    },
    {
      id: "bowls",
      items: [
        { ref: "banh-pho-noodles", qty: 400, unit: "g" },
        { ref: "beef-shank", qty: 300, unit: "g" },
        { ref: "egg", qty: 1.33 },
        { ref: "scallion", qty: 4 },
      ],
    },
    {
      id: "garnishes",
      items: [
        { ref: "cilantro", qty: 0.5, unit: "bunch" },
        {
          ref: "thai-basil",
          qty: 0.5,
          unit: "bunch",
          alternatives: [{ ref: "mint", qty: 0.5, unit: "bunch" }],
        },
        { ref: "culantro", qty: 0.5, unit: "bunch", optional: true },
        { ref: "bean-sprouts", qty: 150, unit: "g" },
        { ref: "lime", qty: 2 },
        { ref: "garlic-vinegar", qty: 2, unit: "tbsp", optional: true },
        {
          ref: "birds-eye-chili",
          qty: 2,
          optional: true,
          alternatives: [
            { ref: "chili", qty: 1, sense: "taste" },
            { ref: "cayenne-pepper", qty: 0.5, unit: "tsp", sense: "taste" },
          ],
        },
      ],
    },
    {
      id: "hot-sauce",
      optional: true,
      items: [
        { ref: "hoisin-sauce", qty: 2, unit: "tbsp" },
        { ref: "sriracha", qty: 1, unit: "tbsp" },
      ],
    },
  ],
  steps: [
    {
      id: "broth",
      cook: {
        timer: { seconds: 3 * 3600 },
        uses: [
          "marrow-bone",
          "beef-short-rib",
          "water",
          "onion",
          "ginger",
          "star-anise",
          "cinnamon-stick",
          "black-cardamom",
        ],
      },
    },
    { id: "skim", cook: { uses: ["fish-sauce"] } },
    { id: "noodles", cook: { timer: { seconds: 30 }, uses: ["banh-pho-noodles"] } },
    {
      id: "assembly",
      cook: {
        uses: [
          "beef-shank",
          "egg",
          "scallion",
          "cilantro",
          "thai-basil",
          "culantro",
          "bean-sprouts",
          "lime",
          "garlic-vinegar",
          "birds-eye-chili",
        ],
        cuts: ["beef", "scallion"],
      },
    },
    { id: "hot-sauce", needs: ["hoisin-sauce"], cook: { uses: ["hoisin-sauce", "sriracha"] } },
  ],
  equipment: [
    { id: "stockpot" },
    { id: "cast-iron-pan" },
    { id: "fine-strainer" },
    { id: "noodle-basket", ref: "noodle-basket" },
    { id: "dipping-bowls", needs: ["hoisin-sauce"] },
  ],
  techniques: [
    { id: "dry-toast" },
    { id: "simmer" },
    { id: "skim" },
    { id: "blanch" },
    { id: "slice-against-grain", needs: ["beef-shank"] },
    { id: "slice-thin", needs: ["scallion"] },
  ],
  prepCuts: { "beef-shank": "beef", scallion: "scallion" },
};

/* ===== Phở gà — near: the same bowl, another broth ========================== */

const phoGa: DeclinationStructure = {
  id: "pho-ga",
  mother: "pho-bo",
  place: { lat: 21.0306, lon: 105.8484 },
  ingredients: [
    {
      patch: "broth",
      set: {
        lines: [
          { replace: "marrow-bone", with: { ref: "chicken", qty: 1, whole: true } },
          { replace: "beef-short-rib", with: { ref: "chicken-carcass", qty: 2, whole: true } },
          { patch: "ginger", set: { qty: 100 } },
          { remove: "black-cardamom" },
        ],
      },
    },
    { patch: "bowls", set: { lines: [{ remove: "beef-shank" }, { remove: "egg" }] } },
    {
      patch: "garnishes",
      set: { lines: [{ add: { ref: "makrut-lime-leaf", qty: 6 }, after: "lime" }] },
    },
  ],
  steps: [
    {
      patch: "broth",
      set: {
        cook: {
          timer: { seconds: 90 * 60 },
          uses: [
            "chicken",
            "chicken-carcass",
            "water",
            "onion",
            "ginger",
            "star-anise",
            "cinnamon-stick",
          ],
        },
      },
    },
    { add: { id: "chicken", cook: { uses: ["chicken"] } }, after: "skim" },
    {
      patch: "assembly",
      set: {
        cook: {
          uses: [
            "scallion",
            "cilantro",
            "thai-basil",
            "culantro",
            "bean-sprouts",
            "lime",
            "makrut-lime-leaf",
            "garlic-vinegar",
            "birds-eye-chili",
          ],
          cuts: ["scallion"],
        },
      },
    },
  ],
  techniques: [
    { id: "dry-toast" },
    { id: "simmer" },
    { id: "skim" },
    { id: "blanch" },
    { id: "slice-thin", needs: ["scallion"] },
  ],
  prepCuts: { scallion: "scallion" },
};

/* ===== Phở chay — far: another broth, another town, another story =========== */

const phoChay: DeclinationStructure = {
  id: "pho-chay",
  mother: "pho-bo",
  place: { lat: 16.4537, lon: 107.5629 },
  postcard: null,
  ingredients: [
    {
      replace: "broth",
      with: {
        id: "broth",
        items: [
          { ref: "daikon", qty: 500, unit: "g" },
          { ref: "carrot", qty: 2 },
          { ref: "shiitake", qty: 8 },
          { ref: "apple", qty: 1 },
          { ref: "water", qty: 2500, unit: "ml" },
          { ref: "onion", qty: 2 },
          { ref: "ginger", qty: 60, unit: "g" },
          { ref: "star-anise", qty: 3 },
          { ref: "cinnamon-stick", qty: 1 },
          { ref: "soy-sauce", qty: 4, unit: "tbsp" },
        ],
      },
    },
    {
      patch: "bowls",
      set: {
        lines: [
          { replace: "beef-shank", with: { ref: "tofu", qty: 300, unit: "g" } },
          { remove: "egg" },
        ],
      },
    },
  ],
  steps: [
    {
      replace: "broth",
      with: {
        id: "broth",
        cook: {
          timer: { seconds: 3600 },
          uses: [
            "daikon",
            "carrot",
            "shiitake",
            "apple",
            "water",
            "onion",
            "ginger",
            "star-anise",
            "cinnamon-stick",
          ],
        },
      },
    },
    { patch: "skim", set: { cook: { uses: ["soy-sauce"] } } },
    { add: { id: "tofu", cook: { uses: ["tofu"] } }, after: "skim" },
    {
      patch: "assembly",
      set: {
        cook: {
          uses: [
            "scallion",
            "cilantro",
            "thai-basil",
            "culantro",
            "bean-sprouts",
            "lime",
            "garlic-vinegar",
            "birds-eye-chili",
          ],
          cuts: ["scallion"],
        },
      },
    },
  ],
  techniques: [
    { id: "dry-toast" },
    { id: "simmer" },
    { id: "skim" },
    { id: "blanch" },
    { id: "slice-thin", needs: ["scallion"] },
  ],
  prepCuts: { scallion: "scallion" },
};

/* ===== Phở cuốn — very far: no broth at all, the same noodle ================ */

const phoCuon: DeclinationStructure = {
  id: "pho-cuon",
  mother: "pho-bo",
  place: { lat: 21.0453, lon: 105.838 },
  ingredients: [
    {
      id: "rolls",
      items: [
        { ref: "rice-noodle-sheet", qty: 500, unit: "g" },
        { ref: "beef", qty: 400, unit: "g" },
        { ref: "garlic", qty: 4, unit: "clove" },
        { ref: "fish-sauce", qty: 1, unit: "tbsp", alternatives: [SOY_FOR_FISH] },
        { ref: "neutral-oil", qty: 2, unit: "tbsp" },
        { ref: "lettuce", qty: 1, whole: true },
        {
          ref: "mint",
          qty: 0.5,
          unit: "bunch",
          alternatives: [{ ref: "thai-basil", qty: 0.5, unit: "bunch" }],
        },
        { ref: "cilantro", qty: 0.5, unit: "bunch" },
      ],
    },
    {
      id: "dipping-sauce",
      items: [
        { ref: "fish-sauce", qty: 3, unit: "tbsp", alternatives: [SOY_FOR_FISH] },
        { ref: "lime", qty: 1 },
        { ref: "caster-sugar", qty: 2, unit: "tbsp" },
        { ref: "garlic", qty: 1, unit: "clove" },
        { ref: "water", qty: 6, unit: "tbsp" },
        {
          ref: "birds-eye-chili",
          qty: 1,
          optional: true,
          alternatives: [{ ref: "birds-eye-chili", qty: 3, sense: "taste" }],
        },
      ],
    },
  ],
  steps: [
    {
      id: "sauce",
      cook: {
        uses: [
          "caster-sugar",
          "water",
          "lime",
          "dipping-sauce:garlic",
          "dipping-sauce:fish-sauce",
          "birds-eye-chili",
        ],
      },
    },
    {
      id: "beef",
      cook: {
        timer: { seconds: 600 },
        uses: ["beef", "rolls:garlic", "rolls:fish-sauce", "neutral-oil"],
      },
    },
    { id: "roll", cook: { uses: ["rice-noodle-sheet", "lettuce", "mint", "cilantro"] } },
    { id: "serve", cook: { uses: [] } },
  ],
  equipment: [{ id: "wok" }, { id: "dipping-bowls" }],
  techniques: [],
  prepCuts: {},
};

/* ===== Som tam — the first page outside the phở family ====================== */

const somTam: RecipePageStructure = {
  id: "som-tam",
  place: { lat: 16.4322, lon: 102.8236 },
  postcard: null,
  baseServings: 2,
  /** The papaya, shredded coarse: a stick, wider and longer than a classic julienne. */
  cuts: {
    papaya: { technique: "julienne", gauge: { shape: "stick", section: 2, length: [50, 80] } },
  },
  ingredients: [
    {
      id: "base",
      items: [
        { ref: "garlic", qty: 2, unit: "clove" },
        {
          ref: "birds-eye-chili",
          qty: 3,
          alternatives: [{ ref: "chili", qty: 1, sense: "taste" }],
        },
        { ref: "dried-shrimp", qty: 1, unit: "tbsp", optional: true },
        { ref: "peanut", qty: 2, unit: "tbsp", optional: true },
        {
          ref: "palm-sugar",
          qty: 1.5,
          unit: "tbsp",
          alternatives: [{ ref: "brown-sugar", qty: 1, unit: "tbsp", sense: "fallback" }],
        },
      ],
    },
    {
      id: "bruise",
      items: [
        {
          ref: "yardlong-bean",
          qty: 3,
          alternatives: [{ ref: "green-bean", qty: 80, unit: "g", sense: "fallback" }],
        },
        { ref: "tomato", qty: 1, caliber: "f" },
      ],
    },
    {
      id: "dressing",
      items: [
        { ref: "lime", qty: 1 },
        { ref: "fish-sauce", qty: 2, unit: "tbsp", alternatives: [SOY_FOR_FISH] },
      ],
    },
    {
      id: "papaya",
      items: [
        {
          ref: "green-papaya",
          qty: 300,
          unit: "g",
          alternatives: [{ ref: "carrot", qty: 300, unit: "g", sense: "fallback" }],
        },
      ],
    },
  ],
  steps: [
    { id: "papaya", cook: { uses: ["green-papaya"], cuts: ["papaya"] } },
    { id: "base", cook: { uses: ["garlic", "birds-eye-chili"] } },
    { id: "crunch", cook: { uses: ["palm-sugar", "dried-shrimp", "peanut"] } },
    { id: "bruise", cook: { uses: ["yardlong-bean", "tomato"] } },
    { id: "dressing", cook: { uses: ["lime", "fish-sauce"] } },
    { id: "toss", cook: { timer: { seconds: 60 }, uses: ["green-papaya"] } },
  ],
  equipment: [{ id: "krok", ref: "krok" }, { id: "shredder" }, { id: "spoon" }],
  techniques: [{ id: "julienne" }, { id: "pound" }],
  prepCuts: { "green-papaya": "papaya" },
};

/** Every page's structure — the same in every language. */
export const recipePageStructures: RecipePageStructures = {
  "pho-bo": phoBo,
  "pho-ga": phoGa,
  "pho-chay": phoChay,
  "pho-cuon": phoCuon,
  "som-tam": somTam,
};

/* ===== The pages in a language ============================================== */

/** The pages' words, by language — the pseudo-locale is the French, mirrored. */
const PAGE_TEXTS: Record<Lang, RecipePageTexts> = { fr: frPages, en: enPages };
/** The cards' words, by language — for the families. */
const CARD_TEXTS: Record<Lang, RecipeTexts> = { fr: frCards, en: enCards };

const pagesByLocale = new Map<Locale, Record<string, RecipePage>>();
const cardsByLocale = new Map<Locale, DemoRecipe[]>();

/** Every page in a locale, dressed once per locale. */
function pagesIn(locale: Locale): Record<string, RecipePage> {
  let pages = pagesByLocale.get(locale);
  if (!pages) {
    const texts = locale === PSEUDO ? pseudoRecipePages(PAGE_TEXTS.fr) : PAGE_TEXTS[langOf(locale)];
    pages = dressRecipePages(recipePageStructures, texts);
    pagesByLocale.set(locale, pages);
  }
  return pages;
}

/** Every card in a locale, dressed once per locale. */
function cardsIn(locale: Locale): DemoRecipe[] {
  let cards = cardsByLocale.get(locale);
  if (!cards) {
    const texts = locale === PSEUDO ? pseudoDeep(CARD_TEXTS.fr) : CARD_TEXTS[langOf(locale)];
    cards = dressRecipes(recipeStructures, texts);
    cardsByLocale.set(locale, cards);
  }
  return cards;
}

/** The recipes that have a page of their own — in every language. */
export function hasPage(id: string): boolean {
  return id in recipePageStructures;
}

/** The page of a recipe, read whole — a declination over its mother — in a locale. */
export function recipePage(id: string, locale: Locale): RecipePage {
  const page = pagesIn(locale)[id];
  if (!page) throw new Error(`recipePage: no page for « ${id} »`);
  return page;
}

/** A recipe's family: its mother first, then her declinations, in the cards' order. */
export function familyOf(id: string, locale: Locale): DemoRecipe[] {
  const cards = cardsIn(locale);
  const card = cards.find((r) => r.id === id);
  const motherId = card?.mother ?? id;
  return cards.filter((r) => r.id === motherId || r.mother === motherId);
}

/* ===== The reader's choice, followed into the page ========================== */

/** « [[ref|texte]] » and « {{ref|texte}} » — the two marks a step's text can carry. */
const CITE = /\[\[([a-z0-9:-]+)\|([^\]]+)\]\]/g;
const CLAUSE = /\{\{([a-z0-9-]+)\|((?:[^{}])+?)\}\}/g;

/**
 * A step's text as the reader's choice has it: a clause on a removed optional goes, a mark on a
 * replaced ingredient cites the alternative — in its own words when it gives them (`rewrites`,
 * keyed by the mark's words in the text's language), by its name otherwise: the one the recipe
 * gives it, else the catalog's (`catalog`, the pantry in the text's language). The marks stay marks:
 * `linked`/`plain` read them after.
 */
export function adaptText(
  text: string,
  swaps: Record<string, IngredientAlternative | null>,
  catalog: Pantry,
): string {
  return text
    .replace(CLAUSE, (_whole, ref: string, words: string) => (swaps[ref] === null ? "" : words))
    .replace(CITE, (_whole, key: string, words: string) => {
      // « group:ref » cites one line of a ref that sits in two groups; the page reads the ref.
      const ref = key.includes(":") ? key.slice(key.indexOf(":") + 1) : key;
      const alt = swaps[key];
      if (!alt) return `[[${ref}|${words}]]`;
      const said = alt.rewrites?.[words] ?? alt.name ?? catalog[alt.ref]?.name ?? alt.ref;
      return `[[${alt.ref}|${said}]]`;
    });
}

/** Everything the page shows that follows the reader's choice. */
export interface AdaptedRecipe {
  choice: IngredientChoice;
  /** The lines kept, named, alternatives substituted — for the basket and the cooking mode */
  picked: Array<Ingredient & { name: string }>;
  swaps: Record<string, IngredientAlternative | null>;
  /** The steps that still hold, their texts adapted, what they use followed to the alternatives */
  steps: PageStep[];
  equipment: PageEquipment[];
  techniques: PageTechnique[];
  /** The diets (among those offered) the reader's selection meets and the recipe as written doesn't */
  newlyMet: string[];
}

/** The diets a page may say the reader's selection now meets. */
export const SHOWN_DIETS = ["no-fish", "vegetarian", "vegan", "no-pork", "no-gluten"] as const;

/**
 * The page as the reader's choice has it. Language-free: the page brings its language's words
 * (and its alternatives' `rewrites`), `catalog` names the lines in that same language.
 */
export function adaptRecipe(
  page: RecipePage,
  choice: IngredientChoice,
  catalog: Pantry,
): AdaptedRecipe {
  const swaps = choiceSwaps(page.ingredients, choice);
  const kept = (needs?: string[]) => !needs?.some((ref) => swaps[ref] === null);
  // What a step uses, followed to the alternatives — « group:ref » keeps its group.
  const follow = (key: string) => {
    const s = swaps[key];
    if (s === null) return [];
    if (!s) return [key];
    return [key.includes(":") ? `${key.slice(0, key.indexOf(":"))}:${s.ref}` : s.ref];
  };
  const picked = selectIngredients(page.ingredients, choice, catalog);
  const asWritten = selectIngredients(page.ingredients, defaultChoice(page.ingredients), catalog);
  const before = new Set(dietsMet(asWritten, SHOWN_DIETS, catalog));
  return {
    choice,
    picked,
    swaps,
    steps: page.steps
      .filter((st) => kept(st.needs))
      .map((st) => ({
        ...st,
        body: adaptText(st.body, swaps, catalog),
        cook: { ...st.cook, uses: st.cook.uses.flatMap(follow) },
      })),
    equipment: page.equipment.filter((e) => kept(e.needs)),
    techniques: page.techniques.filter((t) => kept(t.needs)),
    newlyMet: dietsMet(picked, SHOWN_DIETS, catalog).filter((d) => !before.has(d)),
  };
}

/**
 * The choice a page opens with: the one the reader left on it, or else the recipe as written
 * adapted to the diets of their profile. `adapted` lists what the diets changed, `conflicts`
 * what they couldn't — named from `catalog`.
 */
export function openingChoice(
  page: RecipePage,
  diets: readonly string[],
  stored: IngredientChoice | undefined,
  catalog: Pantry,
): { choice: IngredientChoice; conflicts: DietConflict[] } {
  const base = stored ?? defaultChoice(page.ingredients);
  const adapted = dietChoice(page.ingredients, diets, catalog, base);
  return stored ? { choice: stored, conflicts: adapted.conflicts } : adapted;
}
