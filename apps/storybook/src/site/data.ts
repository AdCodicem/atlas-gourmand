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
} from "@atlas-gourmand/ui";

export interface DemoRecipe {
  /** Canonical English id — every reference (stamps, basket, map) goes through it; never displayed */
  id: string;
  /**
   * The recipe's URL slug, per language: the address stays in the reader's language
   * while the id stays put. French only for now; a new language only adds a key.
   */
  slugs: { fr: string };
  title: string;
  /** BCP 47 language of the title when it isn't French (« vi » for Phở bò) */
  lang?: string;
  subtitle: string;
  /** ISO 3166-1 alpha-2 code — the country's identity */
  countryCode: string;
  /** Country as the journal writes it */
  country: string;
  region: string;
  ink: StampInk;
  stampShape: StampShape;
  time: string;
  tags: Array<{ label: string; ink?: TagInk }>;
  sketch: string;
}

export interface DemoCountry {
  countryCode: string;
  country: string;
  continent: string;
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
    tags: [{ label: "Réconfort" }],
    sketch: "bol de phở fumant",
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
    tags: [{ label: "Facile", ink: "green" }],
    sketch: "brochettes sur braises",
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
    tags: [{ label: "Épicé", ink: "red" }],
    sketch: "marmite de mole",
  },
  {
    id: "mrouzia-tagine",
    slugs: { fr: "tajine-mrouzia" },
    title: "Tajine mrouzia",
    subtitle: "Agneau confit au miel, raisins et ras el-hanout",
    countryCode: "MA",
    country: "Maroc",
    region: "Fès",
    ink: "green",
    stampShape: "oval",
    time: "2 h 30",
    tags: [{ label: "Mijoté" }],
    sketch: "tajine en terre cuite",
  },
  {
    id: "moussaka",
    lang: "el",
    slugs: { fr: "moussaka" },
    title: "Μουσακάς",
    subtitle: "Moussaka : aubergines, agneau, béchamel dorée",
    countryCode: "GR",
    country: "Grèce",
    region: "Náxos",
    ink: "blue",
    stampShape: "diamond",
    time: "1 h 30",
    tags: [{ label: "Au four" }],
    sketch: "plat gratiné",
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
    tags: [{ label: "Sans gluten", ink: "green" }, { label: "Frais" }],
    sketch: "ceviche et maïs",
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
    tags: [{ label: "Cru", ink: "green" }],
    sketch: "bocal de recaíto vert",
  },
  {
    id: "chadon-beni-sauce",
    lang: "en",
    slugs: { fr: "sauce-chadon-beni" },
    title: "Chadon beni sauce",
    subtitle: "Sauce verte crue au culantro, à l'ail et au piment, versée sur les doubles",
    countryCode: "TT",
    country: "Trinité-et-Tobago",
    region: "Port-d'Espagne",
    ink: "teal",
    stampShape: "diamond",
    time: "10 min",
    tags: [
      { label: "Cru", ink: "green" },
      { label: "Épicé", ink: "red" },
    ],
    sketch: "doubles nappés de sauce verte",
  },
  {
    id: "larb-kai",
    lang: "lo",
    slugs: { fr: "larb-kai" },
    title: "Larb kai",
    subtitle: "Poulet haché au riz grillé, à la menthe et au citron vert, servi avec le riz gluant",
    countryCode: "LA",
    country: "Laos",
    region: "Luang Prabang",
    ink: "rust",
    stampShape: "round",
    time: "40 min",
    tags: [{ label: "Facile", ink: "green" }],
    sketch: "larb et panier de riz gluant",
  },
  {
    id: "som-tam",
    lang: "th",
    slugs: { fr: "som-tam" },
    title: "Som tam",
    subtitle: "Salade de papaye verte pilée au mortier, piment, citron vert et sauce de poisson",
    countryCode: "TH",
    country: "Thaïlande",
    region: "Isan",
    ink: "purple",
    stampShape: "rect",
    time: "20 min",
    tags: [{ label: "Épicé", ink: "red" }, { label: "Frais" }],
    sketch: "mortier de terre et papaye râpée",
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
    tags: [{ label: "Condiment" }],
    sketch: "bocal d'ail au vinaigre",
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
    continent: "asia",
  },
  {
    countryCode: "MX",
    country: "Mexique",
    region: "Puebla",
    count: 2,
    ink: "purple",
    shape: "octagon",
    continent: "americas",
  },
  {
    countryCode: "MA",
    country: "Maroc",
    region: "Fès",
    count: 1,
    ink: "green",
    shape: "postage",
    continent: "africa",
  },
  {
    countryCode: "GR",
    country: "Grèce",
    region: "Náxos",
    count: 1,
    ink: "blue",
    shape: "diamond",
    continent: "europe",
  },
  { countryCode: "PE", country: "Pérou", continent: "americas" },
  { countryCode: "JP", country: "Japon", continent: "asia" },
  { countryCode: "TH", country: "Thaïlande", continent: "asia" },
  { countryCode: "LB", country: "Liban", continent: "asia" },
  { countryCode: "ET", country: "Éthiopie", continent: "africa" },
  { countryCode: "IT", country: "Italie", continent: "europe" },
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
