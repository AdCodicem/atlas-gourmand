// Fusion des ingrédients dans le panier — regroupement par denrée, conversions métriques.
// Logique pure : aucun arrondi n'est fait ici. On additionne des nombres exacts et c'est
// l'affichage, tout à la fin, qui arrondit — sans quoi trois demi-cuillères vaudraient deux.

import {
  hydrateIngredient,
  scaleQty,
  type Aisle,
  type Ingredient,
  type Pantry,
  type ScaleOptions,
  type ScaledQty,
} from "../recipe/scaling";

/** Une quantité d'une denrée, dans une unité qui ne se convertit pas dans les autres. */
export interface BasketAmount {
  qty: number;
  unit: string;
}

/** Une denrée du panier : ce que plusieurs recettes ont additionné sous une même `ref`. */
export interface BasketLine extends ScaleOptions {
  ref: string;
  /** Nom du catalogue — au marché c'est la denrée qu'on cherche, pas la formulation d'une recette */
  name: string;
  /** Une entrée par unité irréductible : « 300 g » et « 2 tranches » cohabitent */
  amounts: BasketAmount[];
  /** Critères d'achat rapportés par les recettes, sans doublon */
  notes: string[];
  aisle?: Aisle;
}

/**
 * Unités métriques ramenées à leur base : ce qui se convertit s'additionne, le reste
 * cohabite sur la ligne. Une cuillère n'est pas un volume — 3 c. à s. de nuoc-mâm et
 * 20 ml de nuoc-mâm restent deux façons de le mesurer, pas une somme.
 */
const METRIC: Record<string, [number, string]> = {
  g: [1, "g"],
  kg: [1000, "g"],
  ml: [1, "ml"],
  cl: [10, "ml"],
  dl: [100, "ml"],
  l: [1000, "ml"],
};

function toBase(qty: number, unit: string): BasketAmount {
  const m = METRIC[unit];
  return m ? { qty: qty * m[0], unit: m[1] } : { qty, unit };
}

/** Copie profonde des lignes retouchées — le panier reste une valeur, jamais mutée sur place. */
function clone(basket: BasketLine[]): BasketLine[] {
  return basket.map((l) => ({
    ...l,
    amounts: l.amounts.map((a) => ({ ...a })),
    notes: [...l.notes],
  }));
}

/** Ce qui décide de l'échelle et du nom des denrées ajoutées. */
export interface BasketOptions {
  /** Catalogue : il donne le nom du panier, le rayon et les accords de la denrée */
  pantry?: Pantry;
  /** Nombre de personnes affiché — les quantités entrent au panier à cette échelle */
  servings?: number;
  /** Nombre de personnes pour lequel la recette est écrite */
  baseServings?: number;
}

/**
 * Verse des ingrédients dans le panier. Chaque appel **ajoute** : revenir sur une recette
 * et re-cliquer double la quantité, comme on repasse une commande. Le regroupement se fait
 * sur la `ref`, jamais sur le nom — « gîte de bœuf » d'une recette et d'une autre sont la
 * même denrée même si elles ne l'écrivent pas pareil.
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
    // Les accords de la denrée servent à écrire la quantité totale — la première recette
    // qui les apporte les fixe, les suivantes ne les contredisent pas.
    line.plural = line.plural ?? ing.plural;
    line.whole = line.whole ?? ing.whole;
    line.calibre = line.calibre ?? ing.calibre;
    const add = toBase(ing.qty * factor, (ing.unit || "").trim());
    const slot = line.amounts.find((a) => a.unit === add.unit);
    if (slot) slot.qty += add.qty;
    else line.amounts.push(add);
    // Le geste (`prep`) reste sur la page recette : on n'achète pas du bœuf tranché fin.
    if (ing.note && !line.notes.includes(ing.note)) line.notes.push(ing.note);
  }
  return next;
}

/** Retire une denrée du panier — la ligne entière, toutes recettes confondues. */
export function removeFromBasket(basket: BasketLine[], ref: string): BasketLine[] {
  return basket.filter((l) => l.ref !== ref);
}

/**
 * Ce qui s'écrit sur une ligne : les quantités mises en forme (fractions, bascule g → kg,
 * calibres) et le nom accordé au nombre. L'accord suit la quantité sans unité s'il y en a
 * une — c'est elle qui compte des pièces —, sinon l'unité porte déjà la marque du pluriel.
 */
export function formatLine(line: BasketLine): { amounts: ScaledQty[]; name: string } {
  const amounts = line.amounts.map((a) => scaleQty(a.qty, a.unit, 1, 1, line));
  const bare = amounts.find((a) => !a.unit) ?? amounts[0];
  return { amounts, name: bare?.name ?? line.name };
}
