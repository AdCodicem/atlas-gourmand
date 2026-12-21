import { langOf, PSEUDO, pseudoDeep, type Lang, type Locale } from "@atlas-gourmand/ui";
import { dataStructures, recipeStructures, type DemoPlace, type DemoRecipe } from "./data";
import { subdivisionPathOf, terroirOf } from "./subdivisions";
import { ingredientEncyclopediaStructures } from "./encyclopediaData";
import { techniqueFamilyStructures, techniqueSheetStructures } from "./encyclopedia/techniques";
import { utensilSheetStructures } from "./encyclopedia/utensils";
import { searchStructures } from "./searchModel";
import { recipePageStructures, type RecipePage } from "./recipePages";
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
import { dressLabels, type Label, type LabelTexts } from "./labelTexts";
import { labelStructures } from "./labels";
import type { UtensilSheet } from "./encyclopedia/utensils";
import type { TechniqueFamily, TechniqueSheet } from "./encyclopedia/techniques";
import { encyclopedia as enEncyclopedia } from "./en/encyclopedia";
import { ingredientSheets as enIngredientSheets } from "./en/ingredientSheets";
import { labels as enLabels } from "./en/labels";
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
import { labels as frLabels } from "./fr/labels";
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
 * words (`<lang>/*.ts`). French is the reference; English says all of it — the types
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
  labels: LabelTexts;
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
    labels: frLabels,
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
    labels: enLabels,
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
  /** Every subdivision of a detailed country, named — by ISO 3166-2 code (« FR-BRE »: « Bretagne ») */
  subdivisionNames: Record<string, string>;
  /** Every country the journal names, as it writes it — by ISO 3166-1 code */
  countryNames: Record<string, string>;
  /** The luggage labels, in the catalog's order */
  labels: Label[];
}

const cache = new Map<Locale, SiteContent>();

/** The cards, each with its department and region named (`subdivisions`), from `subdivision`. */
function withSubdivisions(recipes: DemoRecipe[], names: Record<string, string>): DemoRecipe[] {
  return recipes.map((r) => {
    if (!r.subdivision) return r;
    const path = subdivisionPathOf(r.subdivision);
    if (path.at(-1) !== r.subdivision)
      throw new Error(`The recipe "${r.id}" lies in an unknown subdivision "${r.subdivision}"`);
    return {
      ...r,
      subdivisions: path.map((id) => {
        const name = names[id];
        if (!name) throw new Error(`No name for the subdivision "${id}"`);
        return { id, name };
      }),
    };
  });
}

/** The map's places, each with its recipe's subdivisions and its terroir. */
function placesWithin(places: DemoPlace[], recipes: DemoRecipe[]): DemoPlace[] {
  return places.map((p) => {
    const subdivisions = recipes.find((r) => r.id === p.id)?.subdivisions;
    const terroir = terroirOf(p.countryCode, p.regionId);
    return { ...p, ...(subdivisions && { subdivisions }), ...(terroir && { terroir }) };
  });
}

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
    const recipes = withSubdivisions(
      dressRecipes(recipeStructures, texts.recipes),
      texts.places.subdivisions,
    );
    const data = dressData(dataStructures, texts);
    content = {
      lang,
      locale,
      recipes,
      recipePages: dressRecipePages(recipePageStructures, texts.recipePages),
      ...data,
      places: placesWithin(data.places, recipes),
      subdivisionNames: texts.places.subdivisions,
      countryNames: texts.places.countries,
      search: dressSearch(searchStructures, texts.search, locale),
      ...dressIngredientEncyclopedia(ingredientEncyclopediaStructures, texts),
      ...dressUtensilSheets(utensilSheetStructures, texts.utensilSheets, lang),
      ...dressTechniqueSheets(
        techniqueSheetStructures,
        techniqueFamilyStructures,
        texts.techniqueSheets,
      ),
      labels: dressLabels(labelStructures, texts.labels),
    };
    cache.set(locale, content);
  }
  return content;
}
