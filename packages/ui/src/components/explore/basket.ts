// Merging ingredients into the basket — grouping by foodstuff, metric conversions.
// Pure logic: no rounding happens here. Exact numbers are summed and it's the display,
// at the very end, that rounds — otherwise three half-spoons would come to two.

import { grammarOf, type Grammar } from "../../i18n/grammar";
import { convert } from "../recipe/conversion";
import {
  hydrateIngredient,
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

/** A foodstuff in the basket: what several recipes have summed under the same `ref`. */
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
function clone(basket: BasketLine[]): BasketLine[] {
  return basket.map((l) => ({
    ...l,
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

/** What decides the scale and the name of the foodstuffs being added. */
export interface BasketOptions {
  /** Catalog: it provides the basket name, the aisle and the foodstuff's agreements */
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
  basket: BasketLine[],
  items: Ingredient[],
  opts: BasketOptions = {},
): BasketLine[] {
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
      const ing = hydrateIngredient(raw, pantry);
      const food = pantry?.[ing.ref];
      // Tap water is in the recipe, never on the list.
      if (food?.bought === false) continue;
      let line = byRef.get(ing.ref);
      if (!line) {
        line = {
          ref: ing.ref,
          name: food?.name ?? ing.name,
          amounts: [],
          notes: [],
          aisle: food?.aisle,
          zone: food?.zone,
        };
        next.push(line);
        byRef.set(ing.ref, line);
      }
      // The foodstuff's agreements are used to write the total quantity — the first recipe
      // that brings them sets them, the following ones don't contradict them.
      line.plural = line.plural ?? ing.plural;
      line.whole = line.whole ?? ing.whole;
      line.caliber = line.caliber ?? ing.caliber;
      const add = toBase(ing.qty * factor, ing.unit || "");
      const slot = line.amounts.find((a) => a.unit === add.unit);
      if (slot) slot.qty += add.qty;
      else line.amounts.push(add);
      // The gesture (`prep`) stays on the recipe page: you don't buy beef sliced thin.
      if (ing.note && !line.notes.includes(ing.note)) line.notes.push(ing.note);
    }
  };
  pour(items, servings / baseServings, []);
  return next;
}

/** Removes a foodstuff from the basket — the whole line, across all recipes. */
export function removeFromBasket(basket: BasketLine[], ref: string): BasketLine[] {
  return basket.filter((l) => l.ref !== ref);
}

/**
 * Two baskets made one — what a sign-in does with the list kept on the device and the list kept on
 * the account. A foodstuff on both sums its amounts unit by unit, its notes gathered without
 * duplicates; one on the device only joins the end, in the device's order. Nothing is rounded,
 * like every add. `added` counts the lines the device brought that the account didn't have.
 */
export function mergeBaskets(
  account: BasketLine[],
  device: BasketLine[],
): { basket: BasketLine[]; added: number } {
  const out = clone(account);
  let added = 0;
  for (const line of device) {
    const into = out.find((l) => l.ref === line.ref);
    if (!into) {
      out.push(clone([line])[0]);
      added += 1;
      continue;
    }
    for (const a of line.amounts) {
      const same = into.amounts.find((b) => b.unit === a.unit);
      if (same) same.qty += a.qty;
      else into.amounts.push({ ...a });
    }
    for (const n of line.notes) if (!into.notes.includes(n)) into.notes.push(n);
  }
  return { basket: out, added };
}

/**
 * What gets written on a line: the formatted quantities (fractions, g → kg crossover,
 * calibers) and the name agreed to the count. The agreement follows the unitless quantity
 * if there is one — it's the one counting pieces —, otherwise the unit already carries the
 * plural mark. Written by the reader's grammar (French by default): the decimal comma or
 * point, the units' spelling, the agreement — the line's name is already in that language
 * (`relabelBasket`).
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
 * The basket written in another language: each line takes its foodstuff's name and agreements
 * from `pantry` — the catalog in the language the reader has just switched to — and, with `note`,
 * its buying criteria translated one by one. Quantities, aisles and zones don't move: they are
 * the same foodstuff, bought in the same amounts. A line whose `ref` the pantry doesn't know keeps
 * its words.
 *
 * The agreements follow the catalog: `plural` is the language's own spelling (none in English
 * where French needed one), so it is replaced, never kept; `whole` and `caliber` are the
 * foodstuff's, kept when the catalog says nothing of them.
 */
export function relabelBasket(
  basket: BasketLine[],
  pantry: Pantry,
  note?: (note: string) => string,
): BasketLine[] {
  return basket.map((line) => {
    const food = pantry[line.ref];
    // Two criteria one language tells apart may read the same in another: still one note.
    const notes = note ? [...new Set(line.notes.map(note))] : [...line.notes];
    const amounts = line.amounts.map((a) => ({ ...a }));
    if (!food) return { ...line, amounts, notes };
    return {
      ...line,
      name: food.name,
      plural: food.plural,
      whole: food.whole ?? line.whole,
      caliber: food.caliber ?? line.caliber,
      amounts,
      notes,
    };
  });
}
