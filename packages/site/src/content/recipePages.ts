import {
  langOf,
  PSEUDO,
  pseudoDeep,
  type CutGaugeProps,
  type Declinable,
  type Ingredient,
  type IngredientAlternative,
  type IngredientGroup,
  type Lang,
  type ImageSource,
  type ListPatch,
  type Locale,
} from "@atlas-gourmand/ui";
import { recipes as enCards } from "./en/recipes";
import { recipePages as enPages } from "./en/recipePages";
import { recipePages as frPages } from "./fr/recipePages";
import { recipes as frCards } from "./fr/recipes";
import { dressRecipePages, pseudoRecipePages, type RecipePageTexts } from "./recipePageTexts";
import { dressRecipes, type RecipeTexts } from "./recipeTexts";
import { recipeStructures, type DemoRecipe } from "./data";
import type { EquipmentItem } from "./encyclopediaData";
import { responsiveImage } from "./responsiveImage";

/*
 * The recipe pages — everything a recipe's page shows, as data: its place, its story, its
 * ingredients, its steps, what the cooking mode adds to them. A declination is written as what
 * it changes to its mother (`Declination`): the near ones in a few lines, the far ones nearly
 * whole. `recipePage(id, locale)` reads one whole, `adaptRecipe` (`adapt.ts`) follows the reader's
 * choice into it.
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
 * A step of the page. Its `body` is one action's sentence, or one action a line (`stepLines`); it
 * cites what has a page as « [[ref|texte]] », the words that only hold while an optional is kept
 * as « {{ref|texte}} » (removed, the clause goes — a whole line with it), and what the cook
 * watches for as « ((jusqu'à…)) », in its action's sentence. `needs` lists the refs without which
 * the step itself goes (the hot sauce's step, without the sauce).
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
  /** A real place tied to the dish (a market, a street, a town), or its region: the waypoint's pin and its note */
  place: { label: string; lat: number; lon: number; note: string };
  /** The dish's facts, reported — `place` signs it, the place alone, in its local spelling, no date */
  story: { text: string; place: string };
  sketch: { caption: string; imageNote: string };
  /** The old postcard of the place — none until one is found or made */
  postcard: RecipePostcard | null;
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

/**
 * The old postcard at the foot of a recipe. A real historical card (`kind: "card"`) is shown as it
 * is — its own ratio, its own paper, its printed legend in the picture; a photograph (`"photo"`, a
 * historical one or a generated one) is aged into a postcard by `Photo`, with its `printed` line.
 */
export interface RecipePostcard {
  image: ImageSource;
  kind: PostcardKind;
  alt: string;
  /** Handwritten under it: the place and the date of the picture */
  caption: string;
  /** A photograph's printed line, in the margin the site draws — never on a real card */
  printed?: string;
  /**
   * The small printed line under it: author (or « auteur inconnu »), date, source, « domaine
   * public » — for a historical image; a generated picture carries none
   */
  credit?: string;
}

/** A real printed postcard, shown as it is — or a photograph the site ages into one. */
export type PostcardKind = "card" | "photo";

/** A mother's page without its words. */
export interface RecipePageStructure {
  id: string;
  family?: { lang?: string };
  place: { lat: number; lon: number };
  /** `assets/photos/places/<recipe-id>.jpg` and its smaller widths, through `responsiveImage` */
  postcard: Pick<RecipePostcard, "image" | "kind"> | null;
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
  postcard: { image: responsiveImage("photos/places/pho-bo.jpg", 1600, 900), kind: "photo" },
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

/* ===== Flamiche au maroilles — a yeast dough, the slices pressed in ========== */

const flamicheAuMaroilles: RecipePageStructure = {
  id: "flamiche-au-maroilles",
  place: { lat: 50.1358, lon: 3.7617 },
  postcard: {
    image: responsiveImage("photos/places/flamiche-au-maroilles.jpg", 1600, 893),
    kind: "photo",
  },
  baseServings: 4,
  ingredients: [
    {
      id: "dough",
      items: [
        { ref: "wheat-flour", qty: 250, unit: "g" },
        { ref: "milk", qty: 10, unit: "cl" },
        {
          ref: "fresh-yeast",
          qty: 10,
          unit: "g",
          alternatives: [{ ref: "dry-yeast", qty: 5, unit: "g", sense: "fallback" }],
        },
        { ref: "caster-sugar", qty: 1, unit: "tsp" },
        { ref: "fine-salt", qty: 0.5, unit: "tsp" },
        { ref: "egg", qty: 1 },
        { ref: "butter", qty: 40, unit: "g" },
      ],
    },
    {
      id: "topping",
      items: [
        { ref: "maroilles", qty: 360, unit: "g" },
        { ref: "creme-fraiche", qty: 6, unit: "tbsp" },
        { ref: "black-pepper", qty: 0.5, unit: "tsp" },
      ],
    },
  ],
  steps: [
    {
      id: "dough",
      cook: {
        uses: ["fresh-yeast", "milk", "caster-sugar", "wheat-flour", "fine-salt", "egg", "butter"],
      },
    },
    { id: "rise", cook: { timer: { seconds: 3600 }, uses: [] } },
    { id: "cheese", cook: { uses: ["maroilles"] } },
    { id: "shape", cook: { uses: ["creme-fraiche", "black-pepper", "maroilles"] } },
    { id: "proof", cook: { timer: { seconds: 1800 }, uses: [] } },
    { id: "bake", cook: { timer: { seconds: 1500 }, uses: [] } },
  ],
  equipment: [{ id: "mixing-bowl" }, { id: "tart-tin" }],
  techniques: [{ id: "knead" }],
  prepCuts: {},
};

/* ===== Pão de queijo — Bernard's method, the Minas dough ==================== */

const paoDeQueijo: RecipePageStructure = {
  id: "pao-de-queijo",
  family: { lang: "pt" },
  place: { lat: -19.9226, lon: -43.943 },
  postcard: { image: responsiveImage("photos/places/pao-de-queijo.jpg", 1600, 1001), kind: "card" },
  baseServings: 15,
  ingredients: [
    {
      id: "scald",
      items: [
        {
          ref: "tapioca-starch",
          qty: 500,
          unit: "g",
          alternatives: [{ ref: "sour-cassava-starch", qty: 500, unit: "g", sense: "choice" }],
        },
        { ref: "fine-salt", qty: 2, unit: "tsp" },
        { ref: "milk", qty: 180, unit: "ml" },
        { ref: "water", qty: 180, unit: "ml" },
        { ref: "neutral-oil", qty: 100, unit: "ml" },
      ],
    },
    {
      id: "dough",
      items: [
        {
          ref: "comte",
          qty: 200,
          unit: "g",
          alternatives: [{ ref: "minas-cheese", qty: 200, unit: "g", sense: "choice" }],
        },
        { ref: "parmesan", qty: 200, unit: "g" },
        { ref: "egg", qty: 3 },
      ],
    },
  ],
  steps: [
    {
      id: "scald",
      cook: { uses: ["tapioca-starch", "fine-salt", "milk", "water", "neutral-oil"] },
    },
    { id: "cheese", cook: { timer: { seconds: 600 }, uses: ["comte", "parmesan"] } },
    { id: "eggs", cook: { uses: ["egg"] } },
    { id: "shape", cook: { uses: [] } },
    { id: "bake", cook: { timer: { seconds: 1080 }, uses: [] } },
  ],
  equipment: [
    { id: "saucepan" },
    { id: "mixing-bowl" },
    { id: "wooden-spoon" },
    { id: "grater" },
    { id: "baking-sheet" },
  ],
  techniques: [{ id: "scald-starch" }, { id: "knead" }],
  prepCuts: {},
};

/* ===== Pão de queijo recheado — the same dough, a cold heart ================ */

const paoDeQueijoRecheado: DeclinationStructure = {
  id: "pao-de-queijo-recheado",
  mother: "pao-de-queijo",
  place: { lat: -19.9192, lon: -43.9386 },
  ingredients: [
    {
      add: {
        id: "filling",
        items: [
          {
            ref: "cream-cheese",
            qty: 200,
            unit: "g",
            alternatives: [{ ref: "requeijao", qty: 200, unit: "g", sense: "choice" }],
          },
          { ref: "chives", qty: 0.5, unit: "bunch", optional: true },
        ],
      },
      before: "scald",
    },
  ],
  steps: [
    {
      add: { id: "filling", cook: { timer: { seconds: 1800 }, uses: ["cream-cheese", "chives"] } },
      before: "scald",
    },
    { add: { id: "ready", cook: { uses: [] } }, before: "shape" },
    { patch: "shape", set: { cook: { uses: ["cream-cheese"] } } },
    { patch: "bake", set: { cook: { timer: { seconds: 1500 }, uses: [] } } },
  ],
  // Restated: the labels read the raw structure, not the inherited one.
  techniques: [{ id: "scald-starch" }, { id: "knead" }],
};

/* ===== Laab moo — the mother: pork, padaek and toasted rice ================== */

/**
 * The laab's utensils: the sticky rice basket, the mortar, the wok, the cleaver, the saucepan. A
 * declination that rewrites a utensil's words restates them all (words aren't inherited).
 */
const LAAB_EQUIPMENT: EquipmentStructure[] = [
  { id: "steamer", ref: "sticky-rice-steamer" },
  { id: "krok", ref: "krok" },
  { id: "wok" },
  { id: "cleaver" },
  { id: "saucepan" },
];

const laabMoo: RecipePageStructure = {
  id: "laab-moo",
  family: { lang: "lo-Latn" },
  place: { lat: 19.8887, lon: 102.1359 },
  postcard: { image: responsiveImage("photos/places/laab-moo.jpg", 1600, 1101), kind: "card" },
  baseServings: 4,
  ingredients: [
    { id: "rice", items: [{ ref: "sticky-rice", qty: 400, unit: "g" }] },
    { id: "khao-khua", items: [{ ref: "sticky-rice", qty: 2, unit: "tbsp" }] },
    {
      id: "meat",
      items: [
        { ref: "pork", qty: 500, unit: "g" },
        { ref: "water", qty: 3, unit: "tbsp" },
        { ref: "pork-skin", qty: 100, unit: "g", optional: true, defaultIncluded: false },
        { ref: "pork-liver", qty: 100, unit: "g", optional: true, defaultIncluded: false },
      ],
    },
    {
      id: "seasoning",
      items: [
        {
          ref: "padaek",
          qty: 1.5,
          unit: "tbsp",
          alternatives: [
            { ref: "fish-sauce", qty: 2, unit: "tbsp", sense: "choice" },
            { ...SOY_FOR_FISH, qty: 1.5, unit: "tbsp" },
          ],
        },
        { ref: "lime", qty: 1, optional: true },
        {
          ref: "chili-flakes",
          qty: 0.5,
          unit: "tsp",
          alternatives: [
            { ref: "chili-flakes", qty: 1, unit: "tsp", sense: "taste" },
            { ref: "espelette-pepper", qty: 1, unit: "tsp", sense: "taste" },
          ],
        },
        {
          ref: "birds-eye-chili",
          qty: 4,
          alternatives: [{ ref: "birds-eye-chili", qty: 4, sense: "taste" }],
        },
        { ref: "msg", qty: 0.25, unit: "tsp", optional: true },
      ],
    },
    {
      id: "garlic",
      optional: true,
      defaultIncluded: false,
      items: [
        { ref: "garlic", qty: 4, unit: "clove" },
        { ref: "neutral-oil", qty: 2, unit: "tbsp" },
      ],
    },
    {
      id: "herbs",
      items: [
        { ref: "shallot", qty: 3 },
        { ref: "scallion", qty: 3 },
        { ref: "cilantro", qty: 5, unit: "sprig" },
        { ref: "mint", qty: 0.5, unit: "bunch" },
        { ref: "banana-flower", qty: 0.25, optional: true },
      ],
    },
    {
      id: "side",
      items: [
        { ref: "cabbage", qty: 0.25 },
        { ref: "cucumber", qty: 1 },
        {
          ref: "yardlong-bean",
          qty: 4,
          alternatives: [{ ref: "green-bean", qty: 100, unit: "g", sense: "fallback" }],
        },
        { ref: "culantro", qty: 6, unit: "leaf", optional: true },
      ],
    },
  ],
  steps: [
    { id: "rice", cook: { timer: { seconds: 1500 }, uses: ["rice:sticky-rice"] } },
    { id: "khao-khua", cook: { timer: { seconds: 600 }, uses: ["khao-khua:sticky-rice"] } },
    { id: "skin", needs: ["pork-skin"], cook: { timer: { seconds: 1800 }, uses: ["pork-skin"] } },
    { id: "liver", needs: ["pork-liver"], cook: { timer: { seconds: 60 }, uses: ["pork-liver"] } },
    {
      id: "garlic",
      needs: ["garlic:garlic"],
      cook: { timer: { seconds: 180 }, uses: ["garlic:garlic", "neutral-oil"] },
    },
    { id: "chop", cook: { uses: ["pork"] } },
    { id: "cook", cook: { timer: { seconds: 300 }, uses: ["pork", "meat:water"] } },
    {
      id: "season",
      cook: {
        uses: [
          "padaek",
          "lime",
          "chili-flakes",
          "msg",
          "pork-skin",
          "pork-liver",
          "birds-eye-chili",
        ],
      },
    },
    {
      id: "herbs",
      cook: { uses: ["herbs:shallot", "scallion", "cilantro", "mint", "banana-flower"] },
    },
    { id: "serve", cook: { uses: ["cabbage", "cucumber", "yardlong-bean", "culantro"] } },
  ],
  equipment: LAAB_EQUIPMENT,
  techniques: [
    { id: "dry-toast" },
    { id: "pound" },
    { id: "hand-chop" },
    { id: "slice-thin" },
    { id: "mince" },
  ],
  prepCuts: {},
};

/* ===== Laab kai — chicken, with Luang Prabang's grilled paste ================= */

const laabKai: DeclinationStructure = {
  id: "laab-kai",
  mother: "laab-moo",
  place: { lat: 19.8923, lon: 102.1356 },
  ingredients: [
    {
      add: {
        id: "broth",
        items: [
          { ref: "chicken-carcass", qty: 1 },
          { ref: "water", qty: 600, unit: "ml" },
          { ref: "chicken-giblets", qty: 150, unit: "g", optional: true, defaultIncluded: false },
        ],
      },
      before: "meat",
    },
    {
      add: {
        id: "paste",
        items: [
          { ref: "galangal", qty: 3, unit: "slice" },
          {
            ref: "dried-red-chili",
            qty: 1,
            alternatives: [
              { ref: "dried-red-chili", qty: 3, sense: "taste" },
              { ref: "espelette-pepper", qty: 1, unit: "tsp", sense: "taste" },
            ],
          },
          { ref: "shallot", qty: 2 },
          { ref: "garlic", qty: 4, unit: "clove" },
          {
            ref: "thai-eggplant",
            qty: 3,
            alternatives: [{ ref: "eggplant", qty: 100, unit: "g", sense: "fallback" }],
          },
        ],
      },
      before: "meat",
    },
    {
      patch: "meat",
      set: {
        lines: [
          { replace: "pork", with: { ref: "chicken", qty: 500, unit: "g" } },
          { remove: "water" },
          { remove: "pork-skin" },
          { remove: "pork-liver" },
        ],
      },
    },
    { patch: "seasoning", set: { lines: [{ remove: "chili-flakes" }] } },
    { patch: "garlic", set: { defaultIncluded: true } },
    {
      patch: "herbs",
      set: { lines: [{ add: { ref: "makrut-lime-leaf", qty: 3 }, after: "mint" }] },
    },
  ],
  steps: [
    { remove: "skin" },
    { remove: "liver" },
    {
      add: {
        id: "broth",
        cook: {
          timer: { seconds: 1200 },
          uses: ["chicken-carcass", "broth:water", "chicken-giblets"],
        },
      },
      after: "khao-khua",
    },
    {
      add: {
        id: "paste",
        cook: {
          timer: { seconds: 600 },
          uses: ["galangal", "dried-red-chili", "paste:shallot", "paste:garlic", "thai-eggplant"],
        },
      },
      after: "broth",
    },
    { patch: "chop", set: { cook: { uses: ["chicken"] } } },
    { patch: "cook", set: { cook: { timer: { seconds: 300 }, uses: ["chicken"] } } },
    {
      patch: "season",
      set: { cook: { uses: ["padaek", "lime", "msg", "chicken-giblets", "birds-eye-chili"] } },
    },
    {
      patch: "herbs",
      set: {
        cook: {
          uses: [
            "herbs:shallot",
            "scallion",
            "cilantro",
            "mint",
            "makrut-lime-leaf",
            "banana-flower",
          ],
        },
      },
    },
  ],
  // Restated whole: a utensil's words aren't inherited, and the cleaver's speak of the chicken.
  equipment: LAAB_EQUIPMENT,
  // Restated: the labels read the raw structure, not the inherited one.
  techniques: [
    { id: "dry-toast" },
    { id: "pound" },
    { id: "simmer" },
    { id: "skim" },
    { id: "hand-chop" },
    { id: "slice-thin" },
    { id: "mince" },
  ],
};

/* ===== Laab ped — duck, its skin rendered crisp ============================== */

const laabPed: DeclinationStructure = {
  id: "laab-ped",
  mother: "laab-moo",
  ingredients: [
    {
      patch: "meat",
      set: {
        lines: [
          { replace: "pork", with: { ref: "duck", qty: 700, unit: "g" } },
          { add: { ref: "garlic", qty: 4, unit: "clove" }, after: "duck" },
          { remove: "pork-skin" },
          {
            replace: "pork-liver",
            with: {
              ref: "duck-giblets",
              qty: 150,
              unit: "g",
              optional: true,
              defaultIncluded: false,
            },
          },
        ],
      },
    },
    // The garlic goes into the duck's fat, before the mince: the fried garlic is gone.
    { remove: "garlic" },
    {
      patch: "herbs",
      set: { lines: [{ add: { ref: "makrut-lime-leaf", qty: 3 }, after: "mint" }] },
    },
  ],
  steps: [
    { remove: "skin" },
    { remove: "liver" },
    { remove: "garlic" },
    {
      add: { id: "duck-skin", cook: { timer: { seconds: 720 }, uses: ["duck"] } },
      after: "khao-khua",
    },
    {
      add: {
        id: "giblets",
        needs: ["duck-giblets"],
        cook: { timer: { seconds: 180 }, uses: ["duck-giblets"] },
      },
      after: "duck-skin",
    },
    { patch: "chop", set: { cook: { uses: ["duck"] } } },
    {
      patch: "cook",
      set: { cook: { timer: { seconds: 300 }, uses: ["duck", "meat:garlic", "meat:water"] } },
    },
    {
      patch: "season",
      set: {
        cook: {
          uses: ["padaek", "lime", "chili-flakes", "msg", "duck-giblets", "birds-eye-chili"],
        },
      },
    },
    {
      patch: "herbs",
      set: {
        cook: {
          uses: [
            "herbs:shallot",
            "scallion",
            "cilantro",
            "mint",
            "makrut-lime-leaf",
            "banana-flower",
          ],
        },
      },
    },
  ],
  // Restated whole: the cleaver's words speak of the duck; the saucepan only blanches the giblets.
  equipment: [
    { id: "steamer", ref: "sticky-rice-steamer" },
    { id: "krok", ref: "krok" },
    { id: "wok" },
    { id: "cleaver" },
    { id: "saucepan", needs: ["duck-giblets"] },
  ],
  // Restated: the labels read the raw structure, not the inherited one.
  techniques: [
    { id: "dry-toast" },
    { id: "pound" },
    { id: "blanch", needs: ["duck-giblets"] },
    { id: "hand-chop" },
    { id: "slice-thin" },
    { id: "mince" },
  ],
};

/* ===== Laab pa — freshwater fish, cooked, with a grilled paste ================ */

const laabPa: DeclinationStructure = {
  id: "laab-pa",
  mother: "laab-moo",
  place: { lat: 20.9467, lon: 101.405 },
  postcard: { image: responsiveImage("photos/places/laab-pa.jpg", 1600, 893), kind: "photo" },
  ingredients: [
    {
      patch: "khao-khua",
      set: { lines: [{ patch: "sticky-rice", set: { qty: 2.5 } }] },
    },
    {
      add: {
        id: "broth",
        items: [
          { ref: "fish-bones", qty: 300, unit: "g", optional: true },
          { ref: "water", qty: 500, unit: "ml" },
          { ref: "lemongrass", qty: 1, unit: "stem" },
          { ref: "makrut-lime-leaf", qty: 3 },
        ],
      },
      before: "meat",
    },
    {
      add: {
        id: "paste",
        items: [
          { ref: "galangal", qty: 3, unit: "slice" },
          { ref: "shallot", qty: 4 },
          { ref: "garlic", qty: 6, unit: "clove" },
          {
            ref: "thai-eggplant",
            qty: 4,
            alternatives: [{ ref: "eggplant", qty: 120, unit: "g", sense: "fallback" }],
          },
        ],
      },
      before: "meat",
    },
    {
      patch: "meat",
      set: {
        lines: [
          {
            replace: "pork",
            with: {
              ref: "tilapia",
              qty: 500,
              unit: "g",
              alternatives: [{ ref: "pike-perch", qty: 500, unit: "g", sense: "fallback" }],
            },
          },
          { remove: "water" },
          { remove: "pork-skin" },
          { remove: "pork-liver" },
        ],
      },
    },
    {
      patch: "seasoning",
      set: {
        lines: [
          // The soy sauce leaves: in a fish laab, it wouldn't make the dish fish-free.
          {
            patch: "padaek",
            set: { alternatives: [{ ref: "fish-sauce", qty: 2, unit: "tbsp", sense: "choice" }] },
          },
          // Luang Namtha's laab takes no lime: one click puts it back.
          { patch: "lime", set: { defaultIncluded: false } },
          { remove: "chili-flakes" },
          { remove: "msg" },
        ],
      },
    },
    {
      patch: "herbs",
      set: {
        lines: [
          { remove: "shallot" },
          { remove: "banana-flower" },
          {
            add: { ref: "vietnamese-coriander", qty: 0.5, unit: "bunch", optional: true },
            after: "mint",
          },
        ],
      },
    },
  ],
  steps: [
    { remove: "skin" },
    { remove: "liver" },
    {
      add: {
        id: "broth",
        cook: {
          timer: { seconds: 900 },
          uses: ["fish-bones", "broth:water", "lemongrass", "makrut-lime-leaf"],
        },
      },
      after: "khao-khua",
    },
    {
      add: {
        id: "paste",
        cook: {
          timer: { seconds: 600 },
          uses: ["galangal", "paste:shallot", "paste:garlic", "thai-eggplant"],
        },
      },
      after: "broth",
    },
    { patch: "chop", set: { cook: { uses: ["tilapia"] } } },
    { patch: "cook", set: { cook: { timer: { seconds: 360 }, uses: ["tilapia"] } } },
    { patch: "season", set: { cook: { uses: ["padaek", "lime", "birds-eye-chili"] } } },
    {
      patch: "herbs",
      set: { cook: { uses: ["scallion", "cilantro", "mint", "vietnamese-coriander"] } },
    },
  ],
  // Restated whole: the cleaver's words speak of the fish.
  equipment: LAAB_EQUIPMENT,
  // Restated: the labels read the raw structure, not the inherited one.
  techniques: [
    { id: "dry-toast" },
    { id: "pound" },
    { id: "simmer" },
    { id: "skim" },
    { id: "hand-chop" },
    { id: "slice-thin" },
    { id: "mince" },
  ],
};

/* ===== Laab tao hu — fried tofu, vegan ======================================== */

const laabTaoHu: DeclinationStructure = {
  id: "laab-tao-hu",
  mother: "laab-moo",
  place: { lat: 19.8947, lon: 102.1416 },
  ingredients: [
    {
      patch: "meat",
      set: {
        lines: [
          { replace: "pork", with: { ref: "tofu", qty: 500, unit: "g" } },
          { add: { ref: "neutral-oil", qty: 120, unit: "ml" }, after: "tofu" },
          { patch: "water", set: { qty: 120, unit: "ml" } },
          { remove: "pork-skin" },
          { remove: "pork-liver" },
        ],
      },
    },
    // The soy sauce salts it, without an alternative: the declination is vegan.
    {
      patch: "seasoning",
      set: { lines: [{ replace: "padaek", with: { ref: "soy-sauce", qty: 3, unit: "tbsp" } }] },
    },
    // The garlic goes into the juice, in the tofu's oil: in from the start.
    {
      patch: "garlic",
      set: {
        defaultIncluded: true,
        lines: [{ patch: "garlic", set: { qty: 2 } }, { remove: "neutral-oil" }],
      },
    },
    // Its words only: the note speaks of the tofu.
    { patch: "herbs", set: {} },
  ],
  steps: [
    { remove: "skin" },
    { remove: "liver" },
    { remove: "garlic" },
    { remove: "cook" },
    {
      add: { id: "fry", cook: { timer: { seconds: 300 }, uses: ["tofu", "neutral-oil"] } },
      before: "chop",
    },
    { patch: "chop", set: { cook: { uses: ["tofu"] } } },
    {
      add: {
        id: "juice",
        cook: { timer: { seconds: 120 }, uses: ["garlic:garlic", "meat:water", "soy-sauce"] },
      },
      after: "chop",
    },
    {
      patch: "season",
      set: { cook: { uses: ["soy-sauce", "lime", "chili-flakes", "msg", "birds-eye-chili"] } },
    },
    // Its words only: the garlic isn't scattered on it any more.
    { patch: "herbs", set: {} },
  ],
  // Restated whole: the cleaver's words speak of the tofu; no saucepan.
  equipment: [
    { id: "steamer", ref: "sticky-rice-steamer" },
    { id: "krok", ref: "krok" },
    { id: "wok" },
    { id: "cleaver" },
  ],
  // Restated: the labels read the raw structure, not the inherited one.
  techniques: [
    { id: "dry-toast" },
    { id: "pound" },
    { id: "hand-chop" },
    { id: "slice-thin" },
    { id: "mince" },
  ],
};

/* ===== Laab ngua — beef, raw by default, cooked at a click ==================== */

const laabNgua: DeclinationStructure = {
  id: "laab-ngua",
  mother: "laab-moo",
  place: { lat: 21.0072, lon: 101.4076 },
  postcard: { image: responsiveImage("photos/places/laab-ngua.jpg", 1600, 893), kind: "photo" },
  ingredients: [
    {
      patch: "meat",
      set: {
        lines: [
          { replace: "pork", with: { ref: "beef", qty: 500, unit: "g" } },
          // Raw by default, the laab dip: the water put back cooks it — the cooking step needs it.
          { patch: "water", set: { optional: true, defaultIncluded: false } },
          {
            replace: "pork-skin",
            with: {
              ref: "beef-tripe",
              qty: 150,
              unit: "g",
              optional: true,
              defaultIncluded: false,
            },
          },
          {
            replace: "pork-liver",
            with: {
              ref: "beef-liver",
              qty: 150,
              unit: "g",
              optional: true,
              defaultIncluded: false,
            },
          },
        ],
      },
    },
    // Its words only: the note speaks of meat just warm.
    { patch: "herbs", set: {} },
  ],
  steps: [
    {
      replace: "skin",
      with: {
        id: "tripe",
        needs: ["beef-tripe"],
        cook: { timer: { seconds: 300 }, uses: ["beef-tripe"] },
      },
    },
    {
      patch: "liver",
      set: { needs: ["beef-liver"], cook: { timer: { seconds: 60 }, uses: ["beef-liver"] } },
    },
    { patch: "chop", set: { cook: { uses: ["beef"] } } },
    {
      patch: "cook",
      set: {
        needs: ["meat:water"],
        cook: { timer: { seconds: 300 }, uses: ["beef", "meat:water"] },
      },
    },
    {
      patch: "season",
      set: {
        cook: {
          uses: [
            "padaek",
            "lime",
            "chili-flakes",
            "msg",
            "beef-tripe",
            "beef-liver",
            "birds-eye-chili",
          ],
        },
      },
    },
    // Its words only: raw, it is served at once.
    { patch: "serve", set: {} },
  ],
  // Restated whole: the cleaver's words speak of the beef.
  equipment: LAAB_EQUIPMENT,
  // Restated: the labels read the raw structure, not the inherited one.
  techniques: [
    { id: "dry-toast" },
    { id: "pound" },
    { id: "hand-chop" },
    { id: "slice-thin" },
    { id: "mince" },
  ],
};

/** Every page's structure — the same in every language. */
export const recipePageStructures: RecipePageStructures = {
  "pho-bo": phoBo,
  "pho-ga": phoGa,
  "pho-chay": phoChay,
  "pho-cuon": phoCuon,
  "som-tam": somTam,
  "flamiche-au-maroilles": flamicheAuMaroilles,
  "pao-de-queijo": paoDeQueijo,
  "pao-de-queijo-recheado": paoDeQueijoRecheado,
  "laab-moo": laabMoo,
  "laab-kai": laabKai,
  "laab-ped": laabPed,
  "laab-pa": laabPa,
  "laab-tao-hu": laabTaoHu,
  "laab-ngua": laabNgua,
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
