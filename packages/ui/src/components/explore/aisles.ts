// Store aisles: where a basket line is found, and in what order a store is walked.
// Pure logic. The site fixes the aisles; a store only orders them, leaves some out, files a
// foodstuff elsewhere and orders the lines on its shelves. Every change returns a new layout.

import { uiT, type Locale } from "../../i18n/i18n";
import type { BasketLine } from "./basket";

/**
 * A French supermarket's aisles, in the order a typical one is walked: produce by the door,
 * frozen food last so the cold chain holds until the till.
 */
export const AISLES = [
  "produce",
  "bakery",
  "meat",
  "seafood",
  "deli",
  "dairy",
  "starches",
  "canned",
  "world",
  "sauces",
  "oils",
  "spices",
  "baking",
  "breakfast",
  "drinks",
  "wine",
  "frozen",
] as const;
export type Aisle = (typeof AISLES)[number];

/**
 * The world's culinary zones: small headings inside a supermarket's « produits du monde »,
 * aisles of their own in a world grocery. Central Asia takes in the Caucasus (plov, shashlik,
 * tandyr bread: one cooking along the old Silk Road); Africa is sub-Saharan, the Maghreb having
 * its own aisle; the Caribbean stands apart from the Tex-Mex, as in a French store; Oceania takes
 * in Polynesia.
 */
export const WORLD_ZONES = [
  "southeast-asia",
  "east-asia",
  "south-asia",
  "central-asia",
  "middle-east",
  "maghreb",
  "africa",
  "north-america",
  "central-america",
  "caribbean",
  "south-america",
  "europe",
  "oceania",
] as const;
export type WorldZone = (typeof WORLD_ZONES)[number];

/** An aisle's name in the reader's language, as it is printed above it — sentence case. */
export function aisleLabel(aisle: Aisle, locale: Locale = "fr"): string {
  return uiT(locale)(`aisles.${aisle}`);
}

/** A world zone's name in the reader's language — sentence case, a proper noun. */
export function zoneLabel(zone: WorldZone, locale: Locale = "fr"): string {
  return uiT(locale)(`aisles.zones.${zone}`);
}

/** What a store files lines under: an aisle, or a zone in a store that splits the world. */
export type Shelf = Aisle | WorldZone;

/** Where a line stands when its shelf isn't in this store. */
export const OTHERS = "others" as const;
export type Stand = Shelf | typeof OTHERS;

export const isZone = (shelf: string): shelf is WorldZone =>
  (WORLD_ZONES as readonly string[]).includes(shelf);

/** The shelf's name in the reader's language, as it is printed above it — sentence case. */
export function shelfLabel(shelf: Stand, locale: Locale = "fr"): string {
  if (shelf === OTHERS) return uiT(locale)("aisles.others");
  return isZone(shelf) ? zoneLabel(shelf, locale) : aisleLabel(shelf, locale);
}

/** A supermarket keeps the world in one aisle; a world grocery gives each zone its own. */
export type StoreKind = "classic" | "world";

/** How one store is laid out: the visitor's own map of it, from the door to the back. */
export interface StoreLayout {
  id: string;
  /** The store's name, as the visitor calls it */
  name: string;
  kind: StoreKind;
  /** Every shelf of this kind of store, in walking order — a hidden one keeps its place */
  order: Shelf[];
  /** Shelves this store doesn't have: their lines go to « autres » */
  hidden: Shelf[];
  /** Foodstuffs this store files elsewhere, by `ref` */
  moves: Record<string, Shelf>;
  /** The order of the lines on a shelf, by `ref`; a foodstuff never placed comes last */
  lineOrder: Partial<Record<Shelf, string[]>>;
  /** Supermarket only: the order of the zones inside « produits du monde » */
  zoneOrder: WorldZone[];
}

/**
 * A store's arrangement as the journal keeps it: its codes alone — aisles and zones by code,
 * foodstuffs by ref —, never its name nor its kind, which the content gives by `id` (M07, #196).
 * `storeLayout({ ...arrangement, name, kind })` makes the layout a page draws.
 */
export type StoreArrangement = Omit<StoreLayout, "name" | "kind">;

/** What the journal keeps of a layout: the reader's arrangement, without a word. */
export function storeArrangement(layout: StoreArrangement): StoreArrangement {
  return {
    id: layout.id,
    order: [...layout.order],
    hidden: [...layout.hidden],
    moves: { ...layout.moves },
    lineOrder: Object.fromEntries(
      Object.entries(layout.lineOrder).map(([shelf, refs]) => [shelf, [...(refs ?? [])]]),
    ),
    zoneOrder: [...layout.zoneOrder],
  };
}

/** The shelves a kind of store has: a world grocery has zones instead of « produits du monde ». */
export function shelvesOf(kind: StoreKind): Shelf[] {
  return kind === "classic"
    ? [...AISLES]
    : [...WORLD_ZONES, ...AISLES.filter((a) => a !== "world")];
}

/**
 * A store's layout, with the defaults filled in. A shelf the given order forgot is added at
 * the end, so every shelf of the kind is always somewhere. A world grocery starts with its
 * nature aisles hidden: what it sells is filed by zone.
 */
export function storeLayout(
  init: Pick<StoreLayout, "id" | "name" | "kind"> & Partial<StoreLayout>,
): StoreLayout {
  const all = shelvesOf(init.kind);
  const given = (init.order ?? []).filter((s) => all.includes(s));
  const order = [...given, ...all.filter((s) => !given.includes(s))];
  const zones = (init.zoneOrder ?? []).filter((z) => isZone(z));
  return {
    hidden: init.kind === "world" ? AISLES.filter((a) => a !== "world") : [],
    moves: {},
    lineOrder: {},
    ...init,
    order,
    zoneOrder: [...zones, ...WORLD_ZONES.filter((z) => !zones.includes(z))],
  };
}

type Filed = Pick<BasketLine, "ref" | "aisle" | "zone">;

/** Where a foodstuff goes in this kind of store before anyone files it elsewhere. */
export function homeShelf(line: Filed, layout: StoreLayout): Shelf | undefined {
  return layout.kind === "world" && line.zone ? line.zone : line.aisle;
}

/** Where this store files the line: the visitor's choice, or its home shelf. */
export function shelfOf(line: Filed, layout: StoreLayout): Shelf | undefined {
  return layout.moves[line.ref] ?? homeShelf(line, layout);
}

/** Where the line stands on the page: its shelf if this store has it, « autres » otherwise. */
export function standOf(line: Filed, layout: StoreLayout): Stand {
  const shelf = shelfOf(line, layout);
  return shelf && layout.order.includes(shelf) && !layout.hidden.includes(shelf) ? shelf : OTHERS;
}

/** The shelves this store has, in walking order. */
export const visibleShelves = (layout: StoreLayout): Shelf[] =>
  layout.order.filter((s) => !layout.hidden.includes(s));

/** Lines in the order this store's shelf holds them; the ones never placed keep basket order, last. */
export function orderOnShelf<T extends Filed>(lines: T[], shelf: Stand, layout: StoreLayout): T[] {
  const placed = shelf === OTHERS ? [] : (layout.lineOrder[shelf] ?? []);
  const rank = (l: T, i: number) => {
    const k = placed.indexOf(l.ref);
    return k < 0 ? placed.length + i : k;
  };
  return lines
    .map((l, i) => [l, rank(l, i)] as const)
    .sort((a, b) => a[1] - b[1])
    .map(([l]) => l);
}

/** Does this store keep the world's zones together in one aisle, with headings? */
export const zonedShelf = (shelf: Stand, layout: StoreLayout) =>
  layout.kind === "classic" && shelf === "world";

/**
 * A supermarket's « produits du monde », by zone in the store's zone order: what has no zone
 * first, without a heading, then one group per zone present.
 */
export function zoneGroups<T extends Filed>(
  lines: T[],
  layout: StoreLayout,
): { zone?: WorldZone; lines: T[] }[] {
  const groups: { zone?: WorldZone; lines: T[] }[] = [
    { lines: lines.filter((l) => !l.zone) },
    ...layout.zoneOrder.map((zone) => ({ zone, lines: lines.filter((l) => l.zone === zone) })),
  ];
  return groups.filter((g) => g.lines.length > 0);
}

export interface ShelfStop<T> {
  shelf: Shelf;
  lines: T[];
}

/**
 * The basket walked through this store: one stop per shelf that has something on the list,
 * in walking order, its lines in the shelf's order — then what this store doesn't have.
 */
export function walk<T extends Filed>(
  lines: T[],
  layout: StoreLayout,
): { stops: ShelfStop<T>[]; others: T[] } {
  const stops = visibleShelves(layout)
    .map((shelf) => ({
      shelf,
      lines: orderOnShelf(
        lines.filter((l) => standOf(l, layout) === shelf),
        shelf,
        layout,
      ),
    }))
    .filter((s) => s.lines.length > 0);
  return { stops, others: lines.filter((l) => standOf(l, layout) === OTHERS) };
}

/* ----- Changes: each returns a new layout ----- */

/** Puts the shelves in this order — the same shelves, as a drag leaves them. */
export function setShelfOrder(layout: StoreLayout, order: Shelf[]): StoreLayout {
  const same = order.length === layout.order.length && order.every((s) => layout.order.includes(s));
  return same ? { ...layout, order: [...order] } : layout;
}

/** Moves a shelf one place towards the door (−1) or the back (+1). */
export function moveShelf(layout: StoreLayout, shelf: Shelf, delta: -1 | 1): StoreLayout {
  const i = layout.order.indexOf(shelf);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= layout.order.length) return layout;
  const order = [...layout.order];
  [order[i], order[j]] = [order[j], order[i]];
  return { ...layout, order };
}

/** Takes a shelf out of this store, or puts it back where it was. */
export function toggleShelf(layout: StoreLayout, shelf: Shelf): StoreLayout {
  const hidden = layout.hidden.includes(shelf)
    ? layout.hidden.filter((s) => s !== shelf)
    : [...layout.hidden, shelf];
  return { ...layout, hidden };
}

/**
 * Files a foodstuff on another shelf of this store — remembered by `ref`, for every time it
 * comes back to the basket. Filing it back home simply forgets the choice. With `order`, the
 * shelf's lines take that order (the line among them), as a drop between two lines leaves it.
 */
export function fileLine(
  layout: StoreLayout,
  line: Filed,
  to: Shelf,
  order?: string[],
): StoreLayout {
  const moves = { ...layout.moves };
  if (to === homeShelf(line, layout)) delete moves[line.ref];
  else moves[line.ref] = to;
  const next = { ...layout, moves };
  return order ? setLineOrder(next, to, order) : next;
}

/** Puts a filed foodstuff back on its home shelf. */
export const unfileLine = (layout: StoreLayout, line: Filed) => {
  const home = homeShelf(line, layout);
  return home ? fileLine(layout, line, home) : layout;
};

/** The lines of a shelf, in this order. */
export function setLineOrder(layout: StoreLayout, shelf: Shelf, refs: string[]): StoreLayout {
  return { ...layout, lineOrder: { ...layout.lineOrder, [shelf]: [...refs] } };
}

/**
 * Moves a line one place up or down its shelf, among the basket's lines on it. In a
 * supermarket's « produits du monde », only among its own zone: the zones are walked as blocks.
 */
export function moveLine<T extends Filed>(
  layout: StoreLayout,
  lines: T[],
  ref: string,
  delta: -1 | 1,
): StoreLayout {
  const line = lines.find((l) => l.ref === ref);
  if (!line) return layout;
  const shelf = standOf(line, layout);
  if (shelf === OTHERS) return layout;
  const refs = orderOnShelf(
    lines.filter((l) => standOf(l, layout) === shelf),
    shelf,
    layout,
  ).map((l) => l.ref);
  const mates = zonedShelf(shelf, layout)
    ? refs.filter((r) => lines.find((l) => l.ref === r)?.zone === line.zone)
    : refs;
  const other = mates[mates.indexOf(ref) + delta];
  if (!other) return layout;
  const i = refs.indexOf(ref);
  const j = refs.indexOf(other);
  [refs[i], refs[j]] = [refs[j], refs[i]];
  return setLineOrder(layout, shelf, refs);
}

/**
 * The zones present in the basket, in this new order; the absent ones keep their slots around
 * them, so a zone that comes back later finds its place again.
 */
export function setZoneOrder(layout: StoreLayout, present: WorldZone[]): StoreLayout {
  let k = 0;
  return {
    ...layout,
    zoneOrder: layout.zoneOrder.map((z) => (present.includes(z) ? present[k++] : z)),
  };
}

/** Moves a zone one place among the zones present in the basket. */
export function moveZone(
  layout: StoreLayout,
  present: WorldZone[],
  zone: WorldZone,
  delta: -1 | 1,
): StoreLayout {
  const ordered = layout.zoneOrder.filter((z) => present.includes(z));
  const i = ordered.indexOf(zone);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= ordered.length) return layout;
  [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
  return setZoneOrder(layout, ordered);
}
