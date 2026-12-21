import {
  AISLES,
  grammarOf,
  PSEUDO,
  pseudoWords,
  storeLayout,
  WORLD_ZONES,
} from "@atlas-gourmand/ui";
import type {
  Batch,
  FoodMeasure,
  Foodstuff,
  Gender,
  Ingredient,
  Lang,
  Locale,
  MapInk,
  NativeName,
  StampPrint,
  StampInk,
  StampShape,
  StoreLayout,
  TagInk,
  WorldZone,
} from "@atlas-gourmand/ui";
import { batchesOf, type DataStructures } from "./dataTexts";

/** What a recipe card writes in words — in each language's text module (`content/<lang>/recipes.ts`). */
export type RecipeTextKey = "title" | "subtitle" | "country" | "region" | "time" | "sketch";

/** A recipe card without its words: the same in every language. */
export type RecipeStructure = Omit<
  DemoRecipe,
  RecipeTextKey | "tags" | "native" | "stamp" | "subdivisions"
> & {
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
  /**
   * The dish's name in its own language and script, with the romanization of a script that isn't
   * Latin (`DISH_NAMES`, origins.ts) — the same in every language, written under `title` whenever
   * the two differ: « 비빔밥 · bibimbap », « Gazpacho » under « Gaspacho »
   */
  native?: NativeName;
  /**
   * The dish's gender in French — « le phở », « la flamiche » —, which a French sentence before its
   * name agrees with (« La famille du phở », « de la flamiche »: `Grammar.article`): set on every
   * card that has a page, never guessed from the name. French's, whatever language the title is
   * written in.
   */
  gender?: Gender;
  /**
   * What its stamp prints — the country and the region in their own language and script
   * (`stampPrint`, origins.ts); `country` and `region` are the reader's names for them
   */
  stamp?: StampPrint;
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
  /**
   * Where it lies in a detailed country (`DETAILED_COUNTRIES`, subdivisions.ts): its department, by
   * ISO 3166-2 code (« FR-59 ») — the region above it follows. What the search's tree, the map's
   * rungs and the explore pages key on; a test checks its pin lies inside it. The terroir
   * (`region`) stays the recipe's place.
   */
  subdivision?: string;
  /**
   * That department and its region, top rung first, named in the reader's language — dressed from
   * `subdivision`, never written by hand
   */
  subdivisions?: Array<{ id: string; name: string }>;
  ink: StampInk;
  stampShape: StampShape;
  time: string;
  /**
   * Each tag carries the sign of the notion it names — no tag goes without one —, by its key
   * (« occasion:comfort », « heat »): plain data, drawn by the screen with `tagSign(sign)`
   */
  tags: Array<{ label: string; ink?: TagInk; sign: string }>;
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

// The journal's stamps live with its shape (`../journal.ts`), which the site's client bundle reads
// without the content: here for whoever reads them with the content.
export { isoDate, type CookedStamp } from "../journal";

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

export const recipeStructures: RecipeStructure[] = [
  {
    id: "pho-bo",
    gender: "m",
    lang: "vi",
    slugs: { fr: "pho-bo", en: "pho-bo" },
    countryCode: "VN",
    regionId: "hanoi",
    ink: "red",
    stampShape: "round",
    tags: [{ sign: "occasion:comfort" }],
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
    gender: "m",
    mother: "pho-bo",
    lang: "vi",
    slugs: { fr: "pho-ga", en: "pho-ga" },
    countryCode: "VN",
    regionId: "hanoi",
    ink: "teal",
    stampShape: "round",
    tags: [{ sign: "occasion:comfort" }],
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
    gender: "m",
    mother: "pho-bo",
    lang: "vi",
    slugs: { fr: "pho-chay", en: "pho-chay" },
    countryCode: "VN",
    regionId: "hue",
    ink: "green",
    stampShape: "round",
    tags: [{ ink: "green", sign: "diet:vegetarian" }],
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
    gender: "m",
    mother: "pho-bo",
    lang: "vi",
    slugs: { fr: "pho-cuon", en: "pho-cuon" },
    countryCode: "VN",
    regionId: "hanoi",
    ink: "rust",
    stampShape: "round",
    tags: [{ sign: "occasion:sharing" }],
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
    tags: [{ ink: "green", sign: "ease" }],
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
    tags: [{ ink: "red", sign: "heat" }],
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
    countryCode: "MA",
    regionId: "fez",
    ink: "green",
    stampShape: "oval",
    tags: [{ sign: "cooking:simmered" }],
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
    countryCode: "GR",
    regionId: "naxos",
    ink: "blue",
    stampShape: "diamond",
    tags: [{ sign: "cooking:baked" }],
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
    tags: [{ ink: "green", sign: "diet:no-gluten" }, { sign: "cooking:raw" }],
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
    tags: [{ ink: "green", sign: "cooking:raw" }],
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
      { ink: "green", sign: "cooking:raw" },
      { ink: "red", sign: "heat" },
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
    id: "laab-moo",
    gender: "m",
    lang: "lo-Latn",
    slugs: { fr: "laab-moo", en: "laab-moo" },
    countryCode: "LA",
    regionId: "luang-prabang",
    ink: "bordeaux",
    stampShape: "round",
    tags: [{ ink: "green", sign: "ease" }],
    facets: {
      courses: ["main", "salad"],
      spirit: ["traditional", "festive"],
      minutes: { total: 60, active: 30 },
      ease: 2,
      cost: 1,
      protein: "pork",
      ingredients: ["pork", "sticky-rice", "padaek", "mint", "shallot", "lime", "birds-eye-chili"],
      pork: true,
      allergens: ["fish"],
      spice: 2,
      cooking: ["sauteed"],
      seasons: [],
      occasions: ["sharing", "weeknight"],
      ahead: [],
    },
  },
  {
    id: "laab-kai",
    gender: "m",
    lang: "lo-Latn",
    slugs: { fr: "laab-kai", en: "laab-kai" },
    countryCode: "LA",
    regionId: "luang-prabang",
    ink: "rust",
    stampShape: "round",
    mother: "laab-moo",
    tags: [{ sign: "cooking:simmered" }],
    facets: {
      courses: ["main", "salad"],
      spirit: ["traditional"],
      minutes: { total: 75, active: 45 },
      ease: 3,
      cost: 1,
      protein: "poultry",
      ingredients: ["chicken", "sticky-rice", "padaek", "galangal", "mint", "shallot", "lime"],
      pork: false,
      allergens: ["fish"],
      spice: 2,
      cooking: ["sauteed", "simmered"],
      seasons: [],
      occasions: ["sharing"],
      ahead: [],
    },
  },
  {
    id: "laab-ped",
    gender: "m",
    lang: "lo-Latn",
    slugs: { fr: "laab-ped", en: "laab-ped" },
    countryCode: "LA",
    regionId: "luang-prabang",
    ink: "teal",
    stampShape: "round",
    mother: "laab-moo",
    tags: [{ sign: "occasion:sharing" }],
    facets: {
      courses: ["main", "salad"],
      spirit: ["traditional", "festive"],
      minutes: { total: 70, active: 40 },
      ease: 2,
      cost: 2,
      protein: "poultry",
      ingredients: ["duck", "sticky-rice", "padaek", "mint", "shallot", "makrut-lime-leaf", "lime"],
      pork: false,
      allergens: ["fish"],
      spice: 2,
      cooking: ["sauteed"],
      seasons: [],
      occasions: ["sharing"],
      ahead: [],
    },
  },
  {
    id: "laab-pa",
    gender: "m",
    lang: "lo-Latn",
    slugs: { fr: "laab-pa", en: "laab-pa" },
    countryCode: "LA",
    regionId: "luang-namtha",
    ink: "blue",
    stampShape: "round",
    mother: "laab-moo",
    tags: [{ sign: "protein:fish" }],
    facets: {
      courses: ["main", "salad"],
      spirit: ["traditional"],
      minutes: { total: 75, active: 45 },
      ease: 3,
      cost: 2,
      protein: "fish",
      ingredients: [
        "tilapia",
        "sticky-rice",
        "padaek",
        "thai-eggplant",
        "galangal",
        "lemongrass",
        "mint",
      ],
      pork: false,
      allergens: ["fish"],
      spice: 1,
      cooking: ["sauteed", "simmered"],
      seasons: [],
      occasions: ["sharing"],
      ahead: [],
    },
  },
  {
    id: "laab-tao-hu",
    gender: "m",
    lang: "lo-Latn",
    slugs: { fr: "laab-tao-hu", en: "laab-tao-hu" },
    countryCode: "LA",
    regionId: "luang-prabang",
    ink: "green",
    stampShape: "round",
    mother: "laab-moo",
    tags: [{ ink: "green", sign: "diet:vegan" }],
    facets: {
      courses: ["main", "salad"],
      spirit: ["revisited"],
      minutes: { total: 60, active: 40 },
      ease: 2,
      cost: 1,
      protein: "legumes",
      ingredients: [
        "tofu",
        "sticky-rice",
        "soy-sauce",
        "mint",
        "shallot",
        "lime",
        "birds-eye-chili",
      ],
      diet: "vegan",
      pork: false,
      allergens: ["soy", "gluten"],
      spice: 2,
      cooking: ["fried"],
      seasons: [],
      occasions: ["sharing", "weeknight"],
      ahead: [],
    },
  },
  {
    id: "laab-ngua",
    gender: "m",
    lang: "lo-Latn",
    slugs: { fr: "laab-ngua", en: "laab-ngua" },
    countryCode: "LA",
    regionId: "luang-namtha",
    ink: "sepia",
    stampShape: "round",
    mother: "laab-moo",
    tags: [{ sign: "cooking:raw" }, { sign: "spirit:festive" }],
    facets: {
      courses: ["main", "salad"],
      spirit: ["traditional", "festive"],
      minutes: { total: 60, active: 30 },
      ease: 2,
      cost: 3,
      protein: "beef",
      ingredients: ["beef", "sticky-rice", "padaek", "mint", "shallot", "lime", "birds-eye-chili"],
      pork: false,
      allergens: ["fish"],
      spice: 2,
      cooking: ["raw", "sauteed"],
      seasons: [],
      occasions: ["sharing"],
      ahead: [],
    },
  },
  {
    id: "som-tam",
    gender: "m",
    lang: "th-Latn",
    slugs: { fr: "som-tam", en: "som-tam" },
    countryCode: "TH",
    regionId: "isan",
    ink: "purple",
    stampShape: "rect",
    tags: [{ ink: "red", sign: "heat" }, { sign: "cooking:raw" }],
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
        "birds-eye-chili",
        "garlic",
        "palm-sugar",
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
  {
    id: "flamiche-au-maroilles",
    gender: "f",
    lang: "fr",
    slugs: { fr: "flamiche-au-maroilles", en: "flamiche-au-maroilles" },
    countryCode: "FR",
    regionId: "avesnois",
    subdivision: "FR-59",
    ink: "rust",
    stampShape: "postage",
    tags: [{ ink: "green", sign: "diet:vegetarian" }, { sign: "occasion:comfort" }],
    facets: {
      courses: ["main", "starter"],
      spirit: ["traditional"],
      minutes: { total: 135, active: 25 },
      ease: 2,
      cost: 2,
      protein: "cheese",
      ingredients: ["maroilles", "creme-fraiche", "wheat-flour", "butter", "egg"],
      diet: "vegetarian",
      pork: false,
      allergens: ["gluten", "milk", "egg"],
      spice: 0,
      cooking: ["baked"],
      seasons: [],
      occasions: ["comfort", "sharing"],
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
    tags: [{ sign: "course:preparation" }],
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
    gender: "m",
    lang: "pt",
    slugs: { fr: "pao-de-queijo", en: "pao-de-queijo" },
    countryCode: "BR",
    regionId: "minas-gerais",
    ink: "green",
    stampShape: "oval",
    tags: [{ ink: "green", sign: "diet:vegetarian" }, { sign: "occasion:aperitif" }],
    facets: {
      courses: ["snack", "breakfast"],
      spirit: ["traditional"],
      minutes: { total: 40, active: 20 },
      ease: 2,
      cost: 2,
      protein: "cheese",
      ingredients: ["tapioca-starch", "comte", "parmesan", "milk", "egg"],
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
    id: "pao-de-queijo-recheado",
    gender: "m",
    mother: "pao-de-queijo",
    lang: "pt",
    slugs: { fr: "pao-de-queijo-recheado", en: "pao-de-queijo-recheado" },
    countryCode: "BR",
    regionId: "minas-gerais",
    ink: "rust",
    stampShape: "oval",
    tags: [{ ink: "green", sign: "diet:vegetarian" }, { sign: "occasion:aperitif" }],
    facets: {
      courses: ["snack", "breakfast"],
      spirit: ["revisited"],
      minutes: { total: 60, active: 30 },
      ease: 2,
      cost: 2,
      protein: "cheese",
      ingredients: ["tapioca-starch", "comte", "parmesan", "cream-cheese", "chives"],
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
  // Oceania, so the journal reaches all five inhabited continents (« Le grand tour »).
  {
    id: "poisson-cru",
    lang: "fr",
    slugs: { fr: "poisson-cru-tahitien", en: "tahitian-raw-fish" },
    countryCode: "PF",
    regionId: "tahiti",
    ink: "teal",
    stampShape: "round",
    tags: [],
    facets: {
      courses: ["starter"],
      spirit: ["traditional"],
      minutes: { total: 30, active: 20 },
      ease: 1,
      cost: 2,
      protein: "fish",
      ingredients: ["white-fish", "lime", "coconut-milk", "cucumber", "tomato", "carrot", "onion"],
      pork: false,
      allergens: ["fish"],
      spice: 0,
      cooking: ["raw"],
      seasons: ["summer"],
      occasions: ["aperitif", "sharing"],
      ahead: [],
    },
  },
];

/** A measure only one foodstuff knows, without its words: its key and its weight. */
export type FoodMeasureStructure = Omit<FoodMeasure, "label" | "name" | "note">;

/**
 * A foodstuff without its words — its aisle, its world zone, how it's counted, its density, the
 * diets it breaks: the same in every language. Its name, its plural, its density note and its
 * measures' words are in each language's text module (`content/<lang>/pantry.ts`).
 */
export type FoodstuffStructure = Omit<Foodstuff, "name" | "plural" | "densityNote" | "measures"> & {
  measures?: FoodMeasureStructure[];
};

/**
 * The journal's pantry: one entry per foodstuff, and that entry is what carries the name, the
 * agreements, the supermarket aisle and the world zone it is bought in (tap water: never).
 * Recipes only cite the `ref` — that is what lets the beef of the phở and that of another
 * recipe end up on the same basket line. Here without its words, which each language writes.
 */
export const pantryStructures: Record<string, FoodstuffStructure> = {
  "marrow-bone": { aisle: "meat" },
  "beef-short-rib": { aisle: "meat" },
  "beef-shank": { aisle: "meat" },
  "sea-bass-fillet": { aisle: "seafood" },
  water: { aisle: "drinks", bought: false },
  onion: { aisle: "produce" },
  "red-onion": { aisle: "produce" },
  ginger: { aisle: "produce" },
  "star-anise": { aisle: "spices", zone: "east-asia", whole: true },
  "black-cardamom": { aisle: "world", zone: "southeast-asia", whole: true },
  "cinnamon-stick": { aisle: "spices" },
  "fish-sauce": { aisle: "world", zone: "southeast-asia" },
  "soy-sauce": { aisle: "sauces", zone: "east-asia" },
  // Made at home, not bought: a preparation (`preparations`) — the journal has its recipe,
  // and the basket takes what a jar of it needs instead.
  "garlic-vinegar": { aisle: "sauces" },
  "rice-vinegar": { aisle: "world", zone: "east-asia" },
  garlic: { aisle: "produce" },
  "banh-pho-noodles": { aisle: "world", zone: "southeast-asia" },
  // Eggs are weighed in the shell, the middle of each size grade: M 53–63 g, L 63–73 g.
  egg: {
    aisle: "dairy",
    caliber: true,
    measures: [
      { id: "medium", grams: 58, approx: true, namesFood: true },
      { id: "large", grams: 68, approx: true, namesFood: true },
    ],
  },
  cilantro: { aisle: "produce" },
  "thai-basil": { aisle: "produce", zone: "southeast-asia" },
  culantro: { aisle: "world", zone: "southeast-asia" },
  scallion: { aisle: "produce" },
  "bean-sprouts": { aisle: "produce" },
  lime: { aisle: "produce" },
  "birds-eye-chili": { aisle: "produce", zone: "southeast-asia" },
  "cayenne-pepper": { aisle: "spices" },
  "hoisin-sauce": { aisle: "world", zone: "east-asia" },
  sriracha: { aisle: "sauces", zone: "southeast-asia" },
  "giant-corn": { aisle: "world", zone: "south-america" },
  // The cupboard's basics: no demo recipe calls for them yet, but they are what readers
  // weigh in the converter — a density (g/ml, as measured in the kitchen) and, for a few,
  // measures only they know.
  "wheat-flour": { aisle: "baking", density: 0.53 },
  "caster-sugar": { aisle: "baking", density: 0.85 },
  "brown-sugar": { aisle: "baking", density: 0.8 },
  "icing-sugar": { aisle: "baking", density: 0.51 },
  butter: {
    aisle: "dairy",
    density: 0.96,
    measures: [
      { id: "stick", grams: 113.4 },
      { id: "knob", grams: 15, approx: true },
      { id: "hazelnut", grams: 5, approx: true },
    ],
  },
  milk: { aisle: "dairy", density: 1.03 },
  cream: { aisle: "dairy", density: 1 },
  "neutral-oil": { aisle: "oils", density: 0.92 },
  honey: { aisle: "breakfast", density: 1.42 },
  "fine-salt": {
    aisle: "spices",
    density: 1.2,
    measures: [{ id: "pinch", grams: 0.4, approx: true }],
  },
  "long-grain-rice": { aisle: "starches", density: 0.8 },
  "cocoa-powder": { aisle: "baking", density: 0.36 },
  "rolled-oats": { aisle: "breakfast", density: 0.38 },
  // What the search's recipes call for: a sheet of the encyclopedia may come for some of them.
  beef: { aisle: "meat" },
  pork: { aisle: "meat" },
  "rice-vermicelli": { aisle: "world", zone: "southeast-asia" },
  shallot: { aisle: "produce" },
  mint: { aisle: "produce" },
  lettuce: { aisle: "produce" },
  turkey: { aisle: "meat" },
  "dried-chili": { aisle: "world", zone: "central-america" },
  "dark-chocolate": { aisle: "baking" },
  almond: { aisle: "baking" },
  "sesame-seeds": { aisle: "spices" },
  tomato: { aisle: "produce" },
  "corn-tortilla": { aisle: "world", zone: "central-america" },
  lamb: { aisle: "meat" },
  raisin: { aisle: "baking" },
  "ras-el-hanout": { aisle: "spices", zone: "maghreb" },
  saffron: { aisle: "spices" },
  eggplant: { aisle: "produce" },
  cheese: { aisle: "dairy" },
  "white-fish": { aisle: "seafood" },
  chili: { aisle: "produce" },
  "sweet-potato": { aisle: "produce" },
  corn: { aisle: "produce" },
  "bell-pepper": { aisle: "produce" },
  chicken: { aisle: "meat" },
  "sticky-rice": { aisle: "world", zone: "southeast-asia" },
  "green-papaya": { aisle: "world", zone: "southeast-asia" },
  "yardlong-bean": { aisle: "world", zone: "southeast-asia" },
  "dried-shrimp": { aisle: "world", zone: "southeast-asia" },
  // Grated from the cake it is sold in: measured loose, never packed.
  "palm-sugar": { aisle: "world", zone: "southeast-asia", density: 0.8 },
  "green-bean": { aisle: "produce" },
  peanut: { aisle: "baking" },
  spinach: { aisle: "produce" },
  carrot: { aisle: "produce" },
  shiitake: { aisle: "world", zone: "east-asia" },
  gochujang: { aisle: "world", zone: "east-asia" },
  "red-lentil": { aisle: "starches" },
  ghee: { aisle: "world", zone: "south-asia" },
  cumin: { aisle: "spices" },
  turmeric: { aisle: "spices" },
  harissa: { aisle: "sauces", zone: "maghreb" },
  olive: { aisle: "canned" },
  paprika: { aisle: "spices" },
  "black-bean": { aisle: "starches", zone: "south-america" },
  "smoked-pork-belly": { aisle: "deli" },
  sausage: { aisle: "deli" },
  "pork-ribs": { aisle: "meat" },
  "bay-leaf": { aisle: "spices" },
  orange: { aisle: "produce" },
  "puff-pastry": { aisle: "dairy" },
  lemon: { aisle: "produce" },
  spaghetti: { aisle: "starches" },
  pecorino: { aisle: "dairy" },
  "black-pepper": { aisle: "spices" },
  cucumber: { aisle: "produce" },
  "olive-oil": { aisle: "oils" },
  "sherry-vinegar": { aisle: "oils" },
  bread: { aisle: "bakery" },
  "pork-bone": { aisle: "meat" },
  "chicken-carcass": { aisle: "meat" },
  "ramen-noodles": { aisle: "world", zone: "east-asia" },
  "pork-belly": { aisle: "meat" },
  leek: { aisle: "produce" },
  nori: { aisle: "world", zone: "east-asia" },
  tofu: { aisle: "world", zone: "east-asia" },
  doubanjiang: { aisle: "world", zone: "east-asia" },
  "sichuan-pepper": { aisle: "world", zone: "east-asia" },
  "tomato-paste": { aisle: "canned" },
  thyme: { aisle: "spices" },
  berbere: { aisle: "world", zone: "africa" },
  "tapioca-starch": { aisle: "world", zone: "south-america" },
  // Polvilho azedo: cassava starch left to sour, then dried in the sun — Minas Gerais' own.
  "sour-cassava-starch": { aisle: "world", zone: "south-america" },
  comte: { aisle: "dairy" },
  parmesan: { aisle: "dairy" },
  // Queijo minas meia-cura: the half-cured cheese of Minas, found in a Brazilian grocery.
  "minas-cheese": { aisle: "world", zone: "south-america" },
  "cream-cheese": { aisle: "dairy" },
  chives: { aisle: "produce" },
  // Requeijão: Brazil's spreadable fresh cheese, the padarias' filling.
  requeijao: { aisle: "world", zone: "south-america" },
  pineapple: { aisle: "produce" },
  chickpea: { aisle: "canned" },
  tahini: { aisle: "world", zone: "middle-east" },
  lentil: { aisle: "starches" },
  celery: { aisle: "produce" },
  parsley: { aisle: "produce" },
  "coconut-milk": { aisle: "world", zone: "southeast-asia" },
  galangal: { aisle: "world", zone: "southeast-asia" },
  lemongrass: { aisle: "world", zone: "southeast-asia" },
  "makrut-lime-leaf": { aisle: "world", zone: "southeast-asia" },
  mushroom: { aisle: "produce" },
  "salt-cod": { aisle: "seafood" },
  potato: { aisle: "produce" },
  shrimp: { aisle: "seafood" },
  "napa-cabbage": { aisle: "produce", zone: "east-asia" },
  "coarse-salt": { aisle: "spices" },
  gochugaru: { aisle: "world", zone: "east-asia" },
  daikon: { aisle: "produce" },
  apple: { aisle: "produce", caliber: "f" },
  "rice-noodle-sheet": { aisle: "world", zone: "southeast-asia" },
  mango: { aisle: "produce" },
  yogurt: { aisle: "dairy" },
  "green-cardamom": { aisle: "spices" },
  "glutinous-rice-flour": { aisle: "world", zone: "east-asia" },
  "red-bean-paste": { aisle: "world", zone: "east-asia" },
  strawberry: { aisle: "produce" },
  "kidney-bean": { aisle: "canned" },
  padaek: { aisle: "world", zone: "southeast-asia" },
  "pork-skin": { aisle: "meat" },
  "pork-liver": { aisle: "meat" },
  "chili-flakes": { aisle: "spices" },
  msg: { aisle: "world", zone: "east-asia" },
  "banana-flower": { aisle: "world", zone: "southeast-asia" },
  cabbage: { aisle: "produce" },
  "chicken-giblets": { aisle: "meat" },
  "dried-red-chili": { aisle: "world", zone: "southeast-asia", whole: true },
  "thai-eggplant": { aisle: "world", zone: "southeast-asia", whole: true },
  "espelette-pepper": { aisle: "spices" },
  duck: { aisle: "meat" },
  "duck-giblets": { aisle: "meat" },
  tilapia: { aisle: "seafood" },
  "pike-perch": { aisle: "seafood" },
  "fish-bones": { aisle: "seafood" },
  // Rau răm, ຜັກແພວ: the herb of the fish laab, found in Asian groceries.
  "vietnamese-coriander": { aisle: "produce", zone: "southeast-asia" },
  "beef-tripe": { aisle: "meat" },
  "beef-liver": { aisle: "meat" },
  // Maroilles: the washed-rind square of the Thiérache, an AOP — any French supermarket has it.
  maroilles: { aisle: "dairy" },
  "creme-fraiche": { aisle: "dairy", density: 1 },
  // Fresh yeast sits in the chilled aisle, beside the pastry doughs.
  "fresh-yeast": { aisle: "dairy" },
  "dry-yeast": { aisle: "baking" },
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
  "pork-skin",
  "pork-liver",
  "chicken-giblets",
  "duck",
  "duck-giblets",
  "beef-tripe",
  "beef-liver",
];
const RED_MEAT = [
  "marrow-bone",
  "beef-short-rib",
  "beef-shank",
  "beef",
  "lamb",
  "beef-tripe",
  "beef-liver",
];
const PORK = [
  "pork",
  "smoked-pork-belly",
  "sausage",
  "pork-ribs",
  "pork-bone",
  "pork-belly",
  "pork-skin",
  "pork-liver",
];
const POULTRY = ["turkey", "chicken", "chicken-carcass", "chicken-giblets", "duck", "duck-giblets"];
const FISH = [
  "sea-bass-fillet",
  "fish-sauce",
  "white-fish",
  "salt-cod",
  "padaek",
  "tilapia",
  "pike-perch",
  "fish-bones",
];
const SHELLFISH = ["dried-shrimp", "shrimp"];
/** Molluscs: none in the pantry yet — the allergy is declared all the same */
const MOLLUSCS: string[] = [];
const BREAKERS: Record<string, string[]> = {
  // The profile's regimes: one at a time, each implying the « sans » below it (`journal.ts`).
  pescatarian: MEAT,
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
    "comte",
    "parmesan",
    "minas-cheese",
    "cream-cheese",
    "requeijao",
    "maroilles",
    "creme-fraiche",
    "honey",
  ],
  "no-pork": PORK,
  // What the profile avoids besides: cumulative.
  "no-red-meat": RED_MEAT,
  "no-poultry": POULTRY,
  // bone marrow is offal (« abats rouges »)
  "no-offal": [
    "marrow-bone",
    "pork-liver",
    "chicken-giblets",
    "duck-giblets",
    "beef-tripe",
    "beef-liver",
  ],
  "no-seafood": [...SHELLFISH, ...MOLLUSCS],
  "no-alcohol": [],
  "no-alliums": [
    "onion",
    "red-onion",
    "garlic",
    "shallot",
    "scallion",
    "chives",
    "leek",
    "garlic-vinegar",
  ],
  // culantro and Vietnamese coriander carry aldehydes of coriander's family: the same soapy
  // taste for those who find it
  "no-coriander": ["cilantro", "culantro", "vietnamese-coriander"],
  "no-mushroom": ["shiitake", "mushroom"],
  // The allergies — the fourteen the EU labeling lists.
  "no-fish": FISH,
  "no-shellfish": SHELLFISH,
  "no-molluscs": MOLLUSCS,
  "no-mustard": [],
  "no-lupin": [],
  // a sherry vinegar is sulphited, and so are most dried fruits
  "no-sulphites": ["sherry-vinegar", "raisin"],
  "no-egg": ["egg"],
  "no-milk": [
    "butter",
    "milk",
    "cream",
    "cheese",
    "ghee",
    "yogurt",
    "pecorino",
    "comte",
    "parmesan",
    "minas-cheese",
    "cream-cheese",
    "requeijao",
    "maroilles",
    "creme-fraiche",
  ],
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
    if (pantryStructures[ref])
      pantryStructures[ref] = {
        ...pantryStructures[ref],
        breaks: [...(pantryStructures[ref].breaks ?? []), diet],
      };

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

/** What a preparation writes in words — in each language's text module (`content/<lang>/preparations.ts`). */
export type PreparationTextKey = "the" | "vessel" | "rest" | "keeps";

/** A preparation without its words: its ref, its recipe, its batch — the same in every language. */
export type PreparationStructure = Omit<Preparation, PreparationTextKey>;

export const preparationStructures: PreparationStructure[] = [
  {
    ref: "garlic-vinegar",
    recipe: "dam-toi",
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

/** The batches by pantry ref, as `addToBasket` takes them — they hold no word: one for every language. */
export const batches: Record<string, Batch> = batchesOf(preparationStructures);

/**
 * What the basket already holds on arrival: the ceviche from a previous visit, as its lines were
 * written — without their comments, which each language writes (`content/<lang>/stores.ts`).
 * It shares three foodstuffs with the phở — that is where you see the quantities add up.
 */
export const startingBasketStructures: Ingredient[] = [
  { ref: "sea-bass-fillet", qty: 600, unit: "g" },
  { ref: "lime", qty: 8 },
  { ref: "red-onion", qty: 1 },
  { ref: "cilantro", qty: 1, unit: "bunch" },
  { ref: "giant-corn", qty: 150, unit: "g" },
];

/** A store the visitor shops in, and what it is in a few handwritten words. */
export interface DemoStore {
  layout: StoreLayout;
  note: string;
}

/**
 * A store without its words: how its layout starts — everything `storeLayout` takes but the name
 * the visitor calls it by, which each language writes with its note (`content/<lang>/stores.ts`).
 */
export type StoreStructure = Omit<Parameters<typeof storeLayout>[0], "name">;

/**
 * The visitor's stores — fictional, like the partners. The supermarket is walked in the default
 * order; the market only has five stalls, the rest is found elsewhere; the Asian grocery files
 * the world by zone, shows its produce and frozen aisles, and keeps the Thai herbs with the
 * fresh produce.
 */
const STALLS = ["bakery", "produce", "dairy", "seafood", "meat"] as const;
const ASIAN = ["produce", "southeast-asia", "east-asia", "south-asia", "frozen"] as const;
export const storeStructures: StoreStructure[] = [
  { id: "supermarket", kind: "classic" },
  {
    id: "market",
    kind: "classic",
    order: [...STALLS],
    hidden: AISLES.filter((a) => !(STALLS as readonly string[]).includes(a)),
  },
  {
    id: "asian-grocery",
    kind: "world",
    order: [...ASIAN],
    hidden: [...WORLD_ZONES, ...AISLES].filter(
      (s) => s !== "world" && !(ASIAN as readonly string[]).includes(s),
    ),
    moves: { "thai-basil": "produce", culantro: "produce", "birds-eye-chili": "produce" },
  },
];

/** A country of the passport — its name and its region in the journal's words. */
export interface DemoCountry {
  countryCode: string;
  country: string;
  region?: string;
  /**
   * The region's id — ASCII, English, the same in every language (« hanoi »), keyed like the
   * recipes' (`regionId`). Set exactly when `region` is.
   */
  regionId?: string;
  count?: number;
  ink?: StampInk;
  shape?: StampShape;
}

/**
 * A country of the passport without its words: its code, its region's id, its stamp. Its name and
 * its region's are each language's (`content/<lang>/places.ts`).
 */
export type CountryStructure = Omit<DemoCountry, "country" | "region">;

export const countryStructures: CountryStructure[] = [
  { countryCode: "VN", regionId: "hanoi", count: 4, ink: "red", shape: "round" },
  { countryCode: "MX", regionId: "puebla", count: 2, ink: "purple", shape: "octagon" },
  { countryCode: "MA", regionId: "fez", count: 1, ink: "green", shape: "postage" },
  { countryCode: "GR", regionId: "naxos", count: 1, ink: "blue", shape: "diamond" },
  { countryCode: "PE" },
  { countryCode: "JP" },
  { countryCode: "TH" },
  { countryCode: "LB" },
  { countryCode: "ET" },
  { countryCode: "IT" },
];

/**
 * The journal's recipes, located. Real city coordinates: that is what makes a
 * pin land in the right spot on the world map, and what makes a recipe page's
 * Waypoint tell the truth.
 */
export interface DemoPlace {
  id: string;
  /** The reader's name for the dish, in Latin letters */
  label: string;
  /** The dish's own name, language and script (`DISH_NAMES`) — written under the label */
  native?: NativeName;
  lat: number;
  lon: number;
  countryCode: string;
  country: string;
  region: string;
  /** The region's id — ASCII, English, the same in every language (« ho-chi-minh-city ») */
  regionId: string;
  ink?: MapInk;
  /** Featured recipe: the memo clip holds its vignette on the map */
  photo?: boolean;
  /** Its recipe's department and region, named — dressed from the card's `subdivision` */
  subdivisions?: Array<{ id: string; name: string }>;
  /** Its terroir, when its region is an area (`TERROIRS`) — dressed, never written here */
  terroir?: ReadonlyArray<readonly [number, number]>;
}

/**
 * A place without its words: the recipe's id, its coordinates, its country's code and its
 * region's id, its ink. The label, the country and the region are each language's
 * (`content/<lang>/places.ts`).
 */
export type PlaceStructure = Omit<
  DemoPlace,
  "native" | "label" | "country" | "region" | "subdivisions" | "terroir"
>;

export const placeStructures: PlaceStructure[] = [
  {
    id: "pho-bo",
    lat: 21.03,
    lon: 105.85,
    countryCode: "VN",
    regionId: "hanoi",
    ink: "red",
    photo: true,
  },
  { id: "pho-ga", lat: 21.0306, lon: 105.8484, countryCode: "VN", regionId: "hanoi", ink: "teal" },
  { id: "pho-chay", lat: 16.4537, lon: 107.5629, countryCode: "VN", regionId: "hue", ink: "green" },
  { id: "pho-cuon", lat: 21.0453, lon: 105.838, countryCode: "VN", regionId: "hanoi", ink: "rust" },
  { id: "bun-cha", lat: 21.02, lon: 105.84, countryCode: "VN", regionId: "hanoi", ink: "blue" },
  {
    id: "banh-mi",
    lat: 10.78,
    lon: 106.7,
    countryCode: "VN",
    regionId: "ho-chi-minh-city",
    ink: "rust",
  },
  {
    id: "mole-poblano",
    lat: 19.04,
    lon: -98.2,
    countryCode: "MX",
    regionId: "puebla",
    ink: "purple",
    photo: true,
  },
  {
    id: "cochinita-pibil",
    lat: 20.97,
    lon: -89.62,
    countryCode: "MX",
    regionId: "merida",
    ink: "rust",
  },
  { id: "mrouzia-tagine", lat: 34.03, lon: -5, countryCode: "MA", regionId: "fez", ink: "green" },
  { id: "moussaka", lat: 37.1, lon: 25.53, countryCode: "GR", regionId: "naxos", ink: "blue" },
  { id: "horiatiki", lat: 37.98, lon: 23.73, countryCode: "GR", regionId: "athens", ink: "teal" },
  { id: "ceviche", lat: -12.05, lon: -77.04, countryCode: "PE", regionId: "lima", ink: "red" },
  {
    id: "tonkotsu-ramen",
    lat: 33.59,
    lon: 130.4,
    countryCode: "JP",
    regionId: "fukuoka",
    ink: "black",
    photo: true,
  },
  { id: "okonomiyaki", lat: 34.69, lon: 135.5, countryCode: "JP", regionId: "osaka", ink: "sepia" },
  { id: "som-tam", lat: 16.4322, lon: 102.8236, countryCode: "TH", regionId: "isan", ink: "green" },
  {
    id: "pao-de-queijo",
    lat: -19.9226,
    lon: -43.943,
    countryCode: "BR",
    regionId: "minas-gerais",
    ink: "green",
  },
  {
    id: "pao-de-queijo-recheado",
    lat: -19.9192,
    lon: -43.9386,
    countryCode: "BR",
    regionId: "minas-gerais",
    ink: "rust",
  },
  {
    id: "flamiche-au-maroilles",
    lat: 50.1358,
    lon: 3.7617,
    countryCode: "FR",
    regionId: "avesnois",
    ink: "rust",
  },
  {
    id: "laab-moo",
    lat: 19.8887,
    lon: 102.1359,
    countryCode: "LA",
    regionId: "luang-prabang",
    ink: "bordeaux",
  },
  {
    id: "laab-kai",
    lat: 19.8923,
    lon: 102.1356,
    countryCode: "LA",
    regionId: "luang-prabang",
    ink: "rust",
  },
  {
    id: "laab-ped",
    lat: 19.8887,
    lon: 102.1359,
    countryCode: "LA",
    regionId: "luang-prabang",
    ink: "teal",
  },
  {
    id: "laab-pa",
    lat: 20.9467,
    lon: 101.405,
    countryCode: "LA",
    regionId: "luang-namtha",
    ink: "blue",
  },
  {
    id: "laab-tao-hu",
    lat: 19.8947,
    lon: 102.1416,
    countryCode: "LA",
    regionId: "luang-prabang",
    ink: "green",
  },
  {
    id: "laab-ngua",
    lat: 21.0072,
    lon: 101.4076,
    countryCode: "LA",
    regionId: "luang-namtha",
    ink: "sepia",
  },
  { id: "manakish", lat: 33.89, lon: 35.5, countryCode: "LB", regionId: "beirut", ink: "teal" },
  {
    id: "doro-wat",
    lat: 9.03,
    lon: 38.74,
    countryCode: "ET",
    regionId: "addis-ababa",
    ink: "bordeaux",
  },
  { id: "cacio-e-pepe", lat: 41.9, lon: 12.5, countryCode: "IT", regionId: "rome", ink: "sepia" },
  {
    id: "ragu-alla-bolognese",
    lat: 44.49,
    lon: 11.34,
    countryCode: "IT",
    regionId: "bologna",
    ink: "bordeaux",
  },
  {
    id: "feijoada",
    lat: -12.97,
    lon: -38.5,
    countryCode: "BR",
    regionId: "salvador",
    ink: "black",
  },
  { id: "bobotie", lat: -33.92, lon: 18.42, countryCode: "ZA", regionId: "cape-town", ink: "rust" },
  { id: "khinkali", lat: 41.72, lon: 44.79, countryCode: "GE", regionId: "tbilisi", ink: "purple" },
  {
    id: "hangi",
    lat: -38.14,
    lon: 176.25,
    countryCode: "NZ",
    regionId: "rotorua",
    ink: "green",
    photo: true,
  },
];

/**
 * Every structure of this module beyond the recipe cards, as `dressData` takes them — the content
 * of a language is these, dressed in its words (`content/dataTexts.ts`).
 */
export const dataStructures: DataStructures = {
  pantry: pantryStructures,
  preparations: preparationStructures,
  startingBasket: startingBasketStructures,
  stores: storeStructures,
  countries: countryStructures,
  places: placeStructures,
};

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
  FR: "europe",
  PT: "europe",
  PL: "europe",
  UA: "europe",
  RU: "europe",
  US: "north-america",
  MX: "central-america",
  PR: "caribbean",
  // France's overseas regions, each in its own zone, a country's rung of its own (ADR 0016)
  GP: "caribbean",
  MQ: "caribbean",
  GF: "south-america",
  RE: "africa",
  YT: "africa",
  TT: "caribbean",
  CU: "caribbean",
  HT: "caribbean",
  JM: "caribbean",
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

/** The five inhabited continents, as the journal counts them: the Americas are one. */
export type InhabitedContinent = "africa" | "americas" | "asia" | "europe" | "oceania";

/**
 * Each culinary zone's continent — what the home's figures and « Le grand tour » count: the
 * Maghreb is Africa, the Middle East and Central Asia are Asia.
 */
export const ZONE_CONTINENT: Record<WorldZone, InhabitedContinent> = {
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
  "LA|luang-namtha": { lat: 21.01, lon: 101.41 },
  "TH|isan": { lat: 16.43, lon: 102.83 },
  "TH|bangkok": { lat: 13.75, lon: 100.5 },
  "KR|seoul": { lat: 37.57, lon: 126.98 },
  "IN|punjab": { lat: 31.63, lon: 74.87 },
  "TN|tunis": { lat: 36.8, lon: 10.18 },
  "AR|salta": { lat: -24.78, lon: -65.41 },
  "BR|rio-de-janeiro": { lat: -22.9, lon: -43.2 },
  "BR|minas-gerais": { lat: -19.92, lon: -43.94 },
  "FR|avesnois": { lat: 50.14, lon: 3.76 },
  "PT|lisbon": { lat: 38.72, lon: -9.14 },
  "IT|rome": { lat: 41.9, lon: 12.5 },
  "ES|andalusia": { lat: 37.39, lon: -5.98 },
  "ES|madrid": { lat: 40.42, lon: -3.7 },
  "JP|tokyo": { lat: 35.68, lon: 139.69 },
  "JP|kyoto": { lat: 35.01, lon: 135.77 },
  "CN|sichuan": { lat: 30.66, lon: 104.07 },
  "ET|addis-ababa": { lat: 9.03, lon: 38.74 },
  "US|texas": { lat: 30.27, lon: -97.74 },
  "PF|tahiti": { lat: -17.54, lon: -149.57 },
};
