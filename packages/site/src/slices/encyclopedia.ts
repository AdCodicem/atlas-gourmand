import type { Foodstuff, ImageSource, Lang, Locale, NativeName } from "@atlas-gourmand/ui";
import { encyclopediaCatalogs, recipeCatalogs } from "../catalogs";
import { contentOf, type SiteContent } from "../content/contentOf";
import { sketchProps } from "../content/dishSketches";
import type {
  EncyclopediaMention,
  IngredientSheet,
  TechniqueFamily,
  TechniqueSheet,
  UtensilSheet,
} from "../content/encyclopediaData";
import { techniqueFamilyStructures } from "../content/encyclopedia/techniques";
import { SHEET_NAMES } from "../content/origins";
import type { EncyclopediaTab } from "../paths";
import { breaksOf, citedIn, peeksOf, type PeekData } from "./peeks";
import type { SliceOptions } from "./recipe";
import { omit } from "./omit";
import { catalogIn } from "./words";

/** What the add-to-list form agrees with: a foodstuff's name and agreements, nothing more. */
const shoppingFoodWords = (
  f: Foodstuff,
): Pick<Foodstuff, "name" | "plural" | "whole" | "caliber"> => ({
  name: f.name,
  ...(f.plural !== undefined && { plural: f.plural }),
  ...(f.whole !== undefined && { whole: f.whole }),
  ...(f.caliber !== undefined && { caliber: f.caliber }),
});
import { searchData } from "./search";
import { searchContext, searchResults, SEARCH_START } from "../search/engine";

/*
 * The encyclopedia's slices: what one of its pages shows, in one language, as plain data — a tab
 * of the index (its tiles, its filter's categories, the gestures' families) or one sheet (its
 * words, the recipes « Dans le carnet » names, the previews its texts open). The real site builds
 * them at build time and carries them in the page (ADR 0013), the mockup from the content it
 * bundles. What only the mockup draws — the partners' address book, the add-to-list form — stays
 * out: the mockup reads it from its own content.
 */

/** A tile of the ingredients' or the utensils' tab: the drawing, cropped, and what to call it. */
export interface EncyclopediaTile {
  /** The sheet's key: a pantry ref, a utensil id */
  id: string;
  name: string;
  lang?: string;
  /** Its own name, under the reader's when they differ (« ngò gai », « ครก · khrok ») */
  native?: NativeName;
  /** Above the name: the botanical family, the category */
  eyebrow: string;
  /** Under the name: the species, the catalog name, where it lives */
  sub?: string;
  /** Whether `sub` is a Latin name, written in italics */
  latin?: boolean;
  image?: ImageSource;
  /** What the picture shows — the plate's notes, read nowhere else */
  imageAlt?: string;
  /** The category the tab's filter files it under */
  category: string;
}

/** A gesture's tile: its gauge on graph paper, or its sketch's placeholder. */
export interface GestureTile {
  id: string;
  name: string;
  /** The measure of a cut, what the gesture is done to otherwise */
  sub: string;
  subLang?: string;
  gauge?: TechniqueSheet["gauge"];
  /** The bristol card's measure — what the comparison plate writes under a cut */
  measure: string;
}

/** A tab of the encyclopedia: the ingredients' or the utensils' tiles and their filter. */
export interface CatalogIndexData {
  tab: Exclude<EncyclopediaTab, "gestures">;
  locale: Locale;
  lang: Lang;
  tiles: EncyclopediaTile[];
  /** The categories the filter offers, in their order */
  categories: Array<{ id: string; label: string }>;
}

/** The gestures' tab: one section per action, the cuts' comparison plate first. */
export interface GesturesIndexData {
  tab: "gestures";
  locale: Locale;
  lang: Lang;
  families: Array<{ id: TechniqueFamily; label: string; sheets: GestureTile[] }>;
}

/** What every page of the encyclopedia names in its trail, in its language. */
export interface EncyclopediaWords {
  /** The trail's first step, « Accueil » */
  home: string;
  /** « L'encyclopédie », which every page's title names after its own */
  encyclopedia: string;
  /** The tab's name: « Ingrédients » */
  tabName: string;
}

export type EncyclopediaIndexData = (CatalogIndexData | GesturesIndexData) & EncyclopediaWords;

/** A recipe « Dans le carnet » names: what its mention shows. */
export interface SheetMention {
  id: string;
  title: string;
  lang?: string;
  native?: NativeName;
  country: string;
  /** What the thing does in that recipe, one line */
  role: string;
  image?: ImageSource;
  imageAlt?: string;
  /** The striped placeholder's words, until the dish's sketch exists */
  imageNote: string;
}

/** What every sheet's slice holds besides the sheet. */
interface SheetSlice extends EncyclopediaWords {
  locale: Locale;
  lang: Lang;
  /** The thing's own name, under the title when it differs */
  native?: NativeName;
  /**
   * The recipes « Dans le carnet » shows: published, from indispensable to garnish, three at most
   * and one per family — none, and the block isn't drawn
   */
  mentions: SheetMention[];
  /**
   * How many recipes « Voir les N recettes » leads to: what the search lists for the sheet's name
   * (`seeAll`), by the search's own rule — the recipes the sheet cites among them —, families
   * counted recipe by recipe
   */
  mentionCount: number;
  /** The words « Voir les N recettes » searches: the sheet's name (`?q=`) */
  seeAll: string;
  /** The previews its texts open (`uses`, `substitute`, the steps, a gesture's tools), by key */
  peeks: Record<string, PeekData>;
  /**
   * The diets the sheet's own foodstuff and what its previews open on break, by key: what says one
   * of its reader's allergens once hydrated
   */
  breaks: Record<string, string[]>;
}

/** An ingredient's sheet: everything but what the mockup alone draws (offers, the list's form). */
export interface IngredientSheetData extends SheetSlice {
  tab: "ingredients";
  sheet: Omit<IngredientSheet, "buy" | "recipes" | "peek"> & {
    buy: Pick<IngredientSheet["buy"], "where" | "units" | "defaultQty" | "defaultUnit">;
  };
  /** What adding it to the list by hand agrees its units and its name with: the foodstuff's words */
  food?: Pick<Foodstuff, "name" | "plural" | "whole" | "caliber">;
  /** Its category, in the singular: the eyebrow's first word */
  category: string;
}

export interface UtensilSheetData extends SheetSlice {
  tab: "utensils";
  sheet: Omit<UtensilSheet, "buy" | "recipes" | "peek"> & { buy: { where: string } };
}

export interface TechniqueSheetData extends SheetSlice {
  tab: "gestures";
  sheet: Omit<TechniqueSheet, "recipes" | "peek">;
  /** Its family, named: « Couper » */
  family: string;
}

export type SheetData = IngredientSheetData | UtensilSheetData | TechniqueSheetData;

/** Mentions on a sheet: three at most, from indispensable to garnish. */
const MENTIONS_SHOWN = 3;

/** The trail's words of a tab, in a locale. */
function wordsOf(tab: EncyclopediaTab, locale: Locale): EncyclopediaWords {
  const w = catalogIn(encyclopediaCatalogs, locale);
  return {
    home: catalogIn(recipeCatalogs, locale).trail.home,
    encyclopedia: w.index.title,
    tabName: w.tabs[tab],
  };
}

/** A tab of the encyclopedia, in a locale. */
export function encyclopediaIndexData(tab: EncyclopediaTab, locale: Locale): EncyclopediaIndexData {
  const content = contentOf(locale);
  const { lang } = content;
  const words = wordsOf(tab, content.locale);
  if (tab === "gestures")
    return {
      ...words,
      tab,
      locale: content.locale,
      lang,
      families: techniqueFamilyStructures.map((family) => ({
        id: family,
        label: content.techniqueFamilies[family],
        sheets: content.techniqueSheets.filter((sheet) => sheet.family === family).map(gestureTile),
      })),
    };
  if (tab === "ingredients")
    return {
      ...words,
      tab,
      locale: content.locale,
      lang,
      categories: Object.entries(content.ingredientCategories).map(([id, label]) => ({
        id,
        label,
      })),
      tiles: content.ingredientSheets.map((i) => ingredientTile(i, content)),
    };
  return {
    ...words,
    tab,
    locale: content.locale,
    lang,
    categories: [...new Map(content.utensilSheets.map((u) => [u.category, u.categoryLabel]))].map(
      ([id, label]) => ({ id, label }),
    ),
    tiles: content.utensilSheets.map(utensilTile),
  };
}

/** An ingredient's tile, as its tab draws it — the search's too. */
export function ingredientTile(
  i: IngredientSheet,
  content: Pick<SiteContent, "pantry" | "ingredientCategories">,
): EncyclopediaTile {
  const sub = i.botany?.species ?? content.pantry[i.ref]?.name;
  return {
    id: i.ref,
    name: i.name,
    ...(i.lang && { lang: i.lang }),
    ...(SHEET_NAMES[i.ref] && { native: SHEET_NAMES[i.ref] }),
    eyebrow: i.familyLabel ?? content.ingredientCategories[i.category],
    ...(sub && { sub }),
    ...(i.botany && { latin: true }),
    ...(i.drawing.src && { image: i.drawing.src }),
    imageAlt: i.drawing.alt,
    category: i.category,
  };
}

/** A utensil's tile, as its tab draws it — the search's too. */
export function utensilTile(u: UtensilSheet): EncyclopediaTile {
  return {
    id: u.id,
    name: u.name,
    ...(u.lang && { lang: u.lang }),
    ...(SHEET_NAMES[u.id] && { native: SHEET_NAMES[u.id] }),
    eyebrow: u.categoryLabel,
    sub: u.region,
    ...(u.sketch.src && { image: u.sketch.src }),
    imageAlt: u.sketch.alt,
    category: u.category,
  };
}

/** A gesture's tile, as its tab draws it — the search's too. */
export function gestureTile(sheet: TechniqueSheet): GestureTile {
  return {
    id: sheet.id,
    name: sheet.name,
    sub: sheet.sub,
    ...(sheet.subLang && { subLang: sheet.subLang }),
    ...(sheet.gauge && { gauge: sheet.gauge }),
    measure: sheet.record.measure,
  };
}

/** The keys of a tab's sheets: what the site prerenders, and its slug table names. */
export function sheetIds(tab: EncyclopediaTab): string[] {
  const content = contentOf("fr");
  return tab === "ingredients"
    ? content.ingredientSheets.map((i) => i.ref)
    : tab === "utensils"
      ? content.utensilSheets.map((u) => u.id)
      : content.techniqueSheets.map((t) => t.id);
}

/**
 * « Dans le carnet »: the published recipes that call for the thing, from indispensable to
 * garnish — each declination counts as a recipe, but the few shown come from different families:
 * never the phở bò and the phở gà side by side.
 */
function mentionsOf(
  mentions: EncyclopediaMention[],
  name: string,
  locale: Locale,
  options: SliceOptions,
): Pick<SheetSlice, "mentions" | "mentionCount" | "seeAll"> {
  const content = contentOf(locale);
  const published = options.published ?? (() => true);
  const search = searchData(locale, options);
  const found = mentions.flatMap((m) => {
    const r = content.recipes.find((recipe) => recipe.id === m.id);
    return r && published(r.id) ? [{ m, r }] : [];
  });
  const families = new Set<string>();
  const shown = found
    .filter(({ r }) => {
      const family = r.mother ?? r.id;
      if (families.has(family)) return false;
      families.add(family);
      return true;
    })
    .slice(0, MENTIONS_SHOWN);
  const listed = searchResults(
    search,
    { ...SEARCH_START, q: name },
    searchContext(search.recipes, () => false, "winter"),
  );
  return {
    mentionCount: listed.found.length,
    seeAll: name,
    mentions: shown.map(({ m, r }) => ({
      id: r.id,
      title: r.title,
      ...(r.lang && { lang: r.lang }),
      ...(r.native && { native: r.native }),
      country: r.country,
      role: m.role,
      ...sketchProps(r.id, content.locale),
      imageNote: r.sketch,
    })),
  };
}

/**
 * One sheet of a tab, in a locale — `undefined` when the tab has none at this key. `published`
 * keeps « Dans le carnet » and the previews to the recipes that have a page on the site.
 */
export function sheetData(
  tab: EncyclopediaTab,
  id: string,
  locale: Locale,
  options: SliceOptions = {},
): SheetData | undefined {
  const content = contentOf(locale);
  const published = options.published ?? (() => true);
  const base = {
    locale: content.locale,
    lang: content.lang,
    ...(SHEET_NAMES[id] && { native: SHEET_NAMES[id] }),
    ...wordsOf(tab, content.locale),
  };
  const previews = (keys: string[]) => {
    const peeks = peeksOf(keys, locale, { published });
    return { peeks, breaks: breaksOf([id, ...Object.keys(peeks)], locale) };
  };

  if (tab === "ingredients") {
    const found = content.ingredientSheets.find((i) => i.ref === id);
    if (!found) return undefined;
    const food = content.pantry[found.ref];
    return {
      tab,
      ...base,
      sheet: {
        ...omit(found, "buy", "recipes", "peek"),
        buy: {
          where: found.buy.where,
          units: found.buy.units,
          defaultQty: found.buy.defaultQty,
          defaultUnit: found.buy.defaultUnit,
        },
      },
      ...(food && { food: shoppingFoodWords(food) }),
      category: content.ingredientCategorySingular[found.category],
      ...mentionsOf(found.recipes, found.name, locale, options),
      ...previews(citedIn([found.uses, found.substitute])),
    };
  }
  if (tab === "utensils") {
    const found = content.utensilSheets.find((u) => u.id === id);
    if (!found) return undefined;
    return {
      tab,
      ...base,
      sheet: { ...omit(found, "buy", "recipes", "peek"), buy: { where: found.buy.where } },
      ...mentionsOf(found.recipes, found.name, locale, options),
      ...previews(citedIn(found.steps)),
    };
  }
  const found = content.techniqueSheets.find((t) => t.id === id);
  if (!found) return undefined;
  return {
    tab,
    ...base,
    sheet: omit(found, "recipes", "peek"),
    family: content.techniqueFamilies[found.family],
    ...mentionsOf(found.recipes, found.name, locale, options),
    ...previews([
      ...citedIn(found.steps),
      ...found.tools.flatMap((tool) => (tool.ref ? [tool.ref] : [])),
    ]),
  };
}
