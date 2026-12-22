// Merging ingredients into the basket — grouping by foodstuff, metric conversions.
// Pure logic: no rounding happens here. Exact numbers are summed and it's the display,
// at the very end, that rounds — otherwise three half-spoons would come to two.

import { grammarOf, type Grammar } from "../../i18n/grammar";
import { convert } from "../recipe/conversion";
import {
  scaleQty,
  type Ingredient,
  type Pantry,
  type ScaleOptions,
  type ScaledQty,
  type Unit,
} from "../recipe/scaling";
import type { Aisle, WorldZone } from "./aisles";

/** A quantity of a foodstuff, in a unit that doesn't convert into the others ("" counts pieces). */
export interface BasketAmount {
  qty: number;
  unit: Unit | "";
}

/**
 * A foodstuff in the basket as the journal keeps it: what several recipes have summed under the
 * same `ref` — its amounts, and the keys of the recipe lines that brought a buying criterion —, and
 * never a word (M07, #196). `dressBasket` writes it in the reader's language.
 */
export interface BasketEntry {
  ref: string;
  /** One entry per irreducible unit: « 300 g » and « 2 tranches » sit side by side */
  amounts: BasketAmount[];
  /**
   * Where its buying criteria come from: the keys of the recipe lines that brought one
   * (`<recipe>:<group>:<ref>`, an ingredient's `noteKey`), without duplicates
   */
  notes: string[];
}

/** A foodstuff in the basket as a page shows it: its entry dressed in the reader's language. */
export interface BasketLine extends ScaleOptions {
  ref: string;
  /** Catalog name — at the market you look for the foodstuff, not for a recipe's wording */
  name: string;
  /** One entry per irreducible unit: « 300 g » and « 2 tranches » sit side by side */
  amounts: BasketAmount[];
  /** Buying criteria brought in by the recipes, without duplicates */
  notes: string[];
  /** Its supermarket aisle, from the catalog — what `walk` files it under */
  aisle?: Aisle;
  /** Its world zone, from the catalog — its aisle in a world grocery */
  zone?: WorldZone;
}

/**
 * Metric units folded to their base: what converts is summed, the rest sits side by side
 * on the line. A spoon is not a volume — 3 tbsp of nuoc-mâm and 20 ml of nuoc-mâm
 * remain two ways of measuring it, not a sum.
 */
const METRIC: Partial<Record<Unit, [number, Unit]>> = {
  g: [1, "g"],
  kg: [1000, "g"],
  ml: [1, "ml"],
  cl: [10, "ml"],
  dl: [100, "ml"],
  l: [1000, "ml"],
};

function toBase(qty: number, unit: Unit | ""): BasketAmount {
  const m = unit ? METRIC[unit] : undefined;
  return m ? { qty: qty * m[0], unit: m[1] } : { qty, unit };
}

/** Deep copy of the lines being touched — the basket stays a value, never mutated in place. */
function clone(basket: BasketEntry[]): BasketEntry[] {
  return basket.map((l) => ({
    ref: l.ref,
    amounts: l.amounts.map((a) => ({ ...a })),
    notes: [...l.notes],
  }));
}

/**
 * One making of a preparation — a base recipe another recipe calls for as an ingredient:
 * what it takes, and how much it gives.
 */
export interface Batch {
  /** What one batch takes, as its own recipe writes it — never scaled by the servings */
  items: Ingredient[];
  /**
   * What one batch gives (« 250 ml »), in a unit the calling line can be measured against.
   * Without it, or when the two don't compare, a line calls for one batch.
   */
  yield?: { qty: number; unit: Unit };
}

/**
 * The bounds the API keeps a basket to (#227): what a pour or a merge never writes past, or every
 * later write of the basket would be refused.
 */
export const MAX_BASKET_LINES = 300;
/** A line's buying criteria — the keys of the recipe lines that wrote them — at most. */
export const MAX_LINE_NOTES = 20;

/** What decides the scale and the name of the foodstuffs being added. */
export interface BasketOptions {
  /** Catalog: what isn't bought (`bought: false`) leaves no line */
  pantry?: Pantry;
  /** Number of servings displayed — quantities enter the basket at this scale */
  servings?: number;
  /** Number of servings the recipe is written for */
  baseServings?: number;
  /**
   * What is made, not bought, by `ref`: a line that cites one never enters the basket —
   * the ingredients of whole batches are poured in its place.
   */
  preparations?: Record<string, Batch>;
}

/**
 * How many makings a line calls for. Nobody makes two spoonfuls of garlic vinegar: it is
 * a whole batch, and a second one only when the line asks for more than the first gives.
 */
function batchesFor(qty: number, unit: Unit | "", batch: Batch): number {
  if (!batch.yield || !unit) return 1;
  // Here a spoon is a volume: it isn't being summed, only measured against the jar.
  const need = convert(qty, unit, batch.yield.unit);
  if (!need.ok || !(batch.yield.qty > 0)) return 1;
  // A hair over a whole batch is the arithmetic of scaling, not one more jar.
  return Math.max(1, Math.ceil(need.value / batch.yield.qty - 1e-9));
}

/**
 * Pours ingredients into the basket. Every call **adds**: coming back to a recipe and
 * clicking again doubles the quantity, like placing an order a second time. Grouping is
 * by `ref`, never by name — « gîte de bœuf » in one recipe and in another are the same
 * foodstuff even if they don't write it the same way.
 *
 * A line that cites a preparation (`preparations`) is made, not bought: it leaves no line
 * of its own, and what its batches take is poured instead — whole batches, each add its
 * own, like everything else here. A foodstuff that is never bought (`bought: false`, tap
 * water) leaves no line at all.
 */
export function addToBasket(
  basket: BasketEntry[],
  items: Ingredient[],
  opts: BasketOptions = {},
): BasketEntry[] {
  const { pantry, servings = 1, baseServings = 1, preparations } = opts;
  const next = clone(basket);
  const byRef = new Map(next.map((l) => [l.ref, l]));
  // `making` is the chain of preparations being poured: one that calls for itself, a slip
  // of the data, is then taken for an ordinary foodstuff instead of pouring forever.
  const pour = (list: Ingredient[], factor: number, making: string[]) => {
    for (const raw of list) {
      const batch = preparations?.[raw.ref];
      if (batch && !making.includes(raw.ref)) {
        const count = batchesFor(raw.qty * factor, raw.unit || "", batch);
        pour(batch.items, count, [...making, raw.ref]);
        continue;
      }
      // Tap water is in the recipe, never on the list.
      if (pantry?.[raw.ref]?.bought === false) continue;
      let line = byRef.get(raw.ref);
      if (!line) {
        // A full list takes no new foodstuff: the API keeps a basket to 300 lines.
        if (next.length >= MAX_BASKET_LINES) continue;
        line = { ref: raw.ref, amounts: [], notes: [] };
        next.push(line);
        byRef.set(raw.ref, line);
      }
      const add = toBase(raw.qty * factor, raw.unit || "");
      const slot = line.amounts.find((a) => a.unit === add.unit);
      if (slot) slot.qty += add.qty;
      else line.amounts.push(add);
      // The buying criterion follows by where it was written, never by its words; the gesture
      // (`prep`) stays on the recipe page: you don't buy beef sliced thin.
      if (
        raw.note &&
        raw.noteKey &&
        !line.notes.includes(raw.noteKey) &&
        line.notes.length < MAX_LINE_NOTES
      )
        line.notes.push(raw.noteKey);
    }
  };
  pour(items, servings / baseServings, []);
  return next;
}

/**
 * Pours ingredients into a basket some of whose lines are already checked — bought, « Déjà pris ».
 * An unchecked line sums as every add does; a checked line the pour touches restarts from what this
 * pour brings alone (its amounts and its criteria' keys) and leaves the checks: what was bought is
 * off the list, what the new recipe asks for is to buy (#226). The checks keep to the basket's refs,
 * each once, 300 at most.
 */
export function pourIntoBasket(
  basket: BasketEntry[],
  checked: readonly string[],
  items: Ingredient[],
  opts: BasketOptions = {},
): { basket: BasketEntry[]; checked: string[] } {
  const brought = new Set(addToBasket([], items, opts).map((l) => l.ref));
  const restarted = new Set(checked.filter((r) => brought.has(r)));
  const start = basket.map((l) =>
    restarted.has(l.ref) ? { ref: l.ref, amounts: [], notes: [] } : l,
  );
  const next = addToBasket(start, items, opts);
  const refs = new Set(next.map((l) => l.ref));
  return {
    basket: next,
    checked: [...new Set(checked)]
      .filter((r) => refs.has(r) && !restarted.has(r))
      .slice(0, MAX_BASKET_LINES),
  };
}

/** Removes a foodstuff from the basket — the whole line, across all recipes. */
export function removeFromBasket<L extends { ref: string }>(basket: L[], ref: string): L[] {
  return basket.filter((l) => l.ref !== ref);
}

/**
 * Two baskets made one — what a sign-in does with the list kept on the device and the list kept on
 * the account. A foodstuff on both sums its amounts unit by unit, its notes gathered without
 * duplicates; one on the device only joins the end, in the device's order. Nothing is rounded,
 * like every add. `added` counts the lines the device brought that the account didn't have.
 */
export function mergeBaskets(
  account: BasketEntry[],
  device: BasketEntry[],
): { basket: BasketEntry[]; added: number } {
  const out = clone(account);
  let added = 0;
  for (const line of device) {
    const into = out.find((l) => l.ref === line.ref);
    if (!into) {
      // A full list takes no new foodstuff: the API keeps a basket to 300 lines.
      if (out.length >= MAX_BASKET_LINES) continue;
      const kept = clone([line])[0]!;
      kept.notes = kept.notes.slice(0, MAX_LINE_NOTES);
      out.push(kept);
      added += 1;
      continue;
    }
    for (const a of line.amounts) {
      const same = into.amounts.find((b) => b.unit === a.unit);
      if (same) same.qty += a.qty;
      else into.amounts.push({ ...a });
    }
    for (const n of line.notes)
      if (!into.notes.includes(n) && into.notes.length < MAX_LINE_NOTES) into.notes.push(n);
  }
  return { basket: out, added };
}

/**
 * What gets written on a line: the formatted quantities (fractions, g → kg crossover,
 * calibers) and the name agreed to the count. The agreement follows the unitless quantity
 * if there is one — it's the one counting pieces —, otherwise the unit already carries the
 * plural mark. Written by the reader's grammar (French by default): the decimal comma or
 * point, the units' spelling, the agreement — the line's name is already in that language
 * (`dressBasket`).
 */
export function formatLine(
  line: BasketLine,
  grammar: Grammar = grammarOf(),
): { amounts: ScaledQty[]; name: string } {
  const amounts = line.amounts.map((a) => scaleQty(a.qty, a.unit, 1, 1, line, grammar));
  const bare = amounts.find((a) => !a.unit) ?? amounts[0];
  return { amounts, name: bare?.name ?? line.name };
}

/**
 * The basket as a page shows it, in the reader's language: each entry takes its foodstuff's name,
 * agreements, aisle and zone from `pantry` — the catalog in that language —, and its buying
 * criteria from `note`, which reads a recipe line's key in that language. Two keys that read the
 * same words are written once (« notes accumulate without duplicates »); a key `note` doesn't know
 * — its recipe or its line gone — writes nothing. An entry the pantry doesn't know is written by
 * its ref. Nothing is stored in words: a change of language dresses the same entries again.
 */
export function dressBasket(
  basket: readonly BasketEntry[],
  pantry: Pantry,
  note: (key: string) => string | undefined = () => undefined,
): BasketLine[] {
  return basket.map((entry) => {
    const food = pantry[entry.ref];
    const notes = [
      ...new Set(entry.notes.map(note).filter((n): n is string => !!n && n.length > 0)),
    ];
    return {
      ref: entry.ref,
      name: food?.name ?? entry.ref,
      plural: food?.plural,
      whole: food?.whole,
      caliber: food?.caliber,
      amounts: entry.amounts.map((a) => ({ ...a })),
      notes,
      aisle: food?.aisle,
      zone: food?.zone,
    };
  });
}

/** What the journal keeps of a basket line, whatever else it carried: its ref, amounts and keys. */
export function basketEntry(line: BasketEntry): BasketEntry {
  return {
    ref: line.ref,
    amounts: line.amounts.map((a) => ({ qty: a.qty, unit: a.unit })),
    notes: [...line.notes],
  };
}

/**
 * A basket poured and dressed at once, for the stories and the tests: each line's buying criterion
 * keyed by its own words, so it reads back as written. An app keys a note by the recipe line that
 * wrote it (`noteKey`) and dresses with its content.
 */
export function demoBasket(
  items: Ingredient[],
  opts: BasketOptions & { pantry: Pantry },
  start: BasketEntry[] = [],
): BasketLine[] {
  const keyed = items.map((i) => ({ ...i, noteKey: i.noteKey ?? i.note }));
  return dressBasket(addToBasket(start, keyed, opts), opts.pantry, (key) => key);
}
