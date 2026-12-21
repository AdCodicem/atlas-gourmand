import type { ImageSource, Lang, StampInk } from "@atlas-gourmand/ui";
import type { GestureFamily, LabelFacts, LabelFamily, LabelId, LabelShape } from "../labels";
import { countryZone, recipeStructures, ZONE_CONTINENT } from "./data";
import { recipePageStructures } from "./recipePages";
import { ingredientSheetStructures } from "./encyclopedia/ingredients";
import { techniqueSheetStructures } from "./encyclopedia/techniques";
import { responsiveImage } from "./responsiveImage";

/*
 * The luggage labels of « Tes étiquettes », as the content holds them: each one's cut, ink, family,
 * slugs (its public page's address), the brief its picture is drawn from and, once drawn, the
 * picture (`assets/labels/`). Their words — name, condition, what was done, the public page's lede,
 * a secret one's hint — are one text module per language (`<lang>/labels.ts`, `labelTexts.ts`).
 * Their rules are code (`labelStates`, `@atlas-gourmand/site`), which reads the facts written here
 * (`labelFacts()`), never the content itself.
 */

export interface LabelStructure {
  id: LabelId;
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

export const labelStructures: readonly LabelStructure[] = [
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

/**
 * The gestures a recipe asks for, by family: its page's « Les gestes », and every gesture sheet
 * that names it in « Dans le carnet ».
 */
export function recipeGestures(id: string): GestureFamily[] {
  const ids = new Set<string>();
  const page = recipePageStructures[id] as { techniques?: Array<{ id: string }> } | undefined;
  for (const t of page?.techniques ?? []) ids.add(t.id);
  for (const t of techniqueSheetStructures) if (t.recipes.some((r) => r.id === id)) ids.add(t.id);
  const families = new Set<GestureFamily>();
  for (const t of techniqueSheetStructures) if (ids.has(t.id)) families.add(t.family);
  return [...families];
}

/**
 * What the labels' rules know of the content: each recipe's country, zone, continent, gestures and
 * mother, and the ingredients whose sheet is a plant's. `published` keeps the recipes to those the
 * site serves — a stamp of another counts for nothing.
 */
export function labelFacts(published: (id: string) => boolean = () => true): LabelFacts {
  const recipes: LabelFacts["recipes"] = {};
  for (const r of recipeStructures) {
    if (!published(r.id)) continue;
    const zone = countryZone[r.countryCode];
    recipes[r.id] = {
      countryCode: r.countryCode,
      ...(zone && { zone, continent: ZONE_CONTINENT[zone] }),
      gestures: recipeGestures(r.id),
      ...(r.mother && { mother: r.mother }),
    };
  }
  return {
    recipes,
    plants: ingredientSheetStructures.filter((s) => s.botany).map((s) => s.ref),
  };
}
