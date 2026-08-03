import type { Ingredient, StampInk, StampShape, TagInk } from "@atlas-gourmand/ui";

export interface DemoRecipe {
  id: string;
  title: string;
  subtitle: string;
  country: string;
  region: string;
  ink: StampInk;
  stampShape: StampShape;
  time: string;
  tags: Array<{ label: string; ink?: TagInk }>;
  sketch: string;
}

export interface DemoCountry {
  country: string;
  continent: string;
  region?: string;
  count?: number;
  ink?: StampInk;
  shape?: StampShape;
  date?: string;
}

export const recipes: DemoRecipe[] = [
  {
    id: "pho",
    title: "Phở bò",
    subtitle: "Soupe de bœuf, bouillon d'épices du petit matin",
    country: "Việt Nam",
    region: "Hanoï",
    ink: "red",
    stampShape: "round",
    time: "3 h 30",
    tags: [{ label: "Réconfort" }],
    sketch: "bol de phở fumant",
  },
  {
    id: "buncha",
    title: "Bún chả",
    subtitle: "Porc grillé au charbon, vermicelles, herbes fraîches",
    country: "Việt Nam",
    region: "Hanoï",
    ink: "blue",
    stampShape: "rect",
    time: "40 min",
    tags: [{ label: "Facile", ink: "green" }],
    sketch: "brochettes sur braises",
  },
  {
    id: "mole",
    title: "Mole poblano",
    subtitle: "Dinde mijotée, sauce cacao et piments séchés",
    country: "Mexique",
    region: "Puebla",
    ink: "purple",
    stampShape: "octagon",
    time: "2 h",
    tags: [{ label: "Épicé", ink: "red" }],
    sketch: "marmite de mole",
  },
  {
    id: "tajine",
    title: "Tajine mrouzia",
    subtitle: "Agneau confit au miel, raisins et ras el-hanout",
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
    title: "Μουσακάς",
    subtitle: "Moussaka : aubergines, agneau, béchamel dorée",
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
    title: "Ceviche clásico",
    subtitle: "Poisson cru au citron vert, leche de tigre",
    country: "Pérou",
    region: "Lima",
    ink: "red",
    stampShape: "rect",
    time: "30 min",
    tags: [{ label: "Sans gluten", ink: "green" }, { label: "Frais" }],
    sketch: "ceviche et maïs",
  },
];

export const ingredients: Ingredient[] = [
  { name: "nouilles de riz bánh phở", qty: 400, unit: "g" },
  { name: "plat de côte de bœuf", qty: 800, unit: "g" },
  { name: "os à moelle (bouillon)", qty: 1500, unit: "g" },
  { name: "eau", qty: 2000, unit: "ml" },
  { name: "oignon", qty: 2, unit: "oignon" },
  { name: "gingembre frais", qty: 60, unit: "g" },
  { name: "anis étoilé", qty: 3, unit: "pièce" },
  { name: "bâton de cannelle", qty: 1, unit: "bâton" },
  { name: "nuoc-mâm", qty: 3, unit: "c. à s." },
  { name: "œufs (pour le bò tái)", qty: 1.33, unit: "œuf" },
  { name: "coriandre & basilic thaï", qty: 1, unit: "botte" },
];

export const steps: Array<[string, string]> = [
  [
    "Le bouillon",
    "Fais griller à sec oignons et gingembre coupés en deux, jusqu'à ce qu'ils noircissent légèrement. Ajoute-les à l'eau avec les os, l'anis et la cannelle. Trois heures de frémissement, pas une ébullition.",
  ],
  [
    "L'écume",
    "Écume régulièrement : un bouillon de phở se juge à sa clarté. Sale au nuoc-mâm en fin de cuisson seulement.",
  ],
  [
    "Les nouilles",
    "Trente secondes dans l'eau chaude pour les bánh phở, pas plus. Égoutte et répartis dans les bols chauds.",
  ],
  [
    "Le dressage",
    "Tranches de bœuf cru posées sur les nouilles — le bouillon brûlant les saisit. Herbes, citron vert, et sers sans attendre.",
  ],
];

export const countries: DemoCountry[] = [
  {
    country: "Việt Nam",
    region: "Hanoï",
    count: 4,
    ink: "red",
    shape: "round",
    date: "mars 2026",
    continent: "Asie",
  },
  {
    country: "Mexique",
    region: "Puebla",
    count: 2,
    ink: "purple",
    shape: "octagon",
    continent: "Amériques",
  },
  {
    country: "Maroc",
    region: "Fès",
    count: 1,
    ink: "green",
    shape: "postage",
    continent: "Afrique",
  },
  {
    country: "Grèce",
    region: "Náxos",
    count: 1,
    ink: "blue",
    shape: "diamond",
    continent: "Europe",
  },
  { country: "Pérou", continent: "Amériques" },
  { country: "Japon", continent: "Asie" },
  { country: "Thaïlande", continent: "Asie" },
  { country: "Liban", continent: "Asie" },
  { country: "Éthiopie", continent: "Afrique" },
  { country: "Italie", continent: "Europe" },
];
