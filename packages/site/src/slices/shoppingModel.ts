import {
  dressBasket,
  formatLine,
  grammarOf,
  shelfLabel,
  storeLayout,
  walk,
  type BasketLine,
  type BasketEntry,
  type Foodstuff,
  type Lang,
  type Locale,
  type Pantry,
  type StoreArrangement,
  type StoreLayout,
} from "@atlas-gourmand/ui";
import type { PeekData } from "./peeks";
import type { Script } from "./scripts";

/*
 * The shopping slice's shape, and how a basket is dressed with it — apart from the slice's
 * builder, which reads the content: the frame's drawer imports this, and no sentence of the
 * content may reach a page's script.
 */

/** What a basket line takes of its foodstuff: its name and agreements, where it's shelved. */
export type ShoppingFood = Pick<
  Foodstuff,
  "name" | "plural" | "whole" | "caliber" | "aisle" | "zone"
>;

/** A store as the list walks it: its layout as the content starts it, and its handwritten note. */
export interface ShoppingStore {
  layout: StoreLayout;
  note: string;
}

/** What the shopping list reads, in one language. */
export interface ShoppingData {
  locale: Locale;
  lang: Lang;
  /** Every foodstuff a basket may hold, by ref — what is never bought left out */
  pantry: Record<string, ShoppingFood>;
  /** The buying criteria the published recipes write, by line key (`<recipe>:<group>:<ref>`) */
  notes: Record<string, string>;
  /** The stores, in the content's order — the first is the one a reader never chose opens in */
  stores: ShoppingStore[];
  /** The preview of each foodstuff with a sheet, opened on « Où le trouver » */
  peeks: Record<string, PeekData>;
  /** The scripts the slice writes beyond the journal's faces */
  scripts: Script[];
}

/** The slice's foodstuffs as a pantry `dressBasket` reads. */
export const shoppingPantry = (data: ShoppingData): Pantry => data.pantry as Pantry;

/** The basket dressed in the slice's language: the catalog's names, the criteria its keys name. */
export function dressedBasket(basket: readonly BasketEntry[], data: ShoppingData) {
  return dressBasket(basket, shoppingPantry(data), (key) => data.notes[key]);
}

/**
 * A store's layout as the list walks it: the reader's arrangement over the content's, under the
 * name and the kind the content gives it — the same object while neither changes.
 */
export function arrangedStore(
  store: ShoppingData["stores"][number],
  arrangement: StoreArrangement | undefined,
): StoreLayout {
  const { layout } = store;
  return storeLayout({
    ...layout,
    ...arrangement,
    id: layout.id,
    name: layout.name,
    kind: layout.kind,
  });
}

/** One line as the shared list writes it: « - 8 citrons verts – bien mûrs ». */
function sharedLine(line: BasketLine, locale: Locale): string {
  const { amounts, name } = formatLine(line, grammarOf(locale));
  const qty = amounts.map((a) => (a.unit ? `${a.qty} ${a.unit}` : a.qty)).join(" + ");
  return `- ${qty ? `${qty} ` : ""}${name}${line.notes.map((n) => ` – ${n}`).join("")}`;
}

/**
 * What is left to buy, as « Partager la liste » shares it: `title` (« Liste de courses ·
 * Supermarché »), then each aisle with something left, in the store's walking order, its name and
 * its lines — no checked line, nothing of the reader beyond the list, no link.
 */
export function shareText(
  items: readonly BasketLine[],
  layout: StoreLayout,
  checked: readonly string[],
  locale: Locale,
  title: string,
): string {
  const left = items.filter((l) => !checked.includes(l.ref));
  const { stops, others } = walk(left, layout);
  const sections = [
    ...stops.map((s) => ({ name: shelfLabel(s.shelf, locale), lines: s.lines })),
    ...(others.length ? [{ name: shelfLabel("others", locale), lines: others }] : []),
  ];
  return [
    title,
    ...sections.map((s) => [s.name, ...s.lines.map((l) => sharedLine(l, locale))].join("\n")),
  ].join("\n\n");
}
