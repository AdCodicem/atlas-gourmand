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
   * The image's brief, for whoever draws it — never shown. The style is its family's
   * (`/generate-images`, `references/series.md`): `cook` an Art Deco travel poster, `gesture` an Art
   * Nouveau lithograph, `explore` an engraved postage stamp, `shop` a grocery chromolithograph. In
   * full color; never a word, never a sun nor its rays.
   */
  brief: string;
  /**
   * The finished picture, once it exists — `assets/labels/<id>.webp` and its smaller widths, through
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
    brief:
      "A liner leaving port, its bow to the viewer, a plume of smoke, two gulls; a calm banded sky.",
    picture: responsiveImage("labels/first-departure.webp", 800, 800),
  },
  {
    id: "five-ports",
    family: "cook",
    shape: "oval",
    ink: "teal",
    slugs: { fr: "cinq-escales", en: "five-ports" },
    brief: "A propeller plane over five islands linked by a dotted route.",
    picture: responsiveImage("labels/five-ports.webp", 800, 552),
  },
  {
    id: "ten-covers",
    family: "cook",
    shape: "rect",
    ink: "bordeaux",
    slugs: { fr: "dix-couverts", en: "ten-covers" },
    brief: "A long table seen from above, ten plates, a hanging lamp.",
    picture: responsiveImage("labels/ten-covers.webp", 800, 533),
  },
  {
    id: "southeast-asia",
    family: "cook",
    shape: "tall",
    ink: "green",
    slugs: { fr: "tour-d-asie-du-sud-est", en: "southeast-asia-tour" },
    brief: "A junk with ribbed sails between karst peaks, terraced rice fields behind.",
    picture: responsiveImage("labels/southeast-asia.webp", 624, 800),
  },
  {
    id: "whole-family",
    family: "cook",
    shape: "oval",
    ink: "sepia",
    slugs: { fr: "toute-la-famille", en: "the-whole-family" },
    brief: "Four steaming bowls in a row from the largest to the smallest, chopsticks across.",
    picture: responsiveImage("labels/whole-family.webp", 800, 552),
  },
  {
    id: "grand-tour",
    family: "cook",
    shape: "round",
    ink: "black",
    secret: true,
    slugs: { fr: "le-grand-tour", en: "the-grand-tour" },
    brief: "A globe girdled by a ribbon of road; a small ship sails round it.",
    picture: responsiveImage("labels/grand-tour.webp", 800, 800),
  },
  // Gestures
  {
    id: "sharp-blade",
    family: "gesture",
    shape: "rect",
    ink: "blue",
    slugs: { fr: "lame-affutee", en: "sharp-blade" },
    brief: "A chef's knife and a cleaver crossed over a cut carrot, scallion and radish.",
    picture: responsiveImage("labels/sharp-blade.webp", 800, 533),
  },
  {
    id: "golden-pestle",
    family: "gesture",
    shape: "round",
    ink: "rust",
    slugs: { fr: "pilon-d-or", en: "golden-pestle" },
    brief: "A stone mortar and its golden pestle, chiles and garlic around.",
    picture: responsiveImage("labels/golden-pestle.webp", 800, 800),
  },
  {
    id: "patience",
    family: "gesture",
    shape: "tall",
    ink: "purple",
    slugs: { fr: "patience", en: "patience" },
    brief: "A shelf of jars, a crock weighed down by a stone, a crescent moon at the window.",
    picture: responsiveImage("labels/patience.webp", 624, 800),
  },
  {
    id: "light-hand",
    family: "gesture",
    shape: "oval",
    ink: "teal",
    slugs: { fr: "main-legere", en: "light-hand" },
    brief: "A whisk in the golden sauce of a copper bowl; an egg, a lemon and tarragon beside it.",
    picture: responsiveImage("labels/light-hand.webp", 800, 552),
  },
  {
    id: "five-gestures",
    family: "gesture",
    shape: "rect",
    ink: "black",
    secret: true,
    slugs: { fr: "cinq-gestes", en: "five-techniques" },
    brief: "Five hands reaching in, each holding a tool: knife, ladle, whisk, pestle, jar.",
    picture: responsiveImage("labels/five-gestures.webp", 800, 533),
  },
  // Exploring
  {
    id: "bookworm",
    family: "explore",
    shape: "rect",
    ink: "blue",
    slugs: { fr: "rat-de-bibliotheque", en: "bookworm" },
    brief: "An open herbarium of pressed leaves, a magnifying glass on it.",
    picture: responsiveImage("labels/bookworm.webp", 800, 533),
  },
  {
    id: "herbalist",
    family: "explore",
    shape: "round",
    ink: "green",
    slugs: { fr: "herboriste", en: "herbalist" },
    brief: "A bunch of herbs hung head down by its string, in the manner of a botanical plate.",
    picture: responsiveImage("labels/herbalist.webp", 800, 800),
  },
  {
    id: "cartographer",
    family: "explore",
    shape: "oval",
    ink: "sepia",
    slugs: { fr: "cartographe", en: "cartographer" },
    brief: "A compass rose on a folded map of a coast, a dotted route to a pushpin planted in it.",
    picture: responsiveImage("labels/cartographer.webp", 800, 552),
  },
  {
    id: "measure-changer",
    family: "explore",
    shape: "rect",
    ink: "rust",
    slugs: { fr: "changeur-de-mesures", en: "measure-changer" },
    brief: "A pair of scales, a cup on one pan and weights on the other; an oven thermometer.",
    picture: responsiveImage("labels/measure-changer.webp", 800, 533),
  },
  {
    id: "three-tabs",
    family: "explore",
    shape: "tall",
    ink: "black",
    secret: true,
    slugs: { fr: "les-trois-onglets", en: "the-three-tabs" },
    brief: "A card cabinet, three drawers ajar, one per tab: foodstuffs, utensils, a hand at work.",
    picture: responsiveImage("labels/three-tabs.webp", 624, 800),
  },
  // Shopping
  {
    id: "full-basket",
    family: "shop",
    shape: "round",
    ink: "red",
    slugs: { fr: "panier-plein", en: "full-basket" },
    brief: "A wicker market basket overflowing with vegetables and herbs.",
    picture: responsiveImage("labels/full-basket.webp", 800, 800),
  },
  {
    id: "list-done",
    family: "shop",
    shape: "tall",
    ink: "green",
    slugs: { fr: "liste-bouclee", en: "list-done" },
    brief: "A pinned sheet of four vegetables, each ticked, a sharpened pencil across its foot.",
    picture: responsiveImage("labels/list-done.webp", 624, 800),
  },
  {
    id: "your-way",
    family: "shop",
    shape: "rect",
    ink: "purple",
    slugs: { fr: "a-ta-main", en: "your-way" },
    brief: "Store aisles in perspective, hanging signs with no text, a dashed route on the floor.",
    picture: responsiveImage("labels/your-way.webp", 800, 533),
  },
  {
    id: "world-grocery",
    family: "shop",
    shape: "oval",
    ink: "teal",
    slugs: { fr: "epicerie-du-monde", en: "world-grocery" },
    brief: "A shopfront with lanterns, open sacks of spices, jars in the window.",
    picture: responsiveImage("labels/world-grocery.webp", 800, 552),
  },
  {
    id: "made-ahead",
    family: "shop",
    shape: "round",
    ink: "black",
    secret: true,
    slugs: { fr: "prepare-d-avance", en: "made-ahead" },
    brief: "A jar of garlic and chile vinegar, its label left blank.",
    picture: responsiveImage("labels/made-ahead.webp", 800, 800),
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
