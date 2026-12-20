import { PSEUDO, pseudoDeep, type Locale } from "@atlas-gourmand/ui";
import { dishSketches as enSketches } from "./en/recipes";
import { dishSketches as frSketches } from "./fr/recipes";
import type { DishSketchTexts } from "./recipeTexts";
import { responsiveImage } from "./responsiveImage";

/*
 * A dish is drawn, never photographed: the journal's sketch of it, in ink with a watercolor wash,
 * made at the table where it was served. One per recipe, shown drawn on the recipe's page itself
 * (no frame, no fastener) and flat on its thumbnails — its cards, its mentions, its family's
 * vignettes, a preparation's preview — and given to the structured data as the recipe's image. The page's one real photo is
 * the old postcard of the place.
 */

/** A dish sketch: its file, its size — so the page keeps its room before it arrives — and what it shows. */
export interface DishSketch {
  src: string;
  width: number;
  height: number;
  /** The smaller widths `finalize` wrote beside it, for the thumbnails */
  srcSet?: string;
  alt: string;
}

/**
 * The dish sketches the demo has, by recipe id: the file (`assets/sketches/dishes/<id>.jpg`,
 * and its smaller widths, made with `/generate-images`, found by `responsiveImage`) and its size. What each one shows is content, in
 * each language (`dishSketches`, `content/<lang>/recipes.ts`). A recipe without one keeps the
 * striped « [croquis : …] » placeholder everywhere, and its structured data go without `image`.
 */
const SKETCH_FILES: Record<string, Omit<DishSketch, "alt">> = {
  "pho-bo": responsiveImage("sketches/dishes/pho-bo.jpg", 1600, 1073),
  "pao-de-queijo": responsiveImage("sketches/dishes/pao-de-queijo.jpg", 1600, 1067),
  "pao-de-queijo-recheado": responsiveImage(
    "sketches/dishes/pao-de-queijo-recheado.jpg",
    1600,
    1067,
  ),
  "laab-moo": responsiveImage("sketches/dishes/laab-moo.jpg", 1600, 1073),
  "laab-kai": responsiveImage("sketches/dishes/laab-kai.jpg", 1600, 1073),
  "laab-ped": responsiveImage("sketches/dishes/laab-ped.jpg", 1600, 1073),
  "laab-pa": responsiveImage("sketches/dishes/laab-pa.jpg", 1600, 1073),
  "laab-tao-hu": responsiveImage("sketches/dishes/laab-tao-hu.jpg", 1600, 1073),
  "laab-ngua": responsiveImage("sketches/dishes/laab-ngua.jpg", 1600, 1073),
  "flamiche-au-maroilles": responsiveImage("sketches/dishes/flamiche-au-maroilles.jpg", 1600, 1073),
};

const SKETCH_TEXTS: Record<Locale, DishSketchTexts> = {
  fr: frSketches,
  en: enSketches,
  [PSEUDO]: pseudoDeep(frSketches),
};

/**
 * A recipe's sketch without its words, for a picture drawn beside the dish's name and decorative
 * there (its family's vignettes) — nothing until it exists.
 */
export const dishSketchFile = (id: string): Omit<DishSketch, "alt"> | undefined => SKETCH_FILES[id];

/** The recipes that have a sketch. */
export const dishSketchIds = (): string[] => Object.keys(SKETCH_FILES);

/** A recipe's dish sketch, described in the reader's language — `undefined` when the demo has none. */
export function dishSketch(id: string, locale: Locale = "fr"): DishSketch | undefined {
  const file = SKETCH_FILES[id];
  if (!file) return undefined;
  const text = SKETCH_TEXTS[locale][id];
  if (!text) throw new Error(`dishSketch: no words for the sketch of « ${id} » in ${locale}`);
  return { ...file, alt: text.alt };
}

/**
 * What a thumbnail takes for a recipe's sketch, in a language: `image` and its alt (`imageAlt` for
 * a card, a mention, a preview) — nothing when the demo has none, so it keeps its placeholder.
 */
export function sketchProps(id: string, locale: Locale): { image?: DishSketch; imageAlt?: string } {
  const sketch = dishSketch(id, locale);
  return sketch ? { image: sketch, imageAlt: sketch.alt } : {};
}
