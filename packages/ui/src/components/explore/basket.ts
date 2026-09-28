// Merging ingredients into the basket — grouping by foodstuff, metric conversions.
// Pure logic: no rounding happens here. Exact numbers are summed and it's the display,
// at the very end, that rounds — otherwise three half-spoons would come to two.

import {
  hydrateIngredient,
  scaleQty,
  type Aisle,
  type Ingredient,
  type Pantry,
  type ScaleOptions,
  type ScaledQty,
  type Unit,
} from "../recipe/scaling";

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
  aisle?: Aisle;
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

/** What decides the scale and the name of the foodstuffs being added. */
export interface BasketOptions {
  /** Catalog: it provides the basket name, the aisle and the foodstuff's agreements */
  pantry?: Pantry;
  /** Number of servings displayed — quantities enter the basket at this scale */
  servings?: number;
  /** Number of servings the recipe is written for */
  baseServings?: number;
}

/**
 * Pours ingredients into the basket. Every call **adds**: coming back to a recipe and
 * clicking again doubles the quantity, like placing an order a second time. Grouping is
 * by `ref`, never by name — « gîte de bœuf » in one recipe and in another are the same
 * foodstuff even if they don't write it the same way.
 */
export function addToBasket(
  basket: BasketLine[],
  items: Ingredient[],
  opts: BasketOptions = {},
): BasketLine[] {
  const { pantry, servings = 1, baseServings = 1 } = opts;
  const factor = servings / baseServings;
  const next = clone(basket);
  const byRef = new Map(next.map((l) => [l.ref, l]));
  for (const raw of items) {
    const ing = hydrateIngredient(raw, pantry);
    const food = pantry?.[ing.ref];
    let line = byRef.get(ing.ref);
    if (!line) {
      line = {
        ref: ing.ref,
        name: food?.name ?? ing.name,
        amounts: [],
        notes: [],
        aisle: food?.aisle,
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
  return next;
}

/** Removes a foodstuff from the basket — the whole line, across all recipes. */
export function removeFromBasket(basket: BasketLine[], ref: string): BasketLine[] {
  return basket.filter((l) => l.ref !== ref);
}

/**
 * What gets written on a line: the formatted quantities (fractions, g → kg crossover,
 * calibers) and the name agreed to the count. The agreement follows the unitless quantity
 * if there is one — it's the one counting pieces —, otherwise the unit already carries the
 * plural mark.
 */
export function formatLine(line: BasketLine): { amounts: ScaledQty[]; name: string } {
  const amounts = line.amounts.map((a) => scaleQty(a.qty, a.unit, 1, 1, line));
  const bare = amounts.find((a) => !a.unit) ?? amounts[0];
  return { amounts, name: bare?.name ?? line.name };
}
