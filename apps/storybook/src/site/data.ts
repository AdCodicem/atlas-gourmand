import { addToBasket, AISLES, storeLayout, WORLD_ZONES } from "@atlas-gourmand/ui";
import type {
  BasketLine,
  Batch,
  CutGaugeProps,
  IngredientGroup,
  MapInk,
  Pantry,
  RecipeStep,
  StampInk,
  StampShape,
  StoreLayout,
  TagInk,
  WorldZone,
} from "@atlas-gourmand/ui";
import type { ReactNode } from "react";
import { tagSign } from "./facetIcons";

export interface DemoRecipe {
  /** Canonical English id — every reference (stamps, basket, map) goes through it; never displayed */
  id: string;
  /**
   * The recipe's URL slug, per language: the address stays in the reader's language
   * while the id stays put. French only for now; a new language only adds a key.
   */
  slugs: { fr: string };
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
  ink: StampInk;
  stampShape: StampShape;
  time: string;
  /** Each tag carries the sign of the notion it names (`tagSign`) — no tag goes without one */
  tags: Array<{ label: string; ink?: TagInk; icon: ReactNode }>;
  sketch: string;
  /** What the search sorts and filters it by */
  facets: RecipeFacets;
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

export const recipes: DemoRecipe[] = [
  {
    id: "pho-bo",
    lang: "vi",
    slugs: { fr: "pho-bo" },
    title: "Phở bò",
    subtitle: "Soupe de bœuf, bouillon d'épices du petit matin",
    countryCode: "VN",
    country: "Việt Nam",
    region: "Hanoï",
    ink: "red",
    stampShape: "round",
    time: "3 h 30",
    tags: [{ label: "Réconfort", icon: tagSign("occasion:comfort") }],
    sketch: "bol de phở fumant",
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
    id: "bun-cha",
    lang: "vi",
    slugs: { fr: "bun-cha" },
    title: "Bún chả",
    subtitle: "Porc grillé au charbon, vermicelles, herbes fraîches",
    countryCode: "VN",
    country: "Việt Nam",
    region: "Hanoï",
    ink: "blue",
    stampShape: "rect",
    time: "40 min",
    tags: [{ label: "Facile", ink: "green", icon: tagSign("ease") }],
    sketch: "brochettes sur braises",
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
    slugs: { fr: "mole-poblano" },
    title: "Mole poblano",
    subtitle: "Dinde mijotée, sauce cacao et piments séchés",
    countryCode: "MX",
    country: "Mexique",
    region: "Puebla",
    ink: "purple",
    stampShape: "octagon",
    time: "2 h",
    tags: [{ label: "Épicé", ink: "red", icon: tagSign("heat") }],
    sketch: "marmite de mole",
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
    slugs: { fr: "tajine-mrouzia" },
    title: "Tajine mrouzia",
    native: "المروزية",
    nativeLang: "ar",
    subtitle: "Agneau confit au miel, raisins et ras el-hanout",
    countryCode: "MA",
    country: "Maroc",
    region: "Fès",
    ink: "green",
    stampShape: "oval",
    time: "2 h 30",
    tags: [{ label: "Mijoté", icon: tagSign("cooking:simmered") }],
    sketch: "tajine en terre cuite",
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
    slugs: { fr: "moussaka" },
    title: "Moussaka",
    native: "Μουσακάς",
    nativeLang: "el",
    subtitle: "Aubergines, agneau, béchamel dorée",
    countryCode: "GR",
    country: "Grèce",
    region: "Náxos",
    ink: "blue",
    stampShape: "diamond",
    time: "1 h 30",
    tags: [{ label: "Au four", icon: tagSign("cooking:baked") }],
    sketch: "plat gratiné",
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
    slugs: { fr: "ceviche-clasico" },
    title: "Ceviche clásico",
    subtitle: "Poisson cru au citron vert, leche de tigre",
    countryCode: "PE",
    country: "Pérou",
    region: "Lima",
    ink: "red",
    stampShape: "rect",
    time: "30 min",
    tags: [
      { label: "Sans gluten", ink: "green", icon: tagSign("diet:no-gluten") },
      { label: "Cru", icon: tagSign("cooking:raw") },
    ],
    sketch: "ceviche et maïs",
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
    slugs: { fr: "recaito" },
    title: "Recaíto",
    subtitle:
      "Pâte verte crue de culantro, ail, oignon et ají dulce, la base de la cuisine portoricaine",
    countryCode: "PR",
    country: "Porto Rico",
    region: "San Juan",
    ink: "green",
    stampShape: "oval",
    time: "15 min",
    tags: [{ label: "Cru", ink: "green", icon: tagSign("cooking:raw") }],
    sketch: "bocal de recaíto vert",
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
    slugs: { fr: "sauce-chadon-beni" },
    title: "Sauce chadon béni",
    subtitle: "Sauce verte crue au culantro, à l'ail et au piment, versée sur les doubles",
    countryCode: "TT",
    country: "Trinité-et-Tobago",
    region: "Port-d'Espagne",
    ink: "teal",
    stampShape: "diamond",
    time: "10 min",
    tags: [
      { label: "Cru", ink: "green", icon: tagSign("cooking:raw") },
      { label: "Épicé", ink: "red", icon: tagSign("heat") },
    ],
    sketch: "doubles nappés de sauce verte",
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
    slugs: { fr: "larb-kai" },
    title: "Larb kai",
    native: "ລາບໄກ່",
    nativeLang: "lo",
    subtitle: "Poulet haché au riz grillé, à la menthe et au citron vert, servi avec le riz gluant",
    countryCode: "LA",
    country: "Laos",
    region: "Luang Prabang",
    ink: "rust",
    stampShape: "round",
    time: "40 min",
    tags: [{ label: "Facile", ink: "green", icon: tagSign("ease") }],
    sketch: "larb et panier de riz gluant",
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
    slugs: { fr: "som-tam" },
    title: "Som tam",
    native: "ส้มตำ",
    nativeLang: "th",
    subtitle: "Salade de papaye verte pilée au mortier, piment, citron vert et sauce de poisson",
    countryCode: "TH",
    country: "Thaïlande",
    region: "Isan",
    ink: "purple",
    stampShape: "rect",
    time: "20 min",
    tags: [
      { label: "Épicé", ink: "red", icon: tagSign("heat") },
      { label: "Cru", icon: tagSign("cooking:raw") },
    ],
    sketch: "mortier de terre et papaye râpée",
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
    slugs: { fr: "dam-toi" },
    title: "Dấm tỏi",
    subtitle: "Vinaigre de riz à l'ail et au piment, celui des tables de phở à Hanoï",
    countryCode: "VN",
    country: "Việt Nam",
    region: "Hanoï",
    ink: "teal",
    stampShape: "oval",
    time: "10 min",
    tags: [{ label: "Condiment", icon: tagSign("course:preparation") }],
    sketch: "bocal d'ail au vinaigre",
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
    slugs: { fr: "bibimbap" },
    title: "Bibimbap",
    native: "비빔밥",
    nativeLang: "ko",
    subtitle: "Riz, légumes sautés un à un, bœuf mariné et œuf au plat",
    countryCode: "KR",
    country: "Corée du Sud",
    ink: "red",
    stampShape: "round",
    time: "1 h",
    tags: [],
    sketch: "bol de pierre",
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
    slugs: { fr: "dal-tadka" },
    title: "Dal tadka",
    native: "दाल तड़का",
    nativeLang: "hi",
    subtitle: "Lentilles corail, beurre clarifié crépitant d’épices",
    countryCode: "IN",
    country: "Inde",
    region: "Pendjab",
    ink: "rust",
    stampShape: "rect",
    time: "45 min",
    tags: [],
    sketch: "bol de dal",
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
    slugs: { fr: "chakchouka" },
    title: "Chakchouka",
    native: "شكشوكة",
    nativeLang: "ar",
    subtitle: "Œufs pochés dans une sauce de tomates et de poivrons",
    countryCode: "TN",
    country: "Tunisie",
    region: "Tunis",
    ink: "red",
    stampShape: "oval",
    time: "35 min",
    tags: [],
    sketch: "poêle et œufs",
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
    slugs: { fr: "empanadas-saltenas" },
    title: "Empanadas salteñas",
    subtitle: "Chaussons de bœuf au cumin, cuits au four",
    countryCode: "AR",
    country: "Argentine",
    region: "Salta",
    ink: "blue",
    stampShape: "hex",
    time: "1 h 30",
    tags: [],
    sketch: "chaussons dorés",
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
    slugs: { fr: "feijoada" },
    title: "Feijoada",
    subtitle: "Haricots noirs mijotés avec les morceaux du cochon",
    countryCode: "BR",
    country: "Brésil",
    region: "Rio de Janeiro",
    ink: "black",
    stampShape: "diamond",
    time: "3 h",
    tags: [],
    sketch: "marmite de haricots",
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
    slugs: { fr: "pastel-de-nata" },
    title: "Pastel de nata",
    subtitle: "Flan à la crème dans sa pâte feuilletée, brûlé au four",
    countryCode: "PT",
    country: "Portugal",
    region: "Lisbonne",
    ink: "sepia",
    stampShape: "octagon",
    time: "1 h 15",
    tags: [],
    sketch: "tartelettes caramélisées",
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
    slugs: { fr: "cacio-e-pepe" },
    title: "Cacio e pepe",
    subtitle: "Spaghetti, pecorino et poivre noir, rien d'autre",
    countryCode: "IT",
    country: "Italie",
    region: "Rome",
    ink: "black",
    stampShape: "trapezoid",
    time: "20 min",
    tags: [],
    sketch: "assiette de spaghetti",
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
    slugs: { fr: "gaspacho" },
    title: "Gaspacho",
    native: "Gazpacho",
    nativeLang: "es",
    subtitle: "Soupe froide de tomates, poivron et concombre",
    countryCode: "ES",
    country: "Espagne",
    region: "Andalousie",
    ink: "red",
    stampShape: "postage",
    time: "20 min",
    tags: [],
    sketch: "verres de soupe froide",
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
    slugs: { fr: "shoyu-ramen" },
    title: "Shōyu rāmen",
    native: "醤油ラーメン",
    nativeLang: "ja",
    subtitle: "Bouillon de porc et de poulet, nouilles, œuf mariné",
    countryCode: "JP",
    country: "Japon",
    region: "Tokyo",
    ink: "bordeaux",
    stampShape: "banner",
    time: "5 h",
    tags: [],
    sketch: "bol de ramen",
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
    slugs: { fr: "mapo-tofu" },
    title: "Mapo tofu",
    native: "麻婆豆腐",
    nativeLang: "zh",
    subtitle: "Tofu soyeux, porc haché, piment et poivre du Sichuan",
    countryCode: "CN",
    country: "Chine",
    region: "Sichuan",
    ink: "red",
    stampShape: "triangle",
    time: "30 min",
    tags: [],
    sketch: "wok rouge",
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
    slugs: { fr: "riz-jollof" },
    title: "Riz jollof",
    subtitle: "Riz cuit dans une sauce de tomates et de piments",
    countryCode: "NG",
    country: "Nigeria",
    ink: "rust",
    stampShape: "round",
    time: "1 h 10",
    tags: [],
    sketch: "marmite de riz rouge",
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
    slugs: { fr: "doro-wat" },
    title: "Doro wat",
    native: "ዶሮ ወጥ",
    nativeLang: "am",
    subtitle: "Poulet mijoté au berbéré, œufs durs, injera",
    countryCode: "ET",
    country: "Éthiopie",
    region: "Addis-Abeba",
    ink: "bordeaux",
    stampShape: "rect",
    time: "2 h 30",
    tags: [],
    sketch: "injera et ragoût",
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
    slugs: { fr: "pao-de-queijo" },
    title: "Pão de queijo",
    subtitle: "Petits pains au fromage, à la fécule de manioc",
    countryCode: "BR",
    country: "Brésil",
    region: "Minas Gerais",
    ink: "green",
    stampShape: "oval",
    time: "40 min",
    tags: [],
    sketch: "panier de petits pains",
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
    slugs: { fr: "tacos-al-pastor" },
    title: "Tacos al pastor",
    subtitle: "Porc mariné aux piments et à l'ananas, sur tortillas de maïs",
    countryCode: "MX",
    country: "Mexique",
    region: "Mexico",
    ink: "purple",
    stampShape: "hex",
    time: "4 h",
    tags: [],
    sketch: "tacos et ananas",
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
    slugs: { fr: "houmous" },
    title: "Houmous",
    native: "حمص بطحينة",
    nativeLang: "ar",
    subtitle: "Purée de pois chiches au tahini, citron et ail",
    countryCode: "LB",
    country: "Liban",
    ink: "sepia",
    stampShape: "diamond",
    time: "15 min",
    tags: [],
    sketch: "assiette de houmous",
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
    slugs: { fr: "harira" },
    title: "Harira",
    native: "الحريرة",
    nativeLang: "ar",
    subtitle: "Soupe de tomates, lentilles et pois chiches qui rompt le jeûne",
    countryCode: "MA",
    country: "Maroc",
    region: "Marrakech",
    ink: "green",
    stampShape: "octagon",
    time: "1 h 30",
    tags: [],
    sketch: "bol de harira",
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
    slugs: { fr: "tom-kha-kai" },
    title: "Tom kha kai",
    native: "ต้มข่าไก่",
    nativeLang: "th",
    subtitle: "Soupe de poulet au lait de coco et au galanga",
    countryCode: "TH",
    country: "Thaïlande",
    region: "Bangkok",
    ink: "teal",
    stampShape: "trapezoid",
    time: "35 min",
    tags: [],
    sketch: "bol de soupe au coco",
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
    slugs: { fr: "bacalhau-a-bras" },
    title: "Bacalhau à Brás",
    subtitle: "Morue effilochée, pommes paille et œufs brouillés",
    countryCode: "PT",
    country: "Portugal",
    region: "Lisbonne",
    ink: "blue",
    stampShape: "postage",
    time: "1 jour",
    tags: [],
    sketch: "poêlée dorée",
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
    slugs: { fr: "gambas-al-ajillo" },
    title: "Gambas al ajillo",
    subtitle: "Crevettes à l'ail et au piment, dans l'huile qui grésille",
    countryCode: "ES",
    country: "Espagne",
    region: "Madrid",
    ink: "rust",
    stampShape: "banner",
    time: "15 min",
    tags: [],
    sketch: "cassolette fumante",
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
    slugs: { fr: "kimchi" },
    title: "Kimchi",
    native: "김치",
    nativeLang: "ko",
    subtitle: "Chou napa lacto-fermenté au piment, à l'ail et au gingembre",
    countryCode: "KR",
    country: "Corée du Sud",
    region: "Séoul",
    ink: "red",
    stampShape: "triangle",
    time: "3 jours",
    tags: [],
    sketch: "grand bocal",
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
    slugs: { fr: "aam-lassi" },
    title: "Aam lassi",
    native: "आम लस्सी",
    nativeLang: "hi",
    subtitle: "Lassi à la mangue et à la cardamome",
    countryCode: "IN",
    country: "Inde",
    ink: "rust",
    stampShape: "round",
    time: "5 min",
    tags: [],
    sketch: "grand verre",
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
    slugs: { fr: "ichigo-daifuku" },
    title: "Ichigo daifuku",
    native: "いちご大福",
    nativeLang: "ja",
    subtitle: "Fraise entière dans une pâte de riz gluant et de haricots rouges",
    countryCode: "JP",
    country: "Japon",
    region: "Kyoto",
    ink: "purple",
    stampShape: "rect",
    time: "1 h",
    tags: [],
    sketch: "trois daifuku",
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
    slugs: { fr: "chili-con-carne" },
    title: "Chili con carne",
    subtitle: "Bœuf mijoté aux piments séchés et aux haricots rouges",
    countryCode: "US",
    country: "États-Unis",
    region: "Texas",
    ink: "bordeaux",
    stampShape: "oval",
    time: "2 h 30",
    tags: [],
    sketch: "cocotte de chili",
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
  mango: { name: "mangue", aisle: "produce" },
  yogurt: { name: "yaourt nature", aisle: "dairy" },
  "green-cardamom": { name: "cardamome verte", aisle: "spices" },
  "glutinous-rice-flour": { name: "farine de riz gluant", aisle: "world", zone: "east-asia" },
  "red-bean-paste": { name: "pâte de haricots rouges", aisle: "world", zone: "east-asia" },
  strawberry: { name: "fraise", aisle: "produce" },
  "kidney-bean": { name: "haricot rouge", aisle: "canned" },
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

export const ingredientGroups: IngredientGroup[] = [
  {
    id: "broth",
    title: "Pour le bouillon",
    note: "À lancer la veille — il ne doit jamais bouillir, seulement frémir.",
    items: [
      { ref: "marrow-bone", qty: 1500, unit: "g" },
      { ref: "beef-short-rib", qty: 800, unit: "g" },
      { ref: "water", qty: 2000, unit: "ml" },
      { ref: "onion", qty: 2, prep: "à griller à sec" },
      { ref: "ginger", qty: 60, unit: "g", prep: "coupé en deux" },
      { ref: "star-anise", qty: 3 },
      { ref: "cinnamon-stick", qty: 1 },
      { ref: "black-cardamom", qty: 1, prep: "écrasée" },
      {
        ref: "fish-sauce",
        qty: 3,
        unit: "tbsp",
        alternatives: [{ ref: "soy-sauce", note: "sans poisson" }],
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
      { ref: "scallion", qty: 4, prep: "émincées" },
    ],
  },
  {
    id: "garnishes",
    title: "Pour le service",
    note: "Tout arrive cru sur la table, chacun compose son bol.",
    items: [
      { ref: "cilantro", qty: 0.5, unit: "bunch" },
      { ref: "thai-basil", qty: 0.5, unit: "bunch" },
      { ref: "culantro", qty: 0.5, unit: "bunch", optional: true },
      { ref: "bean-sprouts", qty: 150, unit: "g" },
      { ref: "lime", qty: 2, prep: "en quartiers" },
      { ref: "garlic-vinegar", qty: 2, unit: "tbsp", optional: true },
      {
        ref: "birds-eye-chili",
        qty: 2,
        optional: true,
        alternatives: [{ ref: "cayenne-pepper", qty: 0.5, unit: "tsp", note: "plus fort" }],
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

/**
 * The phở's steps. A body may cite what has a sheet or a recipe as « [[ref|texte]] » — a
 * pantry ref, a utensil or gesture id — and the page turns the mark into a preview (`peeks.tsx`).
 */
export const steps: Array<RecipeStep & { body: string }> = [
  {
    title: "Le bouillon",
    body: "Fais [[dry-toast|griller à sec]] oignons et gingembre coupés en deux, jusqu'à ce qu'ils noircissent légèrement. Ajoute-les à l'eau avec les os, [[star-anise|l'anis étoilé]], [[cinnamon-stick|la cannelle]] et [[black-cardamom|la cardamome noire]]. Trois heures de [[simmer|frémissement]], pas une ébullition.",
  },
  {
    title: "L'écume",
    body: "[[skim|Écume]] régulièrement : un bouillon de phở se juge à sa clarté. Sale au [[fish-sauce|nuoc-mâm]] en fin de cuisson seulement.",
  },
  {
    title: "Les nouilles",
    body: "Trente secondes dans l'eau bouillante pour [[blanch|blanchir]] les bánh phở, pas plus, une portion à la fois dans le [[noodle-basket|vợt trụng]]. Égoutte et répartis dans les bols chauds.",
  },
  {
    title: "Le dressage",
    body: "Tranches de bœuf cru [[slice-against-grain|taillées contre le fil]], posées sur les nouilles — le bouillon brûlant les saisit. [[scallion|Ciboule]] [[slice-thin|émincée]], [[cilantro|coriandre]], citron vert, un filet de [[garlic-vinegar|dấm tỏi]] si tu en as, et sers sans attendre.",
  },
];

/** The journal's tip for the phở, written once: on the recipe page and on its step in the cooking mode. */
export const carnetTip = "Ajoute l'anis étoilé en fin de cuisson, jamais avant — il devient amer.";

/** A cut the cooking mode draws life size, by its gesture's id. */
export interface CookCut {
  /** The gesture's sheet (`techniqueSheets`) */
  technique: string;
  /** What it is done to, in the step's words (« le bœuf », « la ciboule ») */
  what: string;
  gauge: Pick<CutGaugeProps, "shape" | "section" | "length" | "thickness" | "angle">;
}

/**
 * What the cooking mode adds to a step, index for index with `steps`: its timer (a structured
 * duration, never read out of the text), what it uses (pantry refs, scaled from the selection
 * the cook made on the recipe page), the journal's tip when it belongs to that step, and the
 * cuts it asks for, drawn life size.
 */
export interface CookStep {
  timer?: { seconds: number; label: string };
  uses: string[];
  tip?: string;
  cuts?: CookCut[];
}

/** The two slices of the phở, as a gauge draws them: a plate of the slice's face and thickness. */
export const phoCuts: Record<string, CookCut> = {
  "slice-against-grain": {
    technique: "slice-against-grain",
    what: "le bœuf",
    gauge: { shape: "plate", section: 40, thickness: [1, 2] },
  },
  "slice-thin": {
    technique: "slice-thin",
    what: "la ciboule",
    gauge: { shape: "plate", section: 10, thickness: [2, 3] },
  },
};

/** The lines of the ingredient list whose `prep` is a cut: the mise en place shows its gauge. */
export const prepCuts: Record<string, string> = {
  "beef-shank": "slice-against-grain",
  scallion: "slice-thin",
};

export const cookSteps: CookStep[] = [
  {
    timer: { seconds: 3 * 3600, label: "3 h" },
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
    tip: carnetTip,
  },
  { uses: ["fish-sauce", "soy-sauce"] },
  { timer: { seconds: 30, label: "30 s" }, uses: ["banh-pho-noodles"] },
  {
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
      "cayenne-pepper",
      "hoisin-sauce",
      "sriracha",
    ],
    cuts: [phoCuts["slice-against-grain"], phoCuts["slice-thin"]],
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

/** Where the regions the recipes name lie, by `countryCode|region` — the pins of the search's map. */
export const regionCoords: Record<string, { lat: number; lon: number }> = {
  "VN|Hanoï": { lat: 21.03, lon: 105.85 },
  "MX|Puebla": { lat: 19.04, lon: -98.2 },
  "MX|Mexico": { lat: 19.43, lon: -99.13 },
  "MA|Fès": { lat: 34.03, lon: -5 },
  "MA|Marrakech": { lat: 31.63, lon: -8 },
  "GR|Náxos": { lat: 37.1, lon: 25.4 },
  "PE|Lima": { lat: -12.05, lon: -77.04 },
  "PR|San Juan": { lat: 18.47, lon: -66.1 },
  "TT|Port-d'Espagne": { lat: 10.66, lon: -61.5 },
  "LA|Luang Prabang": { lat: 19.89, lon: 102.13 },
  "TH|Isan": { lat: 16.43, lon: 102.83 },
  "TH|Bangkok": { lat: 13.75, lon: 100.5 },
  "KR|Séoul": { lat: 37.57, lon: 126.98 },
  "IN|Pendjab": { lat: 31.63, lon: 74.87 },
  "TN|Tunis": { lat: 36.8, lon: 10.18 },
  "AR|Salta": { lat: -24.78, lon: -65.41 },
  "BR|Rio de Janeiro": { lat: -22.9, lon: -43.2 },
  "BR|Minas Gerais": { lat: -19.92, lon: -43.94 },
  "PT|Lisbonne": { lat: 38.72, lon: -9.14 },
  "IT|Rome": { lat: 41.9, lon: 12.5 },
  "ES|Andalousie": { lat: 37.39, lon: -5.98 },
  "ES|Madrid": { lat: 40.42, lon: -3.7 },
  "JP|Tokyo": { lat: 35.68, lon: 139.69 },
  "JP|Kyoto": { lat: 35.01, lon: 135.77 },
  "CN|Sichuan": { lat: 30.66, lon: 104.07 },
  "ET|Addis-Abeba": { lat: 9.03, lon: 38.74 },
  "US|Texas": { lat: 30.27, lon: -97.74 },
};
