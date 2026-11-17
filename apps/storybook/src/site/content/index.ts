import { langOf, PSEUDO, pseudoDeep, type Lang, type Locale } from "@atlas-gourmand/ui";
import { useLocale } from "../../i18n";
import { recipeStructures, type DemoRecipe } from "../data";
import { recipes as enRecipes } from "./en/recipes";
import { recipes as frRecipes } from "./fr/recipes";
import { dressRecipes, type RecipeTexts } from "./recipeTexts";

/*
 * The site's content in a language: each data module's structure dressed in that language's
 * words (`content/<lang>/*.ts`). French is the reference; English says all of it — the types
 * refuse a missing entry, `content.test.ts` a missing sentence. The pseudo-locale is the French
 * mirrored, so a screen showing plain French is showing words that don't come from here.
 */

/** Every text module of one language. */
interface LanguageTexts {
  recipes: RecipeTexts;
}

export const TEXTS: Record<Lang, LanguageTexts> = {
  fr: { recipes: frRecipes },
  en: { recipes: enRecipes },
};

/** What a screen reads, in one language. */
export interface SiteContent {
  lang: Lang;
  recipes: DemoRecipe[];
}

const cache = new Map<Locale, SiteContent>();

/** The content in a locale — assembled once per locale. */
export function contentOf(locale: Locale): SiteContent {
  let content = cache.get(locale);
  if (!content) {
    const lang = langOf(locale);
    const texts = locale === PSEUDO ? pseudoDeep(TEXTS.fr) : TEXTS[lang];
    content = { lang, recipes: dressRecipes(recipeStructures, texts.recipes) };
    cache.set(locale, content);
  }
  return content;
}

/** The content in the language being read. */
export function useContent(): SiteContent {
  return contentOf(useLocale());
}
