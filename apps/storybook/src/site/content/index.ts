import { langOf, PSEUDO, pseudoDeep, type Lang, type Locale } from "@atlas-gourmand/ui";
import { useLocale } from "../../i18n";
import { dataStructures, recipeStructures, type DemoRecipe } from "../data";
import { ingredientEncyclopediaStructures } from "../encyclopediaData";
import { techniqueFamilyStructures, techniqueSheetStructures } from "../encyclopedia/techniques";
import { utensilSheetStructures } from "../encyclopedia/utensils";
import { searchStructures } from "../searchModel";
import { recipePageStructures, type RecipePage } from "../recipePages";
import { dressData, type DataContent, type DataTexts } from "./dataTexts";
import {
  dressIngredientEncyclopedia,
  type EncyclopediaTexts,
  type IngredientEncyclopedia,
  type IngredientSheetTexts,
} from "./ingredientSheetTexts";
import { dressRecipes, type RecipeTexts } from "./recipeTexts";
import { dressRecipePages, pseudoRecipePages, type RecipePageTexts } from "./recipePageTexts";
import { dressSearch, type SearchWords, type SearchTexts } from "./searchTexts";
import { dressTechniqueSheets, type TechniqueSheetTexts } from "./techniqueSheetTexts";
import { dressUtensilSheets, type UtensilSheetTexts } from "./utensilSheetTexts";
import type { UtensilSheet } from "../encyclopedia/utensils";
import type { TechniqueFamily, TechniqueSheet } from "../encyclopedia/techniques";
import { encyclopedia as enEncyclopedia } from "./en/encyclopedia";
import { ingredientSheets as enIngredientSheets } from "./en/ingredientSheets";
import { pantry as enPantry } from "./en/pantry";
import { places as enPlaces } from "./en/places";
import { preparations as enPreparations } from "./en/preparations";
import { recipes as enRecipes } from "./en/recipes";
import { recipePages as enRecipePages } from "./en/recipePages";
import { search as enSearch } from "./en/search";
import { stores as enStores } from "./en/stores";
import { techniqueSheets as enTechniqueSheets } from "./en/techniqueSheets";
import { utensilSheets as enUtensilSheets } from "./en/utensilSheets";
import { encyclopedia as frEncyclopedia } from "./fr/encyclopedia";
import { ingredientSheets as frIngredientSheets } from "./fr/ingredientSheets";
import { pantry as frPantry } from "./fr/pantry";
import { places as frPlaces } from "./fr/places";
import { preparations as frPreparations } from "./fr/preparations";
import { recipes as frRecipes } from "./fr/recipes";
import { recipePages as frRecipePages } from "./fr/recipePages";
import { search as frSearch } from "./fr/search";
import { stores as frStores } from "./fr/stores";
import { techniqueSheets as frTechniqueSheets } from "./fr/techniqueSheets";
import { utensilSheets as frUtensilSheets } from "./fr/utensilSheets";

/*
 * The site's content in a language: each data module's structure dressed in that language's
 * words (`content/<lang>/*.ts`). French is the reference; English says all of it — the types
 * refuse a missing entry, `content.test.ts` a missing sentence. The pseudo-locale is the French
 * mirrored, so a screen showing plain French is showing words that don't come from here.
 */

/** Every text module of one language. */
interface LanguageTexts extends DataTexts {
  recipes: RecipeTexts;
  recipePages: RecipePageTexts;
  search: SearchTexts;
  ingredientSheets: IngredientSheetTexts;
  encyclopedia: EncyclopediaTexts;
  utensilSheets: UtensilSheetTexts;
  techniqueSheets: TechniqueSheetTexts;
}

export const TEXTS: Record<Lang, LanguageTexts> = {
  fr: {
    recipes: frRecipes,
    recipePages: frRecipePages,
    pantry: frPantry,
    preparations: frPreparations,
    stores: frStores,
    places: frPlaces,
    search: frSearch,
    ingredientSheets: frIngredientSheets,
    encyclopedia: frEncyclopedia,
    utensilSheets: frUtensilSheets,
    techniqueSheets: frTechniqueSheets,
  },
  en: {
    recipes: enRecipes,
    recipePages: enRecipePages,
    pantry: enPantry,
    preparations: enPreparations,
    stores: enStores,
    places: enPlaces,
    search: enSearch,
    ingredientSheets: enIngredientSheets,
    encyclopedia: enEncyclopedia,
    utensilSheets: enUtensilSheets,
    techniqueSheets: enTechniqueSheets,
  },
};

/** What a screen reads, in one language. */
export interface SiteContent extends DataContent, IngredientEncyclopedia {
  lang: Lang;
  /** The locale the words are in — the pseudo-locale included */
  locale: Locale;
  recipes: DemoRecipe[];
  /** The recipe pages, by recipe id — the mothers and their declinations, each whole */
  recipePages: Record<string, RecipePage>;
  search: SearchWords;
  utensilSheets: UtensilSheet[];
  techniqueSheets: TechniqueSheet[];
  /** The gestures' families, in the tab's order */
  techniqueFamilies: Record<TechniqueFamily, string>;
}

const cache = new Map<Locale, SiteContent>();

/** The content in a locale — assembled once per locale. */
export function contentOf(locale: Locale): SiteContent {
  let content = cache.get(locale);
  if (!content) {
    const lang = langOf(locale);
    // The pseudo-locale mirrors every word; a rewrite's words must mirror as the marks' words do.
    const texts =
      locale === PSEUDO
        ? { ...pseudoDeep(TEXTS.fr), recipePages: pseudoRecipePages(TEXTS.fr.recipePages) }
        : TEXTS[lang];
    content = {
      lang,
      locale,
      recipes: dressRecipes(recipeStructures, texts.recipes),
      recipePages: dressRecipePages(recipePageStructures, texts.recipePages),
      ...dressData(dataStructures, texts),
      search: dressSearch(searchStructures, texts.search, locale),
      ...dressIngredientEncyclopedia(ingredientEncyclopediaStructures, texts),
      ...dressUtensilSheets(utensilSheetStructures, texts.utensilSheets, lang),
      ...dressTechniqueSheets(
        techniqueSheetStructures,
        techniqueFamilyStructures,
        texts.techniqueSheets,
      ),
    };
    cache.set(locale, content);
  }
  return content;
}

/** The content in the language being read. */
export function useContent(): SiteContent {
  return contentOf(useLocale());
}
