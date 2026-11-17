import type { Lang, MapArea, PartnerOffer, RangeMapFrame, TagInk, Unit } from "@atlas-gourmand/ui";

/*
 * The encyclopedia — « L'encyclopédie »: the journal's sheets on the foodstuffs and the
 * utensils its recipes call for.
 *
 * An ingredient sheet IS a pantry entry, seen up close: it is keyed by the
 * same `ref`, so the recipe line, the basket line and the sheet all speak of
 * the same foodstuff. The encyclopedic content lives here, beside the pantry,
 * never on `Foodstuff` (packages/ui): the design system carries the types a
 * recipe needs, not an encyclopedia.
 */

/** A name the thing goes by somewhere — in its own language and spelling. */
export interface EncyclopediaName {
  name: string;
  /** BCP 47 language of the name (« vi », « th », « es ») */
  lang?: string;
  /** Where it is said, as the journal writes it (« Việt Nam ») */
  where?: string;
  /** What it means, in French, between guillemets (« la coriandre des étrangers ») */
  gloss?: string;
}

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

/** How each kind of offer is labeled in the address book. */
export const OFFER_KINDS: Record<OfferKind, { label: string; ink: TagInk }> = {
  fresh: { label: "Frais", ink: "green" },
  frozen: { label: "Surgelé", ink: "blue" },
  dried: { label: "Séché", ink: "sepia" },
  seeds: { label: "À semer", ink: "rust" },
  plant: { label: "En pot", ink: "green" },
  bottle: { label: "Bouteille", ink: "teal" },
  whole: { label: "Entier", ink: "sepia" },
  ground: { label: "Moulu", ink: "rust" },
  kit: { label: "Kit", ink: "sepia" },
  single: { label: "À l'unité", ink: "neutral" },
  serving: { label: "Service", ink: "teal" },
  stone: { label: "Pierre", ink: "black" },
  clay: { label: "Terre cuite", ink: "rust" },
};

/** A drawing of the thing: an image whose notes are part of the drawing. */
export interface EncyclopediaDrawing {
  /** Image URL (imported through Vite); without it, the striped placeholder */
  src?: string;
  /** Alt text — it carries the drawing's notes, which a screen reader can't read in the image */
  alt: string;
  /** Credit line, for the footer and the readme */
  credit?: string;
}

export type IngredientCategory = "herb" | "spice" | "condiment";

export const INGREDIENT_CATEGORIES: Record<IngredientCategory, string> = {
  herb: "Herbes",
  spice: "Épices",
  condiment: "Condiments",
};

/** One sheet of the encyclopedia's ingredient side. */
export interface IngredientSheet {
  /** Pantry ref — the sheet IS this foodstuff */
  ref: string;
  /** URL slug, per language */
  slugs: Record<Lang, string>;
  /** Name in its original language (« Ngò gai ») */
  name: string;
  lang?: string;
  /** The name with its partitive, for « Voir les 3 recettes avec du ngò gai » */
  of: string;
  category: IngredientCategory;
  /** French family name, as an eyebrow (« Apiacées ») — none for what isn't a plant */
  familyLabel?: string;
  lede: string;
  /** What the preview card answers — a few words written for it, never a sentence of the sheet */
  peek: { substitute?: string; where: string };
  /** What it is made of: a plant gets « Botanique », the rest « Origine et fabrication » */
  nature: "plant" | "fermented" | "animal";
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

/** An item a recipe needs to be cooked — a utensil of the encyclopedia when it has a `ref`. */
export interface EquipmentItem {
  /** Utensil id when the encyclopedia has a sheet on it */
  ref?: string;
  /** French name as the recipe writes it */
  name: string;
  /** « Si tu n'en as pas » — one line */
  fallback?: string;
}

/** The address book's offers for a sheet, ready for `AddressBook`. */
export function offersOf(slug: string, offers: EncyclopediaOffer[]): PartnerOffer[] {
  return offers.map((o, i) => ({
    id: `${o.partner}-${i}`,
    partner: partners[o.partner] ?? o.partner,
    product: o.product,
    details: o.details,
    note: o.note,
    kind: OFFER_KINDS[o.kind],
    price: o.price,
    // Fictional partners: the reserved example domain, never a real shop.
    href: `https://example.com/${o.partner}/${slug}`,
  }));
}

/* ===== The encyclopedia's content =============================================
   Facts checked against sources (botanical references, encyclopedias, the
   trade's own sites); the journal's records — markets, dates, prices paid,
   anecdotes — are the explorer's, and fictional. */

/** The partner shops — fictional, linked to example.com. */
export const partners: Record<string, string> = {
  mekong: "L'Épicerie du Mékong",
  ferrand: "Comptoir Ferrand, épices du monde",
  herbier: "L'Herbier de Ménilmontant",
  tropiques: "Tropiques Château-Rouge",
  ustensiles: "La Batterie vagabonde",
};

/* ===== The sheets, one file per side ===== */

export * from "./encyclopedia/ingredients";
export * from "./encyclopedia/utensils";
export * from "./encyclopedia/techniques";
