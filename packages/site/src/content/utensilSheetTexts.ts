import type { Lang } from "@atlas-gourmand/ui";
import type { EncyclopediaNote } from "./encyclopediaData";
import type { UtensilSheet, UtensilSheetStructure } from "./encyclopedia/utensils";
import { withTexts } from "./texts";

/*
 * The utensil sheets' words in one language. The rest of a sheet — its id, slugs, category, the
 * areas' outlines and inks, the names as their own languages write them, the inventory number,
 * the sketch, the partners and prices, the recipes cited — is structure (`utensilSheetStructures`),
 * the same in every language.
 */

/** What the sheet says of a name: where it is said, what it means — the name itself is structure. */
export interface EncyclopediaNameText {
  /** Where it is said, as the journal writes it in this language (« Japon », “Japan”) */
  where?: string;
  /** What it means, in this language, without quotation marks (« la coupe en mille ») */
  gloss?: string;
}

/** What an offer says — the partner, its kind and its price are structure. */
export interface EncyclopediaOfferText {
  product: string;
  details?: string;
  note?: string;
}

/** The role a thing plays in a recipe of the journal — one line. */
export interface EncyclopediaMentionText {
  role: string;
}

/** A drawing's words — its image is structure. */
export interface EncyclopediaDrawingText {
  /** It carries the drawing's notes, which a screen reader can't read in the image */
  alt: string;
  credit?: string;
}

/** One utensil sheet's words in one language. */
export interface UtensilSheetText {
  /**
   * Its name: the reader's word for it (« Panier à nouilles », “Noodle basket”, « Tajine »,
   * “Tagine”), its own only when the language has no other (« Molcajete », « Krok ») — its own name,
   * in its own script, is written under it (`SHEET_NAMES`, origins.ts)
   */
  name: string;
  /** The name with its article, completing « Voir les recettes avec … » (« un huad », “a huad”) */
  of: string;
  /** The category's label (« Cuisson vapeur », “Steaming”) */
  categoryLabel: string;
  /** Eyebrow: where it lives (« Laos, Isan ») */
  region: string;
  lede: string;
  /** What the preview card answers — a few words written for it, never a sentence of the sheet */
  peek: { fallback: string; where: string };
  /** Each name's words, in the order of the structure's names — `{}` for a name that has none */
  names: EncyclopediaNameText[];
  history: string;
  /** Each area's legend line, by area id (« Usage quotidien : Laos, Isan ») */
  areas: Record<string, { label: string }>;
  materials: string;
  /** The gesture, step by step — in the infinitive (“Drain it”, no “you”), one action a step */
  steps: string[];
  care: { before: string; after: string; store: string };
  /** « À défaut » — starts on the infinitive, never on « À défaut » again */
  fallback: string;
  note?: EncyclopediaNote;
  /** The inventory card's handwritten values — its number is structure */
  record: { materials: string };
  sketch: EncyclopediaDrawingText;
  /** Where to find it, then each offer's words in the order of the structure's offers */
  buy: { where: string; offers: EncyclopediaOfferText[] };
  /** Each mention's role, by recipe id — left out when the sheet cites no recipe */
  recipes?: Record<string, EncyclopediaMentionText>;
}

/** Every utensil sheet's words in one language, by sheet id. */
export type UtensilSheetTexts = Record<string, UtensilSheetText>;

/**
 * A list of words matches its structure item for item: `withTexts` lays a positional list over
 * the structure's own and would drop a sentence too many without a word.
 */
export function sameLength(path: string, structure: readonly unknown[], texts: readonly unknown[]) {
  if (texts.length !== structure.length)
    throw new Error(`${path}: ${texts.length} texts for ${structure.length} items`);
}

/** Every item of a keyed list has its words (`withTexts` already refuses words without an item). */
export function everyKey(path: string, ids: readonly string[], texts: object | undefined) {
  for (const id of ids)
    if (!texts || !(id in texts)) throw new Error(`${path}: no words for "${id}"`);
}

/** Every text keyed by an id has a structure with that id. */
export function noStrayText(what: string, ids: readonly string[], texts: object) {
  for (const id of Object.keys(texts))
    if (!ids.includes(id)) throw new Error(`Words for an unknown ${what} "${id}"`);
}

/**
 * The utensil sheets in a language: the structure dressed in its words. `lang` is the reading
 * language: a sheet whose structure gives its name no language — a name each language writes its
 * own way, the tajine — is written in it.
 */
export function dressUtensilSheets(
  structures: readonly UtensilSheetStructure[],
  texts: UtensilSheetTexts,
  lang: Lang,
): { utensilSheets: UtensilSheet[] } {
  noStrayText(
    "utensil sheet",
    structures.map((s) => s.id),
    texts,
  );
  const utensilSheets = structures.map((s): UtensilSheet => {
    const t = texts[s.id];
    const path = `utensilSheets[${s.id}]`;
    if (!t) throw new Error(`No words for the utensil sheet "${s.id}"`);
    sameLength(`${path}.names`, s.names, t.names);
    sameLength(`${path}.buy.offers`, s.buy.offers, t.buy.offers);
    everyKey(
      `${path}.areas`,
      s.areas.map((a) => a.id),
      t.areas,
    );
    everyKey(
      `${path}.recipes`,
      s.recipes.map((m) => m.id),
      t.recipes,
    );
    const sheet = withTexts(s, t, path) as unknown as UtensilSheet;
    return { ...sheet, lang: s.lang ?? lang };
  });
  return { utensilSheets };
}
