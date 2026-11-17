import type { Lang, MapArea, PartnerOffer, RangeMapFrame, TagInk, Unit } from "@atlas-gourmand/ui";
import { encyclopedia as frEncyclopedia } from "./content/fr/encyclopedia";
import { dressEncyclopedia } from "./content/ingredientSheetTexts";
import { ingredientSheetStructures } from "./encyclopedia/ingredients";

/*
 * The encyclopedia — « L'encyclopédie »: the journal's sheets on the foodstuffs and the
 * utensils its recipes call for.
 *
 * An ingredient sheet IS a pantry entry, seen up close: it is keyed by the
 * same `ref`, so the recipe line, the basket line and the sheet all speak of
 * the same foodstuff. The encyclopedic content lives here, beside the pantry,
 * never on `Foodstuff` (packages/ui): the design system carries the types a
 * recipe needs, not an encyclopedia.
 *
 * Structure and words are kept apart: this module and `encyclopedia/*` hold what doesn't change
 * with the language (refs, slugs, Latin names, coordinates, inks, prices, drawings), one text
 * module per language the words (`content/<lang>/ingredientSheets.ts`, `content/<lang>/encyclopedia.ts`),
 * dressed by `content/ingredientSheetTexts.ts`.
 */

/** A name the thing goes by somewhere — in its own language and spelling. */
export interface EncyclopediaName {
  name: string;
  /** BCP 47 language of the name (« vi », « th », « es ») */
  lang?: string;
  /** Where it is said, as the journal writes it in the reading language (« Việt Nam », « Thaïlande », “Thailand”) */
  where?: string;
  /** What it means, in the reading language, between its quotation marks (« la coriandre des étrangers ») */
  gloss?: string;
}

/** A name without its words: the name itself and its language, the same in every language. */
export type EncyclopediaNameStructure = Omit<EncyclopediaName, "where" | "gloss">;

/** A name's words in one language: where it is said, what it means. */
export type EncyclopediaNameText = Pick<EncyclopediaName, "where" | "gloss">;

/** The explorer's handwritten aside — first person, the only place it speaks as « je ». */
export interface EncyclopediaNote {
  title: string;
  text: string;
  signature?: string;
}

/** A recipe of the journal that calls for the thing, and the role it plays there. */
export interface EncyclopediaMention {
  /** Recipe id (`recipes`, data.ts) */
  id: string;
  /** One line — what the thing does in that recipe */
  role: string;
}

/** A mention without its words: the recipe it cites. */
export type EncyclopediaMentionStructure = Omit<EncyclopediaMention, "role">;

/** What a partner sells — the shop by id, the rest as `AddressBook` shows it. */
export interface EncyclopediaOffer {
  /** Partner id (`partners`) */
  partner: string;
  product: string;
  details?: string;
  note?: string;
  kind: OfferKind;
  /** Price in euros */
  price: number;
}

/** An offer without its words: the shop, the kind, the price. */
export type EncyclopediaOfferStructure = Pick<EncyclopediaOffer, "partner" | "kind" | "price">;

/** An offer's words in one language: what is sold, how it comes, the handwritten aside. */
export type EncyclopediaOfferText = Pick<EncyclopediaOffer, "product" | "details" | "note">;

export type OfferKind =
  | "fresh"
  | "frozen"
  | "dried"
  | "seeds"
  | "plant"
  | "bottle"
  | "whole"
  | "ground"
  | "kit"
  | "single"
  | "serving"
  | "stone"
  | "clay";

/** An offer's kind as the address book labels it: a small capital word and its ink. */
export interface OfferKindLabel {
  label: string;
  ink: TagInk;
}

/** A drawing of the thing: an image whose notes are part of the drawing. */
export interface EncyclopediaDrawing {
  /** Image URL (imported through Vite); without it, the striped placeholder */
  src?: string;
  /** Alt text — it carries the drawing's notes, which a screen reader can't read in the image */
  alt: string;
  /** Credit line, for the footer and the readme */
  credit?: string;
}

/** A drawing without its words: the image itself. */
export type EncyclopediaDrawingStructure = Omit<EncyclopediaDrawing, "alt" | "credit">;

/** A drawing's words in one language: its alt text and its credit line. */
export type EncyclopediaDrawingText = Pick<EncyclopediaDrawing, "alt" | "credit">;

export type IngredientCategory = "herb" | "spice" | "condiment";

/** The encyclopedia's shared tables without their words: the offer kinds' inks, the families' order. */
export interface EncyclopediaStructures {
  /** Each kind of offer's ink — its label is words */
  offerKinds: Record<OfferKind, { ink: TagInk }>;
  /** The ingredient families, in the order the index offers them */
  ingredientCategories: readonly IngredientCategory[];
}

export const encyclopediaStructures: EncyclopediaStructures = {
  offerKinds: {
    fresh: { ink: "green" },
    frozen: { ink: "blue" },
    dried: { ink: "sepia" },
    seeds: { ink: "rust" },
    plant: { ink: "green" },
    bottle: { ink: "teal" },
    whole: { ink: "sepia" },
    ground: { ink: "rust" },
    kit: { ink: "sepia" },
    single: { ink: "neutral" },
    serving: { ink: "teal" },
    stone: { ink: "black" },
    clay: { ink: "rust" },
  },
  ingredientCategories: ["herb", "spice", "condiment"],
};

/** The shared tables in French — the screens' until they read `useContent()`. */
const french = dressEncyclopedia(encyclopediaStructures, frEncyclopedia);

/**
 * How each kind of offer is labeled in the address book.
 * TODO(i18n): the French labels, for the screens that don't read `useContent()` yet
 * (`offerKinds`) — it goes once none of them does.
 */
export const OFFER_KINDS: Record<OfferKind, OfferKindLabel> = french.offerKinds;

/**
 * The ingredient families, as the index's chips name them.
 * TODO(i18n): the French labels, for the screens that don't read `useContent()` yet
 * (`ingredientCategories`) — it goes once none of them does.
 */
export const INGREDIENT_CATEGORIES: Record<IngredientCategory, string> =
  french.ingredientCategories;

/** One sheet of the encyclopedia's ingredient side. */
export interface IngredientSheet {
  /** Pantry ref — the sheet IS this foodstuff */
  ref: string;
  /** URL slug, per language */
  slugs: Record<Lang, string>;
  /**
   * The sheet's title: its name in its original language where that is its name (« Ngò gai »),
   * otherwise the reading language's (« Coriandre », “Cilantro”)
   */
  name: string;
  /** BCP 47 language of `name` when it isn't the reading language's */
  lang?: string;
  /**
   * The name as it completes « Voir les 3 recettes avec … » in the reading language — with its
   * partitive in French (« du ngò gai »), bare in English (“ngò gai”)
   */
  of: string;
  category: IngredientCategory;
  /** The botanical family's name in the reading language, as an eyebrow (« Apiacées », “Carrot family”) — none for what isn't a plant */
  familyLabel?: string;
  lede: string;
  /** What the preview card answers — a few words written for it, never a sentence of the sheet */
  peek: { substitute?: string; where: string };
  /** What it is made of: a plant gets « Botanique », the rest « Origine et fabrication » */
  nature: "plant" | "fermented" | "animal";
  /** `species`, `authority` and the Latin `family` are structure; `habit` and `part` are words */
  botany?: { species: string; authority: string; family: string; habit: string; part: string };
  making?: string;
  names: EncyclopediaName[];
  areas: MapArea[];
  frame: RangeMapFrame;
  taste: string;
  /** May cite another sheet as « [[ref|texte]] » — the page turns it into a preview (`peeks.tsx`) */
  uses: string;
  /** May cite another sheet as « [[ref|texte]] » */
  substitute?: string;
  season: string;
  choose: string;
  keep: string;
  note: EncyclopediaNote;
  /** The technical sheet under the drawing: the journal's record of where it was bought */
  record: { number: string; place: string; date: string };
  drawing: EncyclopediaDrawing;
  buy: {
    where: string;
    /** Units offered when adding it to the list by hand — `""` counts pieces */
    units: Array<Unit | "">;
    defaultQty: number;
    defaultUnit: Unit | "";
    offers: EncyclopediaOffer[];
  };
  /** Ordered from indispensable to garnish — three at most are shown */
  recipes: EncyclopediaMention[];
}

/**
 * An ingredient sheet without its words: the same in every language. Its words are an
 * `IngredientSheetText` (`content/ingredientSheetTexts.ts`), one per language.
 */
export interface IngredientSheetStructure {
  ref: string;
  slugs: Record<Lang, string>;
  lang?: string;
  category: IngredientCategory;
  nature: IngredientSheet["nature"];
  botany?: Pick<NonNullable<IngredientSheet["botany"]>, "species" | "authority" | "family">;
  names: EncyclopediaNameStructure[];
  /** Each area's id, ink and outline — its legend's label is words */
  areas: Array<Omit<MapArea, "label">>;
  frame: RangeMapFrame;
  record: Pick<IngredientSheet["record"], "number">;
  drawing: EncyclopediaDrawingStructure;
  buy: Omit<IngredientSheet["buy"], "where" | "offers"> & { offers: EncyclopediaOfferStructure[] };
  recipes: EncyclopediaMentionStructure[];
}

/** An item a recipe needs to be cooked — a utensil of the encyclopedia when it has a `ref`. */
export interface EquipmentItem {
  /** Utensil id when the encyclopedia has a sheet on it */
  ref?: string;
  /** French name as the recipe writes it */
  name: string;
  /** « Si tu n'en as pas » — one line */
  fallback?: string;
}

/**
 * The address book's offers for a sheet, ready for `AddressBook` — the offers as a language's
 * sheet writes them, `kinds` that language's labels (`offerKinds` of its content), `slug` the
 * sheet's slug in that language.
 */
export function offersOf(
  slug: string,
  offers: EncyclopediaOffer[],
  // TODO(i18n): French by default, for the screens that don't read `useContent()` yet.
  kinds: Record<OfferKind, OfferKindLabel> = OFFER_KINDS,
): PartnerOffer[] {
  return offers.map((o, i) => ({
    id: `${o.partner}-${i}`,
    partner: partners[o.partner] ?? o.partner,
    product: o.product,
    details: o.details,
    note: o.note,
    kind: kinds[o.kind],
    price: o.price,
    // Fictional partners: the reserved example domain, never a real shop.
    href: `https://example.com/${o.partner}/${slug}`,
  }));
}

/* ===== The encyclopedia's content =============================================
   Facts checked against sources (botanical references, encyclopedias, the
   trade's own sites); the journal's records — markets, dates, prices paid,
   anecdotes — are the explorer's, and fictional. */

/** The partner shops — fictional, linked to example.com. Proper names: the same in every language. */
export const partners: Record<string, string> = {
  mekong: "L'Épicerie du Mékong",
  ferrand: "Comptoir Ferrand, épices du monde",
  herbier: "L'Herbier de Ménilmontant",
  tropiques: "Tropiques Château-Rouge",
  ustensiles: "La Batterie vagabonde",
};

/** The shared tables and the ingredient sheets without their words. */
export interface IngredientEncyclopediaStructures extends EncyclopediaStructures {
  ingredientSheets: IngredientSheetStructure[];
}

/** What `dressIngredientEncyclopedia` (`content/ingredientSheetTexts.ts`) dresses in a language's words. */
export const ingredientEncyclopediaStructures: IngredientEncyclopediaStructures = {
  ...encyclopediaStructures,
  ingredientSheets: ingredientSheetStructures,
};

/* ===== The sheets, one file per side ===== */

export * from "./encyclopedia/ingredients";
export * from "./encyclopedia/utensils";
export * from "./encyclopedia/techniques";
