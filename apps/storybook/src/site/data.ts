import type {
  IngredientGroup,
  MapInk,
  RecipeStep,
  StampInk,
  StampShape,
  TagInk,
} from "@atlas-gourmand/ui";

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
}

/** Une recette tamponnée dans le carnet : la recette, et le jour où elle a été faite. */
export interface CookedStamp {
  id: string;
  /** Date écrite comme dans le carnet : « 4 septembre 2026 » */
  date: string;
}

const DATE_FR = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** La date du jour, telle qu’on l’écrit à la main dans le carnet. */
export function stampDate(d = new Date()): string {
  return DATE_FR.format(d);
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

export const ingredientGroups: IngredientGroup[] = [
  {
    title: "Pour le bouillon",
    note: "À lancer la veille — il ne doit jamais bouillir, seulement frémir.",
    items: [
      { name: "os à moelle", qty: 1500, unit: "g" },
      { name: "plat de côte de bœuf", qty: 800, unit: "g" },
      { name: "eau", qty: 2000, unit: "ml" },
      { name: "oignon", qty: 2, unit: "oignon" },
      { name: "gingembre frais", qty: 60, unit: "g" },
      { name: "anis étoilé", qty: 3, unit: "pièce" },
      { name: "bâton de cannelle", qty: 1, unit: "bâton" },
      {
        name: "nuoc-mâm",
        qty: 3,
        unit: "c. à s.",
        alternatives: [{ name: "sauce soja claire", note: "sans poisson" }],
      },
    ],
  },
  {
    title: "Pour les bols",
    items: [
      { name: "nouilles de riz bánh phở", qty: 400, unit: "g" },
      { name: "gîte de bœuf à trancher fin", qty: 300, unit: "g" },
      { name: "œufs (pour le bò tái)", qty: 1.33, unit: "œuf" },
    ],
  },
  {
    title: "Pour le service",
    note: "Tout arrive cru sur la table, chacun compose son bol.",
    items: [
      { name: "coriandre & basilic thaï", qty: 1, unit: "botte" },
      { name: "germes de soja", qty: 150, unit: "g" },
      { name: "citron vert", qty: 2, unit: "citron" },
      {
        name: "piment oiseau",
        qty: 2,
        unit: "pièce",
        optional: true,
        alternatives: [{ name: "piment de Cayenne", qty: 0.5, unit: "c. à c.", note: "plus fort" }],
      },
    ],
  },
  {
    title: "Pour la sauce piquante",
    note: "Les puristes de Hanoï s'en passent — c'est une habitude du Sud.",
    optional: true,
    items: [
      { name: "sauce hoisin", qty: 2, unit: "c. à s." },
      { name: "sriracha", qty: 1, unit: "c. à s." },
    ],
  },
];

export const steps: RecipeStep[] = [
  {
    title: "Le bouillon",
    body: "Fais griller à sec oignons et gingembre coupés en deux, jusqu'à ce qu'ils noircissent légèrement. Ajoute-les à l'eau avec les os, l'anis et la cannelle. Trois heures de frémissement, pas une ébullition.",
  },
  {
    title: "L'écume",
    body: "Écume régulièrement : un bouillon de phở se juge à sa clarté. Sale au nuoc-mâm en fin de cuisson seulement.",
  },
  {
    title: "Les nouilles",
    body: "Trente secondes dans l'eau chaude pour les bánh phở, pas plus. Égoutte et répartis dans les bols chauds.",
  },
  {
    title: "Le dressage",
    body: "Tranches de bœuf cru posées sur les nouilles — le bouillon brûlant les saisit. Herbes, citron vert, et sers sans attendre.",
  },
];

export const countries: DemoCountry[] = [
  {
    country: "Việt Nam",
    region: "Hanoï",
    count: 4,
    ink: "red",
    shape: "round",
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

/**
 * Les recettes du carnet, situées. Coordonnées réelles des villes : c'est ce
 * qui fait qu'une épingle tombe au bon endroit sur la mappemonde, et que le
 * Waypoint d'une page recette dit vrai.
 */
export interface DemoPlace {
  id: string;
  label: string;
  lat: number;
  lon: number;
  country: string;
  region: string;
  ink?: MapInk;
  /** Recette mise en avant : la pince tient sa vignette sur la carte */
  photo?: boolean;
}

export const places: DemoPlace[] = [
  {
    id: "pho",
    label: "Phở bò",
    lat: 21.03,
    lon: 105.85,
    country: "Việt Nam",
    region: "Hanoï",
    ink: "red",
    photo: true,
  },
  {
    id: "buncha",
    label: "Bún chả",
    lat: 21.02,
    lon: 105.84,
    country: "Việt Nam",
    region: "Hanoï",
    ink: "blue",
  },
  {
    id: "banhmi",
    label: "Bánh mì",
    lat: 10.78,
    lon: 106.7,
    country: "Việt Nam",
    region: "Hồ Chí Minh-Ville",
    ink: "rust",
  },
  {
    id: "mole",
    label: "Mole poblano",
    lat: 19.04,
    lon: -98.2,
    country: "Mexique",
    region: "Puebla",
    ink: "purple",
    photo: true,
  },
  {
    id: "pibil",
    label: "Cochinita pibil",
    lat: 20.97,
    lon: -89.62,
    country: "Mexique",
    region: "Mérida",
    ink: "rust",
  },
  {
    id: "tajine",
    label: "Tajine mrouzia",
    lat: 34.03,
    lon: -5.0,
    country: "Maroc",
    region: "Fès",
    ink: "green",
  },
  {
    id: "moussaka",
    label: "Μουσακάς",
    lat: 37.1,
    lon: 25.53,
    country: "Grèce",
    region: "Náxos",
    ink: "blue",
  },
  {
    id: "horiatiki",
    label: "Χωριάτικη",
    lat: 37.98,
    lon: 23.73,
    country: "Grèce",
    region: "Athènes",
    ink: "teal",
  },
  {
    id: "ceviche",
    label: "Ceviche clásico",
    lat: -12.05,
    lon: -77.04,
    country: "Pérou",
    region: "Lima",
    ink: "red",
  },
  {
    id: "ramen",
    label: "豚骨ラーメン",
    lat: 33.59,
    lon: 130.4,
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
    country: "Japon",
    region: "Osaka",
    ink: "sepia",
  },
  {
    id: "somtam",
    label: "ส้มตำ",
    lat: 13.75,
    lon: 100.5,
    country: "Thaïlande",
    region: "Bangkok",
    ink: "green",
  },
  {
    id: "manakish",
    label: "مناقيش",
    lat: 33.89,
    lon: 35.5,
    country: "Liban",
    region: "Beyrouth",
    ink: "teal",
  },
  {
    id: "dorowat",
    label: "ዶሮ ወጥ",
    lat: 9.03,
    lon: 38.74,
    country: "Éthiopie",
    region: "Addis-Abeba",
    ink: "bordeaux",
  },
  {
    id: "caciopepe",
    label: "Cacio e pepe",
    lat: 41.9,
    lon: 12.5,
    country: "Italie",
    region: "Rome",
    ink: "sepia",
  },
  {
    id: "ragu",
    label: "Ragù alla bolognese",
    lat: 44.49,
    lon: 11.34,
    country: "Italie",
    region: "Bologne",
    ink: "bordeaux",
  },
  {
    id: "feijoada",
    label: "Feijoada",
    lat: -12.97,
    lon: -38.5,
    country: "Brésil",
    region: "Salvador",
    ink: "black",
  },
  {
    id: "bobotie",
    label: "Bobotie",
    lat: -33.92,
    lon: 18.42,
    country: "Afrique du Sud",
    region: "Le Cap",
    ink: "rust",
  },
  {
    id: "khinkali",
    label: "ხინკალი",
    lat: 41.72,
    lon: 44.79,
    country: "Géorgie",
    region: "Tbilissi",
    ink: "purple",
  },
  {
    id: "hangi",
    label: "Hāngī",
    lat: -38.14,
    lon: 176.25,
    country: "Nouvelle-Zélande",
    region: "Rotorua",
    ink: "green",
    photo: true,
  },
];
