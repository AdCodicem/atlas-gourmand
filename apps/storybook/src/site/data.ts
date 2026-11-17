import { addToBasket, AISLES, storeLayout, WORLD_ZONES } from "@atlas-gourmand/ui";
import type {
  BasketLine,
  Lang,
  Batch,
  MapInk,
  Pantry,
  StampInk,
  StampShape,
  StoreLayout,
  TagInk,
  WorldZone,
} from "@atlas-gourmand/ui";
import type { ReactNode } from "react";
import { tagSign } from "./facetIcons";
import { recipes as frRecipes } from "./content/fr/recipes";
import { dressRecipes } from "./content/recipeTexts";

/** What a recipe card writes in words — in each language's text module (`content/<lang>/recipes.ts`). */
export type RecipeTextKey = "title" | "subtitle" | "country" | "region" | "time" | "sketch";

/** A recipe card without its words: the same in every language. */
export type RecipeStructure = Omit<DemoRecipe, RecipeTextKey | "tags"> & {
  tags: Array<Omit<DemoRecipe["tags"][number], "label">>;
};

/** A recipe card as a screen reads it: its structure dressed in one language's words. */
export interface DemoRecipe {
  /** Canonical English id — every reference (stamps, basket, map) goes through it; never displayed */
  id: string;
  /**
   * The recipe's URL slug, per language: the address stays in the reader's language
   * while the id stays put — the dish's name as each language writes it (« riz-jollof », "jollof-rice").
   */
  slugs: Record<Lang, string>;
  /**
   * The dish's name: its French name when French has one (« Moussaka », « Houmous »), otherwise
   * its own, in Latin letters with its diacritics (« Phở bò », « Bibimbap »)
   */
  title: string;
  /** BCP 47 language of the title when it isn't French (« vi » for Phở bò, « ko-Latn » for Bibimbap) */
  lang?: string;
  /** The name in its own script, when that script isn't Latin (« 비빔밥 », « Μουσακάς ») — or its own spelling, under a French name (« Gazpacho ») */
  native?: string;
  /** BCP 47 language of `native` */
  nativeLang?: string;
  subtitle: string;
  /** ISO 3166-1 alpha-2 code — the country's identity */
  countryCode: string;
  /** Country as the journal writes it */
  country: string;
  /** Where in the country — none when the dish belongs to the whole country (the jollof rice) */
  region?: string;
  /**
   * The region's id — ASCII, English, the same in every language (« hanoi », « fez »): what the
   * search's tree (`r:VN|hanoi`), its map's pins (`regionCoords`) and the map's groups key on,
   * while `region` is only displayed. Set exactly when `region` is.
   */
  regionId?: string;
  ink: StampInk;
  stampShape: StampShape;
  time: string;
  /** Each tag carries the sign of the notion it names (`tagSign`) — no tag goes without one */
  tags: Array<{ label: string; ink?: TagInk; icon: ReactNode }>;
  sketch: string;
  /** What the search sorts and filters it by */
  facets: RecipeFacets;
  /**
   * The recipe it declines, by id — a declination has its own page, card and stamp, and is
   * written as what it changes to its mother (`recipePages.ts`). One level only: a mother is
   * never a declination.
   */
  mother?: string;
}

/** The courses a dish is served as (« Au menu »). */
export type Course =
  | "starter"
  | "main"
  | "side"
  | "soup"
  | "salad"
  | "dessert"
  | "snack"
  | "breakfast"
  | "drink"
  | "preparation";
/** How the recipe stands to its origin (« Esprit »). */
export type Spirit =
  | "traditional"
  | "revisited"
  | "fusion"
  | "family"
  | "local"
  | "express"
  | "chef"
  | "street"
  | "festive";
/** The main protein — one per dish. */
export type Protein =
  | "poultry"
  | "pork"
  | "beef"
  | "lamb"
  | "fish"
  | "seafood"
  | "egg"
  | "cheese"
  | "legumes"
  | "vegetables";
/** The allergens the journal tracks — those a reader most often avoids. */
export type Allergen =
  | "gluten"
  | "milk"
  | "egg"
  | "fish"
  | "shellfish"
  | "nuts"
  | "peanut"
  | "soy"
  | "sesame"
  | "celery";
export type Cooking =
  "raw" | "simmered" | "baked" | "grilled" | "sauteed" | "fried" | "steamed" | "boiled";
export type Season = "spring" | "summer" | "autumn" | "winter";
export type Occasion = "weeknight" | "comfort" | "aperitif" | "sharing" | "picnic";
/** What making it ahead allows (« À l'avance »). */
export type Ahead = "better-next-day" | "keeps" | "freezes" | "batch";

/** A recipe as the search sees it — entered by hand, never computed. */
export interface RecipeFacets {
  courses: Course[];
  spirit: Spirit[];
  /** In minutes: from the first gesture to the table, and the part spent at the stove */
  minutes: { total: number; active: number };
  /** 1 très facile · 2 facile · 3 moyen · 4 exigeant */
  ease: 1 | 2 | 3 | 4;
  /** 1 petit budget · 2 raisonnable · 3 grandes occasions — entered, not computed */
  cost: 1 | 2 | 3;
  /** None for a dish without one (a dessert, a drink) */
  protein?: Protein;
  /** Pantry refs: what the « Ingrédients » facet finds and counts */
  ingredients: string[];
  diet?: "vegetarian" | "vegan";
  pork: boolean;
  allergens: Allergen[];
  /** 0 pas piquant · 1 doux · 2 relevé · 3 brûlant */
  spice: 0 | 1 | 2 | 3;
  cooking: Cooking[];
  /** Empty: good all year round */
  seasons: Season[];
  occasions: Occasion[];
  ahead: Ahead[];
}

export interface DemoCountry {
  countryCode: string;
  country: string;
  region?: string;
  count?: number;
  ink?: StampInk;
  shape?: StampShape;
}

/** A recipe stamped in the journal: the recipe, and the day it was made. */
export interface CookedStamp {
  id: string;
  /** Date written as in the journal: « 4 septembre 2026 » */
  date: string;
}

const DATE_FR = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** Today's date, as you'd write it by hand in the journal. */
export function stampDate(d = new Date()): string {
  return DATE_FR.format(d);
}

export const recipeStructures: RecipeStructure[] = [
  {
    id: "pho-bo",
    lang: "vi",
    slugs: { fr: "pho-bo", en: "pho-bo" },
    countryCode: "VN",
    regionId: "hanoi",
    ink: "red",
    stampShape: "round",
    tags: [{ icon: tagSign("occasion:comfort") }],
    facets: {
      courses: ["soup", "main"],
      spirit: ["traditional"],
      minutes: { total: 210, active: 30 },
      ease: 3,
      cost: 2,
      protein: "beef",
      ingredients: [
        "beef",
        "marrow-bone",
        "onion",
        "ginger",
        "star-anise",
        "cinnamon-stick",
        "fish-sauce",
        "banh-pho-noodles",
        "cilantro",
        "lime",
      ],
      pork: false,
      allergens: ["fish"],
      spice: 1,
      cooking: ["simmered"],
      seasons: [],
      occasions: ["comfort", "sharing"],
      ahead: ["better-next-day", "keeps", "freezes", "batch"],
    },
  },
  {
    id: "pho-ga",
    mother: "pho-bo",
    lang: "vi",
    slugs: { fr: "pho-ga", en: "pho-ga" },
    countryCode: "VN",
    regionId: "hanoi",
    ink: "teal",
    stampShape: "round",
    tags: [{ icon: tagSign("occasion:comfort") }],
    facets: {
      courses: ["soup", "main"],
      spirit: ["traditional"],
      minutes: { total: 105, active: 25 },
      ease: 2,
      cost: 2,
      protein: "poultry",
      ingredients: [
        "chicken",
        "onion",
        "ginger",
        "star-anise",
        "cinnamon-stick",
        "fish-sauce",
        "banh-pho-noodles",
        "makrut-lime-leaf",
        "cilantro",
        "lime",
      ],
      pork: false,
      allergens: ["fish"],
      spice: 1,
      cooking: ["simmered"],
      seasons: [],
      occasions: ["comfort", "weeknight"],
      ahead: ["better-next-day", "keeps", "freezes"],
    },
  },
  {
    id: "pho-chay",
    mother: "pho-bo",
    lang: "vi",
    slugs: { fr: "pho-chay", en: "pho-chay" },
    countryCode: "VN",
    regionId: "hue",
    ink: "green",
    stampShape: "round",
    tags: [{ ink: "green", icon: tagSign("diet:vegetarian") }],
    facets: {
      courses: ["soup", "main"],
      spirit: ["traditional"],
      minutes: { total: 75, active: 25 },
      ease: 2,
      cost: 1,
      protein: "legumes",
      ingredients: [
        "daikon",
        "carrot",
        "shiitake",
        "onion",
        "ginger",
        "star-anise",
        "soy-sauce",
        "tofu",
        "banh-pho-noodles",
        "cilantro",
        "lime",
      ],
      diet: "vegetarian",
      pork: false,
      allergens: ["soy", "gluten"],
      spice: 1,
      cooking: ["simmered"],
      seasons: [],
      occasions: ["comfort", "weeknight"],
      ahead: ["keeps", "freezes"],
    },
  },
  {
    id: "pho-cuon",
    mother: "pho-bo",
    lang: "vi",
    slugs: { fr: "pho-cuon", en: "pho-cuon" },
    countryCode: "VN",
    regionId: "hanoi",
    ink: "rust",
    stampShape: "round",
    tags: [{ icon: tagSign("occasion:sharing") }],
    facets: {
      courses: ["starter", "main"],
      spirit: ["street"],
      minutes: { total: 40, active: 30 },
      ease: 2,
      cost: 2,
      protein: "beef",
      ingredients: ["rice-noodle-sheet", "beef", "garlic", "fish-sauce", "lettuce", "mint", "lime"],
      pork: false,
      allergens: ["fish"],
      spice: 1,
      cooking: ["sauteed"],
      seasons: ["spring", "summer"],
      occasions: ["sharing", "aperitif"],
      ahead: [],
    },
  },
  {
    id: "bun-cha",
    lang: "vi",
    slugs: { fr: "bun-cha", en: "bun-cha" },
    countryCode: "VN",
    regionId: "hanoi",
    ink: "blue",
    stampShape: "rect",
    tags: [{ ink: "green", icon: tagSign("ease") }],
    facets: {
      courses: ["main"],
      spirit: ["traditional", "express", "street"],
      minutes: { total: 40, active: 40 },
      ease: 2,
      cost: 1,
      protein: "pork",
      ingredients: [
        "pork",
        "rice-vermicelli",
        "fish-sauce",
        "garlic",
        "shallot",
        "mint",
        "lettuce",
        "lime",
        "caster-sugar",
      ],
      pork: true,
      allergens: ["fish"],
      spice: 1,
      cooking: ["grilled"],
      seasons: ["summer"],
      occasions: ["weeknight"],
      ahead: [],
    },
  },
  {
    id: "mole-poblano",
    lang: "es",
    slugs: { fr: "mole-poblano", en: "mole-poblano" },
    countryCode: "MX",
    regionId: "puebla",
    ink: "purple",
    stampShape: "octagon",
    tags: [{ ink: "red", icon: tagSign("heat") }],
    facets: {
      courses: ["main"],
      spirit: ["traditional", "festive"],
      minutes: { total: 120, active: 60 },
      ease: 4,
      cost: 3,
      protein: "poultry",
      ingredients: [
        "turkey",
        "dried-chili",
        "dark-chocolate",
        "almond",
        "sesame-seeds",
        "tomato",
        "garlic",
        "cinnamon-stick",
        "corn-tortilla",
      ],
      pork: false,
      allergens: ["nuts", "sesame", "milk"],
      spice: 2,
      cooking: ["simmered"],
      seasons: ["autumn", "winter"],
      occasions: ["sharing"],
      ahead: ["better-next-day", "freezes", "batch"],
    },
  },
  {
    id: "mrouzia-tagine",
    slugs: { fr: "tajine-mrouzia", en: "mrouzia-tagine" },
    native: "المروزية",
    nativeLang: "ar",
    countryCode: "MA",
    regionId: "fez",
    ink: "green",
    stampShape: "oval",
    tags: [{ icon: tagSign("cooking:simmered") }],
    facets: {
      courses: ["main"],
      spirit: ["traditional", "festive"],
      minutes: { total: 150, active: 30 },
      ease: 2,
      cost: 2,
      protein: "lamb",
      ingredients: [
        "lamb",
        "honey",
        "raisin",
        "almond",
        "ras-el-hanout",
        "onion",
        "butter",
        "saffron",
      ],
      pork: false,
      allergens: ["nuts", "milk"],
      spice: 0,
      cooking: ["simmered"],
      seasons: ["autumn", "winter"],
      occasions: ["sharing"],
      ahead: ["better-next-day", "freezes", "batch"],
    },
  },
  {
    id: "moussaka",
    slugs: { fr: "moussaka", en: "moussaka" },
    native: "Μουσακάς",
    nativeLang: "el",
    countryCode: "GR",
    regionId: "naxos",
    ink: "blue",
    stampShape: "diamond",
    tags: [{ icon: tagSign("cooking:baked") }],
    facets: {
      courses: ["main"],
      spirit: ["family"],
      minutes: { total: 90, active: 50 },
      ease: 3,
      cost: 2,
      protein: "lamb",
      ingredients: [
        "eggplant",
        "lamb",
        "tomato",
        "onion",
        "milk",
        "butter",
        "wheat-flour",
        "cheese",
      ],
      pork: false,
      allergens: ["gluten", "milk", "egg"],
      spice: 0,
      cooking: ["baked"],
      seasons: ["summer"],
      occasions: ["sharing", "comfort"],
      ahead: ["better-next-day", "freezes"],
    },
  },
  {
    id: "ceviche",
    lang: "es",
    slugs: { fr: "ceviche-clasico", en: "ceviche-clasico" },
    countryCode: "PE",
    regionId: "lima",
    ink: "red",
    stampShape: "rect",
    tags: [{ ink: "green", icon: tagSign("diet:no-gluten") }, { icon: tagSign("cooking:raw") }],
    facets: {
      courses: ["starter"],
      spirit: ["traditional", "chef"],
      minutes: { total: 30, active: 30 },
      ease: 3,
      cost: 3,
      protein: "fish",
      ingredients: ["white-fish", "lime", "red-onion", "chili", "cilantro", "sweet-potato", "corn"],
      pork: false,
      allergens: ["fish"],
      spice: 2,
      cooking: ["raw"],
      seasons: ["summer"],
      occasions: ["aperitif", "sharing"],
      ahead: [],
    },
  },
  // The recipes the encyclopedia's sheets cite, beyond the first six.
  {
    id: "recaito",
    lang: "es",
    slugs: { fr: "recaito", en: "recaito" },
    countryCode: "PR",
    regionId: "san-juan",
    ink: "green",
    stampShape: "oval",
    tags: [{ ink: "green", icon: tagSign("cooking:raw") }],
    facets: {
      courses: ["preparation"],
      spirit: ["local"],
      minutes: { total: 15, active: 15 },
      ease: 1,
      cost: 1,
      protein: "vegetables",
      ingredients: ["culantro", "cilantro", "bell-pepper", "garlic", "onion"],
      diet: "vegan",
      pork: false,
      allergens: [],
      spice: 0,
      cooking: ["raw"],
      seasons: [],
      occasions: [],
      ahead: ["keeps", "freezes", "batch"],
    },
  },
  {
    id: "chadon-beni-sauce",
    slugs: { fr: "sauce-chadon-beni", en: "chadon-beni-sauce" },
    countryCode: "TT",
    regionId: "port-of-spain",
    ink: "teal",
    stampShape: "diamond",
    tags: [
      { ink: "green", icon: tagSign("cooking:raw") },
      { ink: "red", icon: tagSign("heat") },
    ],
    facets: {
      courses: ["preparation"],
      spirit: ["traditional", "street"],
      minutes: { total: 10, active: 10 },
      ease: 1,
      cost: 1,
      protein: "vegetables",
      ingredients: ["culantro", "garlic", "chili", "lime"],
      diet: "vegan",
      pork: false,
      allergens: [],
      spice: 3,
      cooking: ["raw"],
      seasons: [],
      occasions: [],
      ahead: ["keeps"],
    },
  },
  {
    id: "larb-kai",
    lang: "lo-Latn",
    slugs: { fr: "larb-kai", en: "larb-kai" },
    native: "ລາບໄກ່",
    nativeLang: "lo",
    countryCode: "LA",
    regionId: "luang-prabang",
    ink: "rust",
    stampShape: "round",
    tags: [{ ink: "green", icon: tagSign("ease") }],
    facets: {
      courses: ["main", "salad"],
      spirit: ["traditional"],
      minutes: { total: 40, active: 30 },
      ease: 2,
      cost: 1,
      protein: "poultry",
      ingredients: ["chicken", "sticky-rice", "mint", "lime", "fish-sauce", "shallot", "chili"],
      pork: false,
      allergens: ["fish"],
      spice: 2,
      cooking: ["sauteed"],
      seasons: ["summer"],
      occasions: ["weeknight", "sharing"],
      ahead: [],
    },
  },
  {
    id: "som-tam",
    lang: "th-Latn",
    slugs: { fr: "som-tam", en: "som-tam" },
    native: "ส้มตำ",
    nativeLang: "th",
    countryCode: "TH",
    regionId: "isan",
    ink: "purple",
    stampShape: "rect",
    tags: [{ ink: "red", icon: tagSign("heat") }, { icon: tagSign("cooking:raw") }],
    facets: {
      courses: ["salad", "starter"],
      spirit: ["traditional", "local", "street"],
      minutes: { total: 20, active: 20 },
      ease: 2,
      cost: 1,
      protein: "seafood",
      ingredients: [
        "green-papaya",
        "tomato",
        "yardlong-bean",
        "dried-shrimp",
        "peanut",
        "fish-sauce",
        "lime",
        "chili",
        "garlic",
      ],
      pork: false,
      allergens: ["fish", "shellfish", "peanut"],
      spice: 3,
      cooking: ["raw"],
      seasons: ["summer"],
      occasions: [],
      ahead: [],
    },
  },
  // A base recipe: other recipes call for it as an ingredient (`preparations`).
  {
    id: "dam-toi",
    lang: "vi",
    slugs: { fr: "dam-toi", en: "dam-toi" },
    countryCode: "VN",
    regionId: "hanoi",
    ink: "teal",
    stampShape: "oval",
    tags: [{ icon: tagSign("course:preparation") }],
    facets: {
      courses: ["preparation"],
      spirit: ["traditional"],
      minutes: { total: 10, active: 10 },
      ease: 1,
      cost: 1,
      protein: "vegetables",
      ingredients: ["rice-vinegar", "garlic", "chili", "caster-sugar"],
      diet: "vegan",
      pork: false,
      allergens: [],
      spice: 2,
      cooking: ["raw"],
      seasons: [],
      occasions: [],
      ahead: ["keeps"],
    },
  },
  // Fictional recipes for the search: they have no page of their own — a card opens the example
  // recipe — but they give every facet something to count.
  {
    id: "bibimbap",
    lang: "ko-Latn",
    slugs: { fr: "bibimbap", en: "bibimbap" },
    native: "비빔밥",
    nativeLang: "ko",
    countryCode: "KR",
    ink: "red",
    stampShape: "round",
    tags: [],
    facets: {
      courses: ["main"],
      spirit: ["revisited"],
      minutes: { total: 60, active: 45 },
      ease: 3,
      cost: 2,
      protein: "beef",
      ingredients: [
        "long-grain-rice",
        "beef",
        "egg",
        "spinach",
        "carrot",
        "bean-sprouts",
        "shiitake",
        "gochujang",
        "sesame-seeds",
        "soy-sauce",
      ],
      pork: false,
      allergens: ["gluten", "egg", "soy", "sesame"],
      spice: 1,
      cooking: ["sauteed"],
      seasons: [],
      occasions: ["weeknight", "comfort"],
      ahead: [],
    },
  },
  {
    id: "dal-tadka",
    lang: "hi-Latn",
    slugs: { fr: "dal-tadka", en: "dal-tadka" },
    native: "दाल तड़का",
    nativeLang: "hi",
    countryCode: "IN",
    regionId: "punjab",
    ink: "rust",
    stampShape: "rect",
    tags: [],
    facets: {
      courses: ["main", "side"],
      spirit: ["traditional", "family"],
      minutes: { total: 45, active: 20 },
      ease: 2,
      cost: 1,
      protein: "legumes",
      ingredients: [
        "red-lentil",
        "ghee",
        "cumin",
        "garlic",
        "ginger",
        "tomato",
        "chili",
        "turmeric",
        "cilantro",
      ],
      diet: "vegetarian",
      pork: false,
      allergens: ["milk"],
      spice: 2,
      cooking: ["simmered"],
      seasons: ["autumn", "winter"],
      occasions: ["comfort", "weeknight"],
      ahead: ["better-next-day", "keeps", "freezes", "batch"],
    },
  },
  {
    id: "shakshuka",
    slugs: { fr: "chakchouka", en: "shakshuka" },
    native: "شكشوكة",
    nativeLang: "ar",
    countryCode: "TN",
    regionId: "tunis",
    ink: "red",
    stampShape: "oval",
    tags: [],
    facets: {
      courses: ["main", "breakfast"],
      spirit: ["traditional", "family"],
      minutes: { total: 35, active: 15 },
      ease: 2,
      cost: 1,
      protein: "egg",
      ingredients: ["egg", "tomato", "bell-pepper", "onion", "garlic", "cumin", "harissa"],
      diet: "vegetarian",
      pork: false,
      allergens: ["egg"],
      spice: 2,
      cooking: ["simmered"],
      seasons: ["summer", "autumn"],
      occasions: ["weeknight"],
      ahead: [],
    },
  },
  {
    id: "empanadas",
    lang: "es",
    slugs: { fr: "empanadas-saltenas", en: "empanadas-saltenas" },
    countryCode: "AR",
    regionId: "salta",
    ink: "blue",
    stampShape: "hex",
    tags: [],
    facets: {
      courses: ["snack", "starter"],
      spirit: ["family"],
      minutes: { total: 90, active: 60 },
      ease: 3,
      cost: 1,
      protein: "beef",
      ingredients: ["wheat-flour", "butter", "beef", "onion", "egg", "olive", "cumin", "paprika"],
      pork: false,
      allergens: ["gluten", "milk", "egg"],
      spice: 1,
      cooking: ["baked"],
      seasons: [],
      occasions: ["aperitif", "picnic", "sharing"],
      ahead: ["freezes", "batch"],
    },
  },
  {
    id: "feijoada",
    lang: "pt",
    slugs: { fr: "feijoada", en: "feijoada" },
    countryCode: "BR",
    regionId: "rio-de-janeiro",
    ink: "black",
    stampShape: "diamond",
    tags: [],
    facets: {
      courses: ["main"],
      spirit: ["traditional"],
      minutes: { total: 180, active: 45 },
      ease: 3,
      cost: 2,
      protein: "pork",
      ingredients: [
        "black-bean",
        "smoked-pork-belly",
        "sausage",
        "pork-ribs",
        "onion",
        "garlic",
        "bay-leaf",
        "orange",
      ],
      pork: true,
      allergens: [],
      spice: 0,
      cooking: ["simmered"],
      seasons: ["winter"],
      occasions: ["sharing", "comfort"],
      ahead: ["better-next-day", "keeps", "freezes", "batch"],
    },
  },
  {
    id: "pastel-de-nata",
    lang: "pt",
    slugs: { fr: "pastel-de-nata", en: "pastel-de-nata" },
    countryCode: "PT",
    regionId: "lisbon",
    ink: "sepia",
    stampShape: "octagon",
    tags: [],
    facets: {
      courses: ["dessert", "snack"],
      spirit: ["traditional"],
      minutes: { total: 75, active: 45 },
      ease: 4,
      cost: 1,
      ingredients: ["puff-pastry", "milk", "egg", "caster-sugar", "cinnamon-stick", "lemon"],
      diet: "vegetarian",
      pork: false,
      allergens: ["gluten", "milk", "egg"],
      spice: 0,
      cooking: ["baked"],
      seasons: [],
      occasions: ["sharing"],
      ahead: [],
    },
  },
  {
    id: "cacio-e-pepe",
    lang: "it",
    slugs: { fr: "cacio-e-pepe", en: "cacio-e-pepe" },
    countryCode: "IT",
    regionId: "rome",
    ink: "black",
    stampShape: "trapezoid",
    tags: [],
    facets: {
      courses: ["main"],
      spirit: ["traditional"],
      minutes: { total: 20, active: 20 },
      ease: 3,
      cost: 1,
      protein: "cheese",
      ingredients: ["spaghetti", "pecorino", "black-pepper"],
      diet: "vegetarian",
      pork: false,
      allergens: ["gluten", "milk"],
      spice: 0,
      cooking: ["boiled"],
      seasons: [],
      occasions: ["weeknight", "comfort"],
      ahead: [],
    },
  },
  {
    id: "gazpacho",
    slugs: { fr: "gaspacho", en: "gazpacho" },
    native: "Gazpacho",
    nativeLang: "es",
    countryCode: "ES",
    regionId: "andalusia",
    ink: "red",
    stampShape: "postage",
    tags: [],
    facets: {
      courses: ["soup", "starter"],
      spirit: ["traditional"],
      minutes: { total: 20, active: 20 },
      ease: 1,
      cost: 1,
      protein: "vegetables",
      ingredients: [
        "tomato",
        "cucumber",
        "bell-pepper",
        "garlic",
        "olive-oil",
        "sherry-vinegar",
        "bread",
      ],
      diet: "vegan",
      pork: false,
      allergens: ["gluten"],
      spice: 0,
      cooking: ["raw"],
      seasons: ["summer"],
      occasions: ["picnic", "weeknight"],
      ahead: ["keeps"],
    },
  },
  {
    id: "shoyu-ramen",
    lang: "ja-Latn",
    slugs: { fr: "shoyu-ramen", en: "shoyu-ramen" },
    native: "醤油ラーメン",
    nativeLang: "ja",
    countryCode: "JP",
    regionId: "tokyo",
    ink: "bordeaux",
    stampShape: "banner",
    tags: [],
    facets: {
      courses: ["soup", "main"],
      spirit: ["traditional"],
      minutes: { total: 300, active: 60 },
      ease: 4,
      cost: 2,
      protein: "pork",
      ingredients: [
        "pork-bone",
        "chicken-carcass",
        "ramen-noodles",
        "soy-sauce",
        "egg",
        "pork-belly",
        "leek",
        "nori",
      ],
      pork: true,
      allergens: ["gluten", "egg", "soy"],
      spice: 0,
      cooking: ["simmered"],
      seasons: ["winter"],
      occasions: ["comfort"],
      ahead: ["better-next-day", "freezes"],
    },
  },
  {
    id: "mapo-tofu",
    slugs: { fr: "mapo-tofu", en: "mapo-tofu" },
    native: "麻婆豆腐",
    nativeLang: "zh",
    countryCode: "CN",
    regionId: "sichuan",
    ink: "red",
    stampShape: "triangle",
    tags: [],
    facets: {
      courses: ["main"],
      spirit: ["traditional"],
      minutes: { total: 30, active: 30 },
      ease: 3,
      cost: 1,
      protein: "legumes",
      ingredients: [
        "tofu",
        "pork",
        "doubanjiang",
        "sichuan-pepper",
        "chili",
        "garlic",
        "ginger",
        "soy-sauce",
        "scallion",
      ],
      pork: true,
      allergens: ["soy", "gluten"],
      spice: 3,
      cooking: ["sauteed"],
      seasons: ["autumn", "winter"],
      occasions: ["weeknight"],
      ahead: ["keeps"],
    },
  },
  {
    id: "jollof-rice",
    slugs: { fr: "riz-jollof", en: "jollof-rice" },
    countryCode: "NG",
    ink: "rust",
    stampShape: "round",
    tags: [],
    facets: {
      courses: ["main", "side"],
      spirit: ["traditional"],
      minutes: { total: 70, active: 30 },
      ease: 3,
      cost: 1,
      protein: "vegetables",
      ingredients: [
        "long-grain-rice",
        "tomato",
        "bell-pepper",
        "chili",
        "onion",
        "tomato-paste",
        "thyme",
        "bay-leaf",
      ],
      diet: "vegan",
      pork: false,
      allergens: [],
      spice: 2,
      cooking: ["simmered"],
      seasons: [],
      occasions: ["sharing", "picnic"],
      ahead: ["keeps", "freezes", "batch"],
    },
  },
  {
    id: "doro-wat",
    lang: "am-Latn",
    slugs: { fr: "doro-wat", en: "doro-wat" },
    native: "ዶሮ ወጥ",
    nativeLang: "am",
    countryCode: "ET",
    regionId: "addis-ababa",
    ink: "bordeaux",
    stampShape: "rect",
    tags: [],
    facets: {
      courses: ["main"],
      spirit: ["traditional", "festive"],
      minutes: { total: 150, active: 50 },
      ease: 4,
      cost: 2,
      protein: "poultry",
      ingredients: ["chicken", "egg", "red-onion", "berbere", "butter", "garlic", "ginger"],
      pork: false,
      allergens: ["egg", "milk"],
      spice: 3,
      cooking: ["simmered"],
      seasons: ["autumn", "winter"],
      occasions: ["sharing"],
      ahead: ["better-next-day", "keeps", "freezes", "batch"],
    },
  },
  {
    id: "pao-de-queijo",
    lang: "pt",
    slugs: { fr: "pao-de-queijo", en: "pao-de-queijo" },
    countryCode: "BR",
    regionId: "minas-gerais",
    ink: "green",
    stampShape: "oval",
    tags: [],
    facets: {
      courses: ["snack", "breakfast"],
      spirit: ["traditional"],
      minutes: { total: 40, active: 15 },
      ease: 2,
      cost: 1,
      protein: "cheese",
      ingredients: ["tapioca-starch", "cheese", "milk", "egg"],
      diet: "vegetarian",
      pork: false,
      allergens: ["milk", "egg"],
      spice: 0,
      cooking: ["baked"],
      seasons: [],
      occasions: ["aperitif", "picnic"],
      ahead: ["freezes"],
    },
  },
  {
    id: "tacos-al-pastor",
    lang: "es",
    slugs: { fr: "tacos-al-pastor", en: "tacos-al-pastor" },
    countryCode: "MX",
    regionId: "mexico-city",
    ink: "purple",
    stampShape: "hex",
    tags: [],
    facets: {
      courses: ["snack", "main"],
      spirit: ["traditional", "fusion", "street"],
      minutes: { total: 240, active: 40 },
      ease: 3,
      cost: 1,
      protein: "pork",
      ingredients: [
        "pork",
        "pineapple",
        "dried-chili",
        "corn-tortilla",
        "onion",
        "cilantro",
        "lime",
      ],
      pork: true,
      allergens: [],
      spice: 2,
      cooking: ["grilled"],
      seasons: ["summer"],
      occasions: ["sharing"],
      ahead: [],
    },
  },
  {
    id: "hummus",
    slugs: { fr: "houmous", en: "hummus" },
    native: "حمص بطحينة",
    nativeLang: "ar",
    countryCode: "LB",
    ink: "sepia",
    stampShape: "diamond",
    tags: [],
    facets: {
      courses: ["preparation", "starter"],
      spirit: ["traditional"],
      minutes: { total: 15, active: 15 },
      ease: 1,
      cost: 1,
      protein: "legumes",
      ingredients: ["chickpea", "tahini", "lemon", "garlic", "cumin", "olive-oil"],
      diet: "vegan",
      pork: false,
      allergens: ["sesame"],
      spice: 0,
      cooking: ["raw"],
      seasons: [],
      occasions: ["aperitif", "picnic"],
      ahead: ["keeps"],
    },
  },
  {
    id: "harira",
    slugs: { fr: "harira", en: "harira" },
    native: "الحريرة",
    nativeLang: "ar",
    countryCode: "MA",
    regionId: "marrakesh",
    ink: "green",
    stampShape: "octagon",
    tags: [],
    facets: {
      courses: ["soup"],
      spirit: ["traditional", "family", "festive"],
      minutes: { total: 90, active: 30 },
      ease: 2,
      cost: 1,
      protein: "lamb",
      ingredients: [
        "lamb",
        "lentil",
        "chickpea",
        "tomato",
        "celery",
        "cilantro",
        "parsley",
        "wheat-flour",
        "egg",
      ],
      pork: false,
      allergens: ["gluten", "egg", "celery"],
      spice: 1,
      cooking: ["simmered"],
      seasons: ["autumn", "winter"],
      occasions: ["comfort"],
      ahead: ["better-next-day", "keeps", "freezes", "batch"],
    },
  },
  {
    id: "tom-kha-kai",
    lang: "th-Latn",
    slugs: { fr: "tom-kha-kai", en: "tom-kha-kai" },
    native: "ต้มข่าไก่",
    nativeLang: "th",
    countryCode: "TH",
    regionId: "bangkok",
    ink: "teal",
    stampShape: "trapezoid",
    tags: [],
    facets: {
      courses: ["soup"],
      spirit: ["traditional"],
      minutes: { total: 35, active: 20 },
      ease: 2,
      cost: 2,
      protein: "poultry",
      ingredients: [
        "chicken",
        "coconut-milk",
        "galangal",
        "lemongrass",
        "makrut-lime-leaf",
        "mushroom",
        "fish-sauce",
        "lime",
        "chili",
      ],
      pork: false,
      allergens: ["fish"],
      spice: 2,
      cooking: ["simmered"],
      seasons: [],
      occasions: ["weeknight", "comfort"],
      ahead: [],
    },
  },
  {
    id: "bacalhau-a-bras",
    lang: "pt",
    slugs: { fr: "bacalhau-a-bras", en: "bacalhau-a-bras" },
    countryCode: "PT",
    regionId: "lisbon",
    ink: "blue",
    stampShape: "postage",
    tags: [],
    facets: {
      courses: ["main"],
      spirit: ["traditional"],
      minutes: { total: 1470, active: 30 },
      ease: 2,
      cost: 2,
      protein: "fish",
      ingredients: ["salt-cod", "potato", "egg", "onion", "olive", "parsley"],
      pork: false,
      allergens: ["fish", "egg"],
      spice: 0,
      cooking: ["fried"],
      seasons: [],
      occasions: ["weeknight"],
      ahead: [],
    },
  },
  {
    id: "gambas-al-ajillo",
    lang: "es",
    slugs: { fr: "gambas-al-ajillo", en: "gambas-al-ajillo" },
    countryCode: "ES",
    regionId: "madrid",
    ink: "rust",
    stampShape: "banner",
    tags: [],
    facets: {
      courses: ["starter", "snack"],
      spirit: ["traditional"],
      minutes: { total: 15, active: 15 },
      ease: 1,
      cost: 3,
      protein: "seafood",
      ingredients: ["shrimp", "garlic", "chili", "olive-oil", "parsley"],
      pork: false,
      allergens: ["shellfish"],
      spice: 1,
      cooking: ["sauteed"],
      seasons: [],
      occasions: ["aperitif", "sharing"],
      ahead: [],
    },
  },
  {
    id: "kimchi",
    slugs: { fr: "kimchi", en: "kimchi" },
    native: "김치",
    nativeLang: "ko",
    countryCode: "KR",
    regionId: "seoul",
    ink: "red",
    stampShape: "triangle",
    tags: [],
    facets: {
      courses: ["preparation", "side"],
      spirit: ["traditional"],
      minutes: { total: 4320, active: 60 },
      ease: 3,
      cost: 1,
      protein: "vegetables",
      ingredients: [
        "napa-cabbage",
        "coarse-salt",
        "gochugaru",
        "garlic",
        "ginger",
        "scallion",
        "daikon",
        "fish-sauce",
      ],
      pork: false,
      allergens: ["fish"],
      spice: 2,
      cooking: ["raw"],
      seasons: ["autumn", "winter"],
      occasions: [],
      ahead: ["keeps"],
    },
  },
  {
    id: "mango-lassi",
    lang: "hi-Latn",
    slugs: { fr: "aam-lassi", en: "aam-lassi" },
    native: "आम लस्सी",
    nativeLang: "hi",
    countryCode: "IN",
    ink: "rust",
    stampShape: "round",
    tags: [],
    facets: {
      courses: ["drink", "breakfast"],
      spirit: ["traditional"],
      minutes: { total: 5, active: 5 },
      ease: 1,
      cost: 1,
      ingredients: ["mango", "yogurt", "milk", "green-cardamom", "caster-sugar"],
      diet: "vegetarian",
      pork: false,
      allergens: ["milk"],
      spice: 0,
      cooking: ["raw"],
      seasons: ["summer"],
      occasions: ["picnic"],
      ahead: [],
    },
  },
  {
    id: "ichigo-daifuku",
    lang: "ja-Latn",
    slugs: { fr: "ichigo-daifuku", en: "ichigo-daifuku" },
    native: "いちご大福",
    nativeLang: "ja",
    countryCode: "JP",
    regionId: "kyoto",
    ink: "purple",
    stampShape: "rect",
    tags: [],
    facets: {
      courses: ["dessert"],
      spirit: ["traditional"],
      minutes: { total: 60, active: 45 },
      ease: 4,
      cost: 2,
      ingredients: ["glutinous-rice-flour", "red-bean-paste", "strawberry", "caster-sugar"],
      diet: "vegan",
      pork: false,
      allergens: [],
      spice: 0,
      cooking: ["steamed"],
      seasons: ["spring"],
      occasions: ["sharing"],
      ahead: [],
    },
  },
  {
    id: "chili-con-carne",
    lang: "es",
    slugs: { fr: "chili-con-carne", en: "chili-con-carne" },
    countryCode: "US",
    regionId: "texas",
    ink: "bordeaux",
    stampShape: "oval",
    tags: [],
    facets: {
      courses: ["main"],
      spirit: ["fusion"],
      minutes: { total: 150, active: 30 },
      ease: 2,
      cost: 1,
      protein: "beef",
      ingredients: ["beef", "kidney-bean", "dried-chili", "tomato", "onion", "cumin", "garlic"],
      pork: false,
      allergens: [],
      spice: 2,
      cooking: ["simmered"],
      seasons: ["autumn", "winter"],
      occasions: ["comfort", "sharing"],
      ahead: ["better-next-day", "keeps", "freezes", "batch"],
    },
  },
];

/**
 * TODO(i18n): the cards in French, for the modules that don't read `useContent()` yet — it goes
 * once none of them does.
 */
export const recipes: DemoRecipe[] = dressRecipes(recipeStructures, frRecipes);

/**
 * The journal's pantry: one entry per foodstuff, and that entry is what carries the name, the
 * agreements, the supermarket aisle and the world zone it is bought in (tap water: never).
 * Recipes only cite the `ref` — that is what lets the beef of the phở and that of another
 * recipe end up on the same basket line.
 */
export const pantry: Pantry = {
  "marrow-bone": { name: "os à moelle", aisle: "meat" },
  "beef-short-rib": { name: "plat de côte de bœuf", aisle: "meat" },
  "beef-shank": { name: "gîte de bœuf", aisle: "meat" },
  "sea-bass-fillet": { name: "filet de bar", aisle: "seafood" },
  water: { name: "eau", aisle: "drinks", bought: false },
  onion: { name: "oignon", aisle: "produce" },
  "red-onion": { name: "oignon rouge", aisle: "produce" },
  ginger: { name: "gingembre frais", aisle: "produce" },
  "star-anise": { name: "anis étoilé", aisle: "spices", zone: "east-asia", whole: true },
  "black-cardamom": {
    name: "cardamome noire",
    aisle: "world",
    zone: "southeast-asia",
    whole: true,
  },
  "cinnamon-stick": { name: "bâton de cannelle", aisle: "spices" },
  "fish-sauce": { name: "nuoc-mâm", aisle: "world", zone: "southeast-asia" },
  "soy-sauce": { name: "sauce soja claire", aisle: "sauces", zone: "east-asia" },
  // Made at home, not bought: a preparation (`preparations`) — the journal has its recipe,
  // and the basket takes what a jar of it needs instead.
  "garlic-vinegar": { name: "dấm tỏi", aisle: "sauces" },
  "rice-vinegar": { name: "vinaigre de riz", aisle: "world", zone: "east-asia" },
  garlic: { name: "ail", aisle: "produce" },
  "banh-pho-noodles": { name: "nouilles de riz bánh phở", aisle: "world", zone: "southeast-asia" },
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
  cilantro: { name: "coriandre", aisle: "produce" },
  "thai-basil": { name: "basilic thaï", aisle: "produce", zone: "southeast-asia" },
  culantro: { name: "ngò gai", aisle: "world", zone: "southeast-asia", plural: "ngò gai" },
  scallion: { name: "ciboule", aisle: "produce" },
  "bean-sprouts": { name: "germes de soja", aisle: "produce" },
  lime: { name: "citron vert", aisle: "produce" },
  "birds-eye-chili": {
    name: "piment oiseau",
    aisle: "produce",
    zone: "southeast-asia",
    plural: "piments oiseau",
  },
  "cayenne-pepper": { name: "piment de Cayenne", aisle: "spices" },
  "hoisin-sauce": { name: "sauce hoisin", aisle: "world", zone: "east-asia" },
  sriracha: { name: "sriracha", aisle: "sauces", zone: "southeast-asia" },
  "giant-corn": { name: "maïs géant", aisle: "world", zone: "south-america" },
  // The cupboard's basics: no demo recipe calls for them yet, but they are what readers
  // weigh in the converter — a density (g/ml, as measured in the kitchen) and, for a few,
  // measures only they know.
  "wheat-flour": {
    name: "farine de blé",
    aisle: "baking",
    density: 0.53,
    densityNote: "versée à la cuillère puis arasée, non tassée",
  },
  "caster-sugar": { name: "sucre en poudre", aisle: "baking", density: 0.85 },
  "icing-sugar": {
    name: "sucre glace",
    aisle: "baking",
    density: 0.51,
    densityNote: "versé à la cuillère, non tassé",
  },
  butter: {
    name: "beurre",
    aisle: "dairy",
    density: 0.96,
    measures: [
      { id: "stick", label: ["stick", "sticks"], name: "stick américain", grams: 113.4 },
      { id: "knob", label: ["noix", "noix"], name: "noix de beurre", grams: 15, approx: true },
      {
        id: "hazelnut",
        label: ["noisette", "noisettes"],
        name: "noisette de beurre",
        grams: 5,
        approx: true,
      },
    ],
  },
  milk: { name: "lait entier", aisle: "dairy", density: 1.03 },
  cream: { name: "crème liquide entière", aisle: "dairy", density: 1.0 },
  "neutral-oil": { name: "huile neutre", aisle: "oils", density: 0.92 },
  honey: { name: "miel", aisle: "breakfast", density: 1.42 },
  "fine-salt": {
    name: "sel fin",
    aisle: "spices",
    density: 1.2,
    measures: [{ id: "pinch", label: ["pincée", "pincées"], grams: 0.4, approx: true }],
  },
  "long-grain-rice": {
    name: "riz long",
    aisle: "starches",
    density: 0.8,
    densityNote: "grains crus",
  },
  "cocoa-powder": {
    name: "cacao en poudre non sucré",
    aisle: "baking",
    density: 0.36,
    densityNote: "versé à la cuillère, non tassé",
  },
  "rolled-oats": { name: "flocons d'avoine", aisle: "breakfast", density: 0.38 },
  // What the search's recipes call for: a sheet of the encyclopedia may come for some of them.
  beef: { name: "bœuf", aisle: "meat" },
  pork: { name: "porc", aisle: "meat" },
  "rice-vermicelli": { name: "vermicelles de riz", aisle: "world", zone: "southeast-asia" },
  shallot: { name: "échalote", aisle: "produce" },
  mint: { name: "menthe", aisle: "produce" },
  lettuce: { name: "laitue", aisle: "produce" },
  turkey: { name: "dinde", aisle: "meat" },
  "dried-chili": { name: "piment séché", aisle: "world", zone: "central-america" },
  "dark-chocolate": { name: "chocolat noir", aisle: "baking" },
  almond: { name: "amande", aisle: "baking" },
  "sesame-seeds": { name: "graines de sésame", aisle: "spices" },
  tomato: { name: "tomate", aisle: "produce" },
  "corn-tortilla": { name: "tortilla de maïs", aisle: "world", zone: "central-america" },
  lamb: { name: "agneau", aisle: "meat" },
  raisin: { name: "raisin sec", aisle: "baking" },
  "ras-el-hanout": { name: "ras el-hanout", aisle: "spices", zone: "maghreb" },
  saffron: { name: "safran", aisle: "spices" },
  eggplant: { name: "aubergine", aisle: "produce" },
  cheese: { name: "fromage", aisle: "dairy" },
  "white-fish": { name: "poisson blanc", aisle: "seafood" },
  chili: { name: "piment", aisle: "produce" },
  "sweet-potato": { name: "patate douce", aisle: "produce" },
  corn: { name: "maïs", aisle: "produce" },
  "bell-pepper": { name: "poivron", aisle: "produce" },
  chicken: { name: "poulet", aisle: "meat" },
  "sticky-rice": { name: "riz gluant", aisle: "world", zone: "southeast-asia" },
  "green-papaya": { name: "papaye verte", aisle: "world", zone: "southeast-asia" },
  "yardlong-bean": { name: "haricot kilomètre", aisle: "world", zone: "southeast-asia" },
  "dried-shrimp": { name: "crevette séchée", aisle: "world", zone: "southeast-asia" },
  peanut: { name: "cacahuète", aisle: "baking" },
  spinach: { name: "épinards", aisle: "produce", plural: "épinards" },
  carrot: { name: "carotte", aisle: "produce" },
  shiitake: { name: "shiitaké", aisle: "world", zone: "east-asia" },
  gochujang: { name: "gochujang", aisle: "world", zone: "east-asia" },
  "red-lentil": { name: "lentille corail", aisle: "starches" },
  ghee: { name: "ghee", aisle: "world", zone: "south-asia" },
  cumin: { name: "cumin", aisle: "spices" },
  turmeric: { name: "curcuma", aisle: "spices" },
  harissa: { name: "harissa", aisle: "sauces", zone: "maghreb" },
  olive: { name: "olive", aisle: "canned" },
  paprika: { name: "paprika", aisle: "spices" },
  "black-bean": { name: "haricot noir", aisle: "starches", zone: "south-america" },
  "smoked-pork-belly": { name: "poitrine fumée", aisle: "deli" },
  sausage: { name: "saucisse", aisle: "deli" },
  "pork-ribs": { name: "travers de porc", aisle: "meat" },
  "bay-leaf": { name: "feuille de laurier", aisle: "spices" },
  orange: { name: "orange", aisle: "produce" },
  "puff-pastry": { name: "pâte feuilletée", aisle: "dairy" },
  lemon: { name: "citron", aisle: "produce" },
  spaghetti: { name: "spaghetti", aisle: "starches", plural: "spaghetti" },
  pecorino: { name: "pecorino romano", aisle: "dairy" },
  "black-pepper": { name: "poivre noir", aisle: "spices" },
  cucumber: { name: "concombre", aisle: "produce" },
  "olive-oil": { name: "huile d'olive", aisle: "oils" },
  "sherry-vinegar": { name: "vinaigre de xérès", aisle: "oils" },
  bread: { name: "pain", aisle: "bakery" },
  "pork-bone": { name: "os de porc", aisle: "meat" },
  "chicken-carcass": { name: "carcasse de poulet", aisle: "meat" },
  "ramen-noodles": { name: "nouilles de blé pour rāmen", aisle: "world", zone: "east-asia" },
  "pork-belly": { name: "poitrine de porc", aisle: "meat" },
  leek: { name: "poireau", aisle: "produce" },
  nori: { name: "feuille de nori", aisle: "world", zone: "east-asia" },
  tofu: { name: "tofu", aisle: "world", zone: "east-asia" },
  doubanjiang: { name: "doubanjiang", aisle: "world", zone: "east-asia" },
  "sichuan-pepper": { name: "poivre du Sichuan", aisle: "world", zone: "east-asia" },
  "tomato-paste": { name: "concentré de tomate", aisle: "canned" },
  thyme: { name: "thym", aisle: "spices" },
  berbere: { name: "berbéré", aisle: "world", zone: "africa" },
  "tapioca-starch": { name: "fécule de manioc", aisle: "world", zone: "south-america" },
  pineapple: { name: "ananas", aisle: "produce" },
  chickpea: { name: "pois chiche", aisle: "canned" },
  tahini: { name: "tahini", aisle: "world", zone: "middle-east" },
  lentil: { name: "lentille", aisle: "starches" },
  celery: { name: "céleri", aisle: "produce" },
  parsley: { name: "persil plat", aisle: "produce" },
  "coconut-milk": { name: "lait de coco", aisle: "world", zone: "southeast-asia" },
  galangal: { name: "galanga", aisle: "world", zone: "southeast-asia" },
  lemongrass: { name: "citronnelle", aisle: "world", zone: "southeast-asia" },
  "makrut-lime-leaf": { name: "feuille de combava", aisle: "world", zone: "southeast-asia" },
  mushroom: { name: "champignon de Paris", aisle: "produce" },
  "salt-cod": { name: "morue salée", aisle: "seafood" },
  potato: { name: "pomme de terre", aisle: "produce" },
  shrimp: { name: "crevette", aisle: "seafood" },
  "napa-cabbage": { name: "chou chinois", aisle: "produce", zone: "east-asia" },
  "coarse-salt": { name: "gros sel", aisle: "spices" },
  gochugaru: { name: "gochugaru", aisle: "world", zone: "east-asia" },
  daikon: { name: "radis blanc", aisle: "produce" },
  apple: { name: "pomme", aisle: "produce", caliber: "f" },
  "rice-noodle-sheet": {
    name: "nouilles de riz en feuilles",
    aisle: "world",
    zone: "southeast-asia",
  },
  mango: { name: "mangue", aisle: "produce" },
  yogurt: { name: "yaourt nature", aisle: "dairy" },
  "green-cardamom": { name: "cardamome verte", aisle: "spices" },
  "glutinous-rice-flour": { name: "farine de riz gluant", aisle: "world", zone: "east-asia" },
  "red-bean-paste": { name: "pâte de haricots rouges", aisle: "world", zone: "east-asia" },
  strawberry: { name: "fraise", aisle: "produce" },
  "kidney-bean": { name: "haricot rouge", aisle: "canned" },
};

/*
 * The diets each foodstuff breaks, by the search's keys (`VALUES.diet`, `VALUES.allergy`) — what
 * lets a diet declared once in the profile pick the right alternative in every recipe, and a page
 * say which diets the reader's selection now meets. Listed by diet, then folded onto the pantry.
 */
const MEAT = [
  "marrow-bone",
  "beef-short-rib",
  "beef-shank",
  "beef",
  "pork",
  "turkey",
  "lamb",
  "chicken",
  "smoked-pork-belly",
  "sausage",
  "pork-ribs",
  "pork-bone",
  "chicken-carcass",
  "pork-belly",
];
const FISH = ["sea-bass-fillet", "fish-sauce", "white-fish", "salt-cod"];
const SHELLFISH = ["dried-shrimp", "shrimp"];
const BREAKERS: Record<string, string[]> = {
  vegetarian: [...MEAT, ...FISH, ...SHELLFISH],
  vegan: [
    ...MEAT,
    ...FISH,
    ...SHELLFISH,
    "egg",
    "butter",
    "milk",
    "cream",
    "cheese",
    "ghee",
    "yogurt",
    "pecorino",
    "honey",
  ],
  "no-pork": ["pork", "smoked-pork-belly", "sausage", "pork-ribs", "pork-bone", "pork-belly"],
  "no-fish": FISH,
  "no-shellfish": SHELLFISH,
  "no-egg": ["egg"],
  "no-milk": ["butter", "milk", "cream", "cheese", "ghee", "yogurt", "pecorino"],
  // soy sauce, hoisin, gochujang and doubanjiang are brewed with wheat
  "no-gluten": [
    "wheat-flour",
    "puff-pastry",
    "spaghetti",
    "bread",
    "ramen-noodles",
    "soy-sauce",
    "hoisin-sauce",
    "gochujang",
    "doubanjiang",
  ],
  "no-soy": ["soy-sauce", "tofu", "hoisin-sauce", "doubanjiang", "gochujang"],
  "no-peanut": ["peanut"],
  "no-nuts": ["almond"],
  "no-sesame": ["sesame-seeds", "tahini"],
  "no-celery": ["celery"],
};
for (const [diet, refs] of Object.entries(BREAKERS))
  for (const ref of refs)
    if (pantry[ref])
      pantry[ref] = { ...pantry[ref], breaks: [...(pantry[ref].breaks ?? []), diet] };

/**
 * A base recipe of the journal that other recipes call for as an ingredient — a condiment, a
 * paste, a broth made ahead. A recipe's line cites its pantry `ref` like any foodstuff; this
 * record says which recipe makes it, what its preview card answers and what one making takes.
 */
export interface Preparation {
  /** Pantry ref — what a recipe's line cites */
  ref: string;
  /** Recipe id (`recipes`) — the page that tells how to make it */
  recipe: string;
  /** The name with its article, to open a sentence about it (« le dấm tỏi ») — data, never guessed */
  the: string;
  /** What one making fills, with its article (« un bocal ») */
  vessel: string;
  /** Resting time after the making, as the journal writes it (« trois jours de repos ») */
  rest?: string;
  /** How long it keeps, in one handwritten line */
  keeps: string;
  /**
   * One making: what it takes and what it gives. The shopping list pours it in place of the
   * line that cites the preparation — a whole jar, never two spoonfuls of it — and the
   * preview card lists what is in it.
   */
  batch: Batch;
}

export const preparations: Preparation[] = [
  {
    ref: "garlic-vinegar",
    recipe: "dam-toi",
    the: "le dấm tỏi",
    vessel: "un bocal",
    rest: "trois jours de repos",
    keeps: "un mois au frais, bocal fermé",
    batch: {
      yield: { qty: 250, unit: "ml" },
      items: [
        { ref: "garlic", qty: 10, unit: "clove" },
        { ref: "birds-eye-chili", qty: 2 },
        { ref: "rice-vinegar", qty: 250, unit: "ml" },
      ],
    },
  },
];

/** The batches by pantry ref, as `addToBasket` takes them. */
export const batches: Record<string, Batch> = Object.fromEntries(
  preparations.map((p) => [p.ref, p.batch]),
);

/**
 * What the basket already holds on arrival: the ceviche from a previous visit.
 * It shares three foodstuffs with the phở — that is where you see the quantities add up.
 */
export const startingBasket: BasketLine[] = addToBasket(
  [],
  [
    { ref: "sea-bass-fillet", qty: 600, unit: "g", note: "extra-frais" },
    { ref: "lime", qty: 8 },
    { ref: "red-onion", qty: 1, prep: "en fines lamelles" },
    { ref: "cilantro", qty: 1, unit: "bunch" },
    { ref: "giant-corn", qty: 150, unit: "g" },
  ],
  { pantry },
);

/** A store the visitor shops in, and what it is in a few handwritten words. */
export interface DemoStore {
  layout: StoreLayout;
  note: string;
}

/**
 * The visitor's stores — fictional, like the partners. The supermarket is walked in the default
 * order; the market only has five stalls, the rest is found elsewhere; the Asian grocery files
 * the world by zone, shows its produce and frozen aisles, and keeps the Thai herbs with the
 * fresh produce.
 */
const STALLS = ["bakery", "produce", "dairy", "seafood", "meat"] as const;
const ASIAN = ["produce", "southeast-asia", "east-asia", "south-asia", "frozen"] as const;
export const stores: DemoStore[] = [
  {
    layout: storeLayout({ id: "supermarket", name: "Mon supermarché", kind: "classic" }),
    note: "supermarché : les produits du monde en un rayon",
  },
  {
    layout: storeLayout({
      id: "market",
      name: "Le marché du samedi",
      kind: "classic",
      order: [...STALLS],
      hidden: AISLES.filter((a) => !(STALLS as readonly string[]).includes(a)),
    }),
    note: "cinq étals, le reste se prend ailleurs",
  },
  {
    layout: storeLayout({
      id: "asian-grocery",
      name: "L'épicerie asiatique",
      kind: "world",
      order: [...ASIAN],
      hidden: [...WORLD_ZONES, ...AISLES].filter(
        (s) => s !== "world" && !(ASIAN as readonly string[]).includes(s),
      ),
      moves: { "thai-basil": "produce", culantro: "produce", "birds-eye-chili": "produce" },
    }),
    note: "épicerie du monde : une zone, un rayon",
  },
];

export const countries: DemoCountry[] = [
  {
    countryCode: "VN",
    country: "Việt Nam",
    region: "Hanoï",
    count: 4,
    ink: "red",
    shape: "round",
  },
  {
    countryCode: "MX",
    country: "Mexique",
    region: "Puebla",
    count: 2,
    ink: "purple",
    shape: "octagon",
  },
  {
    countryCode: "MA",
    country: "Maroc",
    region: "Fès",
    count: 1,
    ink: "green",
    shape: "postage",
  },
  {
    countryCode: "GR",
    country: "Grèce",
    region: "Náxos",
    count: 1,
    ink: "blue",
    shape: "diamond",
  },
  { countryCode: "PE", country: "Pérou" },
  { countryCode: "JP", country: "Japon" },
  { countryCode: "TH", country: "Thaïlande" },
  { countryCode: "LB", country: "Liban" },
  { countryCode: "ET", country: "Éthiopie" },
  { countryCode: "IT", country: "Italie" },
];

/**
 * The journal's recipes, located. Real city coordinates: that is what makes a
 * pin land in the right spot on the world map, and what makes a recipe page's
 * Waypoint tell the truth.
 */
export interface DemoPlace {
  id: string;
  label: string;
  lat: number;
  lon: number;
  countryCode: string;
  country: string;
  region: string;
  ink?: MapInk;
  /** Featured recipe: the memo clip holds its vignette on the map */
  photo?: boolean;
}

export const places: DemoPlace[] = [
  {
    id: "pho-bo",
    label: "Phở bò",
    lat: 21.03,
    lon: 105.85,
    countryCode: "VN",
    country: "Việt Nam",
    region: "Hanoï",
    ink: "red",
    photo: true,
  },
  {
    id: "pho-ga",
    label: "Phở gà",
    lat: 21.0306,
    lon: 105.8484,
    countryCode: "VN",
    country: "Việt Nam",
    region: "Hanoï",
    ink: "teal",
  },
  {
    id: "pho-chay",
    label: "Phở chay",
    lat: 16.4537,
    lon: 107.5629,
    countryCode: "VN",
    country: "Việt Nam",
    region: "Huế",
    ink: "green",
  },
  {
    id: "pho-cuon",
    label: "Phở cuốn",
    lat: 21.0453,
    lon: 105.838,
    countryCode: "VN",
    country: "Việt Nam",
    region: "Hanoï",
    ink: "rust",
  },
  {
    id: "bun-cha",
    label: "Bún chả",
    lat: 21.02,
    lon: 105.84,
    countryCode: "VN",
    country: "Việt Nam",
    region: "Hanoï",
    ink: "blue",
  },
  {
    id: "banh-mi",
    label: "Bánh mì",
    lat: 10.78,
    lon: 106.7,
    countryCode: "VN",
    country: "Việt Nam",
    region: "Hồ Chí Minh-Ville",
    ink: "rust",
  },
  {
    id: "mole-poblano",
    label: "Mole poblano",
    lat: 19.04,
    lon: -98.2,
    countryCode: "MX",
    country: "Mexique",
    region: "Puebla",
    ink: "purple",
    photo: true,
  },
  {
    id: "cochinita-pibil",
    label: "Cochinita pibil",
    lat: 20.97,
    lon: -89.62,
    countryCode: "MX",
    country: "Mexique",
    region: "Mérida",
    ink: "rust",
  },
  {
    id: "mrouzia-tagine",
    label: "Tajine mrouzia",
    lat: 34.03,
    lon: -5.0,
    countryCode: "MA",
    country: "Maroc",
    region: "Fès",
    ink: "green",
  },
  {
    id: "moussaka",
    label: "Μουσακάς",
    lat: 37.1,
    lon: 25.53,
    countryCode: "GR",
    country: "Grèce",
    region: "Náxos",
    ink: "blue",
  },
  {
    id: "horiatiki",
    label: "Χωριάτικη",
    lat: 37.98,
    lon: 23.73,
    countryCode: "GR",
    country: "Grèce",
    region: "Athènes",
    ink: "teal",
  },
  {
    id: "ceviche",
    label: "Ceviche clásico",
    lat: -12.05,
    lon: -77.04,
    countryCode: "PE",
    country: "Pérou",
    region: "Lima",
    ink: "red",
  },
  {
    id: "tonkotsu-ramen",
    label: "豚骨ラーメン",
    lat: 33.59,
    lon: 130.4,
    countryCode: "JP",
    country: "Japon",
    region: "Fukuoka",
    ink: "black",
    photo: true,
  },
  {
    id: "okonomiyaki",
    label: "お好み焼き",
    lat: 34.69,
    lon: 135.5,
    countryCode: "JP",
    country: "Japon",
    region: "Osaka",
    ink: "sepia",
  },
  {
    id: "som-tam",
    label: "ส้มตำ",
    lat: 13.75,
    lon: 100.5,
    countryCode: "TH",
    country: "Thaïlande",
    region: "Bangkok",
    ink: "green",
  },
  {
    id: "manakish",
    label: "مناقيش",
    lat: 33.89,
    lon: 35.5,
    countryCode: "LB",
    country: "Liban",
    region: "Beyrouth",
    ink: "teal",
  },
  {
    id: "doro-wat",
    label: "ዶሮ ወጥ",
    lat: 9.03,
    lon: 38.74,
    countryCode: "ET",
    country: "Éthiopie",
    region: "Addis-Abeba",
    ink: "bordeaux",
  },
  {
    id: "cacio-e-pepe",
    label: "Cacio e pepe",
    lat: 41.9,
    lon: 12.5,
    countryCode: "IT",
    country: "Italie",
    region: "Rome",
    ink: "sepia",
  },
  {
    id: "ragu-alla-bolognese",
    label: "Ragù alla bolognese",
    lat: 44.49,
    lon: 11.34,
    countryCode: "IT",
    country: "Italie",
    region: "Bologne",
    ink: "bordeaux",
  },
  {
    id: "feijoada",
    label: "Feijoada",
    lat: -12.97,
    lon: -38.5,
    countryCode: "BR",
    country: "Brésil",
    region: "Salvador",
    ink: "black",
  },
  {
    id: "bobotie",
    label: "Bobotie",
    lat: -33.92,
    lon: 18.42,
    countryCode: "ZA",
    country: "Afrique du Sud",
    region: "Le Cap",
    ink: "rust",
  },
  {
    id: "khinkali",
    label: "ხინკალი",
    lat: 41.72,
    lon: 44.79,
    countryCode: "GE",
    country: "Géorgie",
    region: "Tbilissi",
    ink: "purple",
  },
  {
    id: "hangi",
    label: "Hāngī",
    lat: -38.14,
    lon: 176.25,
    countryCode: "NZ",
    country: "Nouvelle-Zélande",
    region: "Rotorua",
    ink: "green",
    photo: true,
  },
];

/* ===== The search's geography ===== */

/**
 * Each country's culinary zone, by ISO code — the aisles' split of the world (`WORLD_ZONES`), which
 * the search's « Pays et région » tree and the passport's filters take as their first level.
 */
export const countryZone: Record<string, WorldZone> = {
  VN: "southeast-asia",
  LA: "southeast-asia",
  TH: "southeast-asia",
  KR: "east-asia",
  JP: "east-asia",
  CN: "east-asia",
  IN: "south-asia",
  PK: "south-asia",
  NP: "south-asia",
  BD: "south-asia",
  BT: "south-asia",
  KZ: "central-asia",
  UZ: "central-asia",
  TM: "central-asia",
  KG: "central-asia",
  TJ: "central-asia",
  GE: "central-asia",
  AM: "central-asia",
  AZ: "central-asia",
  LB: "middle-east",
  MA: "maghreb",
  DZ: "maghreb",
  TN: "maghreb",
  LY: "maghreb",
  NG: "africa",
  ET: "africa",
  GR: "europe",
  IT: "europe",
  ES: "europe",
  PT: "europe",
  PL: "europe",
  UA: "europe",
  RU: "europe",
  US: "north-america",
  MX: "central-america",
  PR: "caribbean",
  TT: "caribbean",
  CU: "caribbean",
  HT: "caribbean",
  JM: "caribbean",
  GP: "caribbean",
  MQ: "caribbean",
  PE: "south-america",
  AR: "south-america",
  BR: "south-america",
  AU: "oceania",
  NZ: "oceania",
  FJ: "oceania",
  NC: "oceania",
  PF: "oceania",
  WS: "oceania",
  TO: "oceania",
};

/** Where the regions the recipes name lie, by `countryCode|regionId` — the pins of the search's map. */
export const regionCoords: Record<string, { lat: number; lon: number }> = {
  "VN|hanoi": { lat: 21.03, lon: 105.85 },
  "MX|puebla": { lat: 19.04, lon: -98.2 },
  "MX|mexico-city": { lat: 19.43, lon: -99.13 },
  "MA|fez": { lat: 34.03, lon: -5 },
  "MA|marrakesh": { lat: 31.63, lon: -8 },
  "GR|naxos": { lat: 37.1, lon: 25.4 },
  "PE|lima": { lat: -12.05, lon: -77.04 },
  "PR|san-juan": { lat: 18.47, lon: -66.1 },
  "TT|port-of-spain": { lat: 10.66, lon: -61.5 },
  "LA|luang-prabang": { lat: 19.89, lon: 102.13 },
  "TH|isan": { lat: 16.43, lon: 102.83 },
  "TH|bangkok": { lat: 13.75, lon: 100.5 },
  "KR|seoul": { lat: 37.57, lon: 126.98 },
  "IN|punjab": { lat: 31.63, lon: 74.87 },
  "TN|tunis": { lat: 36.8, lon: 10.18 },
  "AR|salta": { lat: -24.78, lon: -65.41 },
  "BR|rio-de-janeiro": { lat: -22.9, lon: -43.2 },
  "BR|minas-gerais": { lat: -19.92, lon: -43.94 },
  "PT|lisbon": { lat: 38.72, lon: -9.14 },
  "IT|rome": { lat: 41.9, lon: 12.5 },
  "ES|andalusia": { lat: 37.39, lon: -5.98 },
  "ES|madrid": { lat: 40.42, lon: -3.7 },
  "JP|tokyo": { lat: 35.68, lon: 139.69 },
  "JP|kyoto": { lat: 35.01, lon: 135.77 },
  "CN|sichuan": { lat: 30.66, lon: 104.07 },
  "ET|addis-ababa": { lat: 9.03, lon: 38.74 },
  "US|texas": { lat: 30.27, lon: -97.74 },
};
