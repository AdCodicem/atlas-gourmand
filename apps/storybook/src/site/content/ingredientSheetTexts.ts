import type {
  EncyclopediaDrawingText,
  EncyclopediaNameText,
  EncyclopediaNote,
  EncyclopediaOfferText,
  EncyclopediaStructures,
  IngredientCategory,
  IngredientEncyclopediaStructures,
  IngredientSheet,
  IngredientSheetStructure,
  OfferKind,
  OfferKindLabel,
} from "../encyclopediaData";

/*
 * The encyclopedia's ingredient side in a language: each sheet's structure (`ingredientSheetStructures`,
 * encyclopedia/ingredients.ts) dressed in the words of `content/<lang>/ingredientSheets.ts`, and
 * the tables the whole encyclopedia shares (`encyclopediaStructures`) in those of
 * `content/<lang>/encyclopedia.ts`.
 */

/**
 * An ingredient sheet's words in one language. The rest of the sheet — its ref, slugs, Latin
 * names, map outlines, record number, drawing, prices — is structure (`IngredientSheetStructure`),
 * the same in every language. A running text may cite another sheet as « [[ref|words]] »: the
 * ref stays, the words are the language's.
 */
export interface IngredientSheetText {
  /** The sheet's title: the reader's name for it (« Coriandre longue », "Culantro") — its own name comes from `SHEET_NAMES` (origins.ts) */
  name: string;
  /** The name as it completes « Voir les 3 recettes avec … » (« du ngò gai », “ngò gai”) */
  of: string;
  /** The botanical family, as an eyebrow (« Apiacées », “Carrot family”) — exactly when the sheet's French has one */
  familyLabel?: string;
  lede: string;
  /** What the preview card answers — a few words written for it */
  peek: { substitute?: string; where: string };
  /** The plant's habit and the part eaten — exactly when the sheet has a `botany` */
  botany?: { habit: string; part: string };
  /** How it is made — « Origine et fabrication », for what isn't a plant */
  making?: string;
  /** Each name's words, in the order of the sheet's names */
  names: EncyclopediaNameText[];
  /** Each area's legend line, by area id */
  areas: Record<string, string>;
  taste: string;
  uses: string;
  substitute?: string;
  season: string;
  choose: string;
  keep: string;
  note: EncyclopediaNote;
  /** The record under the drawing: where it was bought, and when — the number is structure */
  record: { place: string; date: string };
  drawing: EncyclopediaDrawingText;
  /** Where to find it, and each offer's words in the order of the sheet's offers */
  buy: { where: string; offers: EncyclopediaOfferText[] };
  /** Each mention's role, by recipe id */
  recipes: Record<string, string>;
}

/** Every ingredient sheet's words in one language, by pantry ref. */
export type IngredientSheetTexts = Record<string, IngredientSheetText>;

/** The words of the tables the whole encyclopedia shares, in one language. */
export interface EncyclopediaTexts {
  /** Each kind of offer, as the address book labels it in small capitals (« Frais », “Fresh”) */
  offerKinds: Record<OfferKind, string>;
  /** The ingredient families, in the plural — the index's chips (« Herbes ») */
  ingredientCategories: Record<IngredientCategory, string>;
  /** One sheet's family, in the singular — its eyebrow and its preview's heading (« Herbe ») */
  ingredientCategorySingular: Record<IngredientCategory, string>;
}

/** The shared tables in a language, as the screens read them. */
export interface EncyclopediaContent {
  /** Each kind of offer's label and ink — what `offersOf` takes */
  offerKinds: Record<OfferKind, OfferKindLabel>;
  /** The ingredient families in the plural, in the index's order */
  ingredientCategories: Record<IngredientCategory, string>;
  /** The ingredient families in the singular, in the index's order */
  ingredientCategorySingular: Record<IngredientCategory, string>;
}

/** The ingredient side in a language: its sheets, and the shared tables. */
export interface IngredientEncyclopedia extends EncyclopediaContent {
  ingredientSheets: IngredientSheet[];
}

/** Every key of `words` is one of `keys`, and every one of `keys` has its words. */
function sameKeys(keys: readonly string[], words: object, where: string): void {
  const known = new Set(keys);
  for (const k of Object.keys(words))
    if (!known.has(k)) throw new Error(`No "${k}" for the words of ${where}`);
  for (const k of keys) if (!(k in words)) throw new Error(`No words for "${k}" in ${where}`);
}

/** A list written by position has as many words as the structure has items. */
function sameLength(structure: readonly unknown[], words: readonly unknown[], where: string) {
  if (structure.length !== words.length)
    throw new Error(`${where} has ${structure.length} items, its words ${words.length}`);
}

/** The ingredient sheets in a language: each structure dressed in its words. */
export function dressIngredientSheets(
  structures: IngredientSheetStructure[],
  texts: IngredientSheetTexts,
): IngredientSheet[] {
  sameKeys(
    structures.map((s) => s.ref),
    texts,
    "the ingredient sheets",
  );
  return structures.map(({ botany: latin, ...s }) => {
    const where = `the ingredient sheet "${s.ref}"`;
    const { botany, names, areas, record, drawing, buy, recipes, ...words } = texts[s.ref]!;
    if (!latin !== !botany) throw new Error(`${where}: botany words exactly when it has a botany`);
    sameLength(s.names, names, `${where}'s names`);
    sameLength(s.buy.offers, buy.offers, `${where}'s offers`);
    sameKeys(
      s.areas.map((a) => a.id),
      areas,
      `${where}'s areas`,
    );
    sameKeys(
      s.recipes.map((m) => m.id),
      recipes,
      `${where}'s recipes`,
    );
    return {
      ...s,
      ...words,
      ...(latin && botany ? { botany: { ...latin, ...botany } } : {}),
      names: s.names.map((n, i) => ({ ...n, ...names[i] })),
      areas: s.areas.map((a) => ({ ...a, label: areas[a.id]! })),
      record: { ...s.record, ...record },
      drawing: { ...s.drawing, ...drawing },
      buy: {
        ...s.buy,
        where: buy.where,
        offers: s.buy.offers.map((o, i) => ({ ...o, ...buy.offers[i]! })),
      },
      recipes: s.recipes.map((m) => ({ ...m, role: recipes[m.id]! })),
    };
  });
}

/** The encyclopedia's shared tables in a language, in the structure's order. */
export function dressEncyclopedia(
  structures: EncyclopediaStructures,
  texts: EncyclopediaTexts,
): EncyclopediaContent {
  const kinds = Object.keys(structures.offerKinds) as OfferKind[];
  const categories = structures.ingredientCategories;
  sameKeys(kinds, texts.offerKinds, "the offer kinds");
  sameKeys(categories, texts.ingredientCategories, "the ingredient categories");
  sameKeys(categories, texts.ingredientCategorySingular, "the ingredient categories (singular)");
  const byCategory = (words: Record<IngredientCategory, string>) =>
    Object.fromEntries(categories.map((c) => [c, words[c]])) as Record<IngredientCategory, string>;
  return {
    offerKinds: Object.fromEntries(
      kinds.map((k) => [k, { label: texts.offerKinds[k], ink: structures.offerKinds[k].ink }]),
    ) as Record<OfferKind, OfferKindLabel>,
    ingredientCategories: byCategory(texts.ingredientCategories),
    ingredientCategorySingular: byCategory(texts.ingredientCategorySingular),
  };
}

/**
 * The encyclopedia's ingredient side in a language — what `SiteContent` spreads: the sheets and
 * the shared tables, from the two text modules of that language.
 */
export function dressIngredientEncyclopedia(
  structures: IngredientEncyclopediaStructures,
  texts: { ingredientSheets: IngredientSheetTexts; encyclopedia: EncyclopediaTexts },
): IngredientEncyclopedia {
  return {
    ingredientSheets: dressIngredientSheets(structures.ingredientSheets, texts.ingredientSheets),
    ...dressEncyclopedia(structures, texts.encyclopedia),
  };
}
