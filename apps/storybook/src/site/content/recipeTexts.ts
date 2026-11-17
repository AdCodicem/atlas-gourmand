import type { DemoRecipe, RecipeStructure } from "../data";

/**
 * A recipe card's words in one language. The rest of the card — its id, slugs, country code,
 * stamp, facets — is structure (`recipeStructures`), the same in every language.
 */
export interface RecipeCardText {
  /**
   * The dish's name: its name in this language when the language has one (« Moussaka », "Hummus"),
   * otherwise its own, in Latin letters with its diacritics (« Phở bò », « Bibimbap »)
   */
  title: string;
  subtitle: string;
  /** The country as the journal writes it in this language (« Việt Nam », « Maroc », "Morocco") */
  country: string;
  /** Where in the country — none when the dish belongs to the whole country */
  region?: string;
  /** The time it takes, as the card writes it (« 3 h 30 ») */
  time: string;
  /** The placeholder's words while the card has no photo */
  sketch: string;
  /** Each tag's word, in the order of the card's tags */
  tags: string[];
}

/** Every card's words in one language, by recipe id. */
export type RecipeTexts = Record<string, RecipeCardText>;

/**
 * A dish photo's words in one language: what it shows, for its `alt` — written for a reader who
 * can't see it, never the dish's name again. The file and its size are structure (`site/seo.tsx`).
 */
export interface RecipePhotoText {
  alt: string;
}

/** The dish photos' words in one language, by recipe id — only the recipes that have one. */
export type RecipePhotoTexts = Record<string, RecipePhotoText>;

/** The cards in a language: the structure dressed in its words. */
export function dressRecipes(structures: RecipeStructure[], texts: RecipeTexts): DemoRecipe[] {
  return structures.map((r) => {
    const t = texts[r.id];
    if (!t) throw new Error(`No words for the recipe "${r.id}"`);
    const { tags, ...words } = t;
    if (tags.length !== r.tags.length)
      throw new Error(`The recipe "${r.id}" has ${r.tags.length} tags`);
    const card = { ...r, ...words, tags: r.tags.map((tag, i) => ({ ...tag, label: tags[i] })) };
    // A spelling of its own under a name of this language (« Gazpacho » under « Gaspacho ») says
    // nothing more once this language writes the dish the same way (English "Gazpacho").
    if (card.native === card.title) {
      delete card.native;
      delete card.nativeLang;
    }
    return card;
  });
}
