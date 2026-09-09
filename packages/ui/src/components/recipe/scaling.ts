// Logique de mise à l'échelle des ingrédients — arrondis intelligents, formats français.

/** Ce qui, en plus de la quantité, décide de l'arrondi et de l'accord au nombre. */
export interface ScaleOptions {
  /** Nom de l'ingrédient — accordé au nombre quand la quantité n'a pas d'unité */
  name?: string;
  /** Pluriel écrit à la main quand l'accord automatique se trompe : « piments oiseau » */
  plural?: string;
  /**
   * Denrée qui ne se coupe pas en deux : arrondi à l'entier, jamais moins d'une pièce.
   * Sans calibre le nombre reste nu — « 4 anis étoilés ».
   */
  whole?: boolean;
  /**
   * Denrée qui se vend en calibres : l'écart d'arrondi se rattrape sur la taille —
   * « 1 gros œuf » quand on arrondit vers le bas, « 3 petits œufs » vers le haut.
   * Implique `whole` ; `"f"` accorde le calibre au féminin (« 1 grosse tomate »).
   */
  calibre?: boolean | "f";
}

/** Rayon où la denrée s'achète — le panier le retient, il ne s'en sert pas encore pour trier. */
export type Aisle =
  "primeur" | "boucherie" | "poissonnerie" | "crèmerie" | "épicerie" | "boulangerie" | "cave";

/**
 * Une denrée du catalogue : ce qui est vrai d'elle quelle que soit la recette — son nom,
 * son accord, sa façon de se compter, son rayon. Les recettes n'en citent que la `ref`,
 * et c'est cette clé qui les réunit dans le panier.
 */
export interface Foodstuff extends ScaleOptions {
  name: string;
  aisle: Aisle;
}

/** Catalogue des denrées, indexé par `ref`. Vit du côté des données, pas du design system. */
export type Pantry = Record<string, Foodstuff>;

/** Variante proposée à la place d'un ingrédient — « ou du piment de Cayenne ». */
export interface IngredientAlternative extends ScaleOptions {
  /** Autre denrée, donc autre clé de catalogue — c'est elle qui ira au panier */
  ref: string;
  /** Nom écrit par la recette — hérité du catalogue s'il est absent */
  name?: string;
  /** Quantité propre à la variante — reprend celle de l'ingrédient si absente */
  qty?: number;
  /** Unité propre à la variante — reprend celle de l'ingrédient si absente ("" pour l'ôter) */
  unit?: string;
  /** Geste propre à la variante — jamais hérité de l'ingrédient : la denrée a changé */
  prep?: string;
  /** Nuance affichée quand la variante est choisie : « plus fort », « sans poisson » */
  note?: string;
}

export interface Ingredient extends ScaleOptions {
  /** Clé de la denrée au catalogue — deux recettes qui la partagent s'additionnent au panier */
  ref: string;
  /** Nom écrit par la recette — hérité du catalogue s'il est absent, la recette a le dernier mot */
  name?: string;
  qty: number;
  /**
   * Unité de mesure (g, ml, c. à s., botte…). Absente, la quantité se compte en pièces :
   * rien ne s'écrit à droite du nombre et c'est le nom qui s'accorde — « 2 citrons verts ».
   */
  unit?: string;
  /**
   * Geste ou usage propres à cette recette : « à trancher fin », « pour le bò tái ».
   * S'écrit en italique à côté du nom et ne suit jamais la denrée au panier —
   * on n'achète pas du bœuf tranché fin, on achète du bœuf.
   */
  prep?: string;
  /**
   * Critère d'achat affiché à côté du nom : « bien mûre », « le plus doux ».
   * Il porte sur la denrée elle-même : le panier le reprend.
   */
  note?: string;
  /** Facultatif : marqué FACULTATIF et décochable — décoché, il sort de la sélection */
  optional?: boolean;
  /** Décoché au premier rendu (défaut true) — sans effet sans `optional` */
  defaultIncluded?: boolean;
  /** Variantes au choix — l'ingrédient lui-même reste la première option de la bascule */
  alternatives?: IngredientAlternative[];
}

/** Sous-préparation d'une recette — bouillon, sauce d'accompagnement, garniture de service. */
export interface IngredientGroup {
  /** Titre manuscrit, en minuscules : « Pour le bouillon », « Pour la sauce nuoc-mâm » */
  title: string;
  items: Ingredient[];
  /** Aparté sous le titre : « à lancer la veille », « se garde 3 jours au frais » */
  note?: string;
  /** Groupe ouvert au premier rendu (défaut true) — sans effet sans `collapsible` */
  defaultOpen?: boolean;
  /** Sous-préparation entière facultative : une seule case pour tout le groupe */
  optional?: boolean;
  /** Groupe décoché au premier rendu (défaut true) — sans effet sans `optional` */
  defaultIncluded?: boolean;
}

/** Ingrédient tel qu'il est retenu à l'écran : variante choisie substituée à l'ingrédient. */
export function resolveIngredient(ing: Ingredient, pick = 0): Ingredient {
  const alt = ing.alternatives?.[pick - 1];
  if (!alt) return ing;
  return {
    ...ing,
    ref: alt.ref,
    name: alt.name,
    qty: alt.qty ?? ing.qty,
    unit: alt.unit ?? ing.unit,
    // Le nom a changé : un pluriel écrit à la main pour l'ingrédient ne lui vaut plus rien.
    plural: alt.plural,
    whole: alt.whole ?? ing.whole,
    calibre: alt.calibre ?? ing.calibre,
    // La denrée a changé, donc le geste aussi : on ne tranche pas fin de la sauce soja.
    prep: alt.prep,
    note: alt.note,
  };
}

/**
 * Ingrédient complété par le catalogue : le nom et les accords de la denrée descendent
 * dans la recette, qui garde le dernier mot sur chacun (« l'orthographe du carnet gagne »).
 * Sans catalogue, l'ingrédient se suffit ; à défaut de nom, la `ref` s'écrit telle quelle.
 */
export function hydrateIngredient<T extends Ingredient>(
  ing: T,
  pantry?: Pantry,
): T & Ingredient & { name: string } {
  const f = pantry?.[ing.ref];
  return {
    ...ing,
    name: ing.name ?? f?.name ?? ing.ref,
    plural: ing.plural ?? f?.plural,
    whole: ing.whole ?? f?.whole,
    calibre: ing.calibre ?? f?.calibre,
  };
}

export interface ScaledQty {
  qty: string;
  unit: string;
  /** Nom accordé au nombre — rendu dès que `name` est passé en option */
  name?: string;
}

const FRACTIONS: Array<[number, string]> = [
  [0, ""],
  [0.25, "¼"],
  [0.33, "⅓"],
  [0.5, "½"],
  [0.67, "⅔"],
  [0.75, "¾"],
  [1, ""],
];
const COUNTABLE = [
  "gousse",
  "feuille",
  "branche",
  "bâton",
  "tige",
  "brin",
  "citron",
  "oignon",
  "botte",
  "pièce",
  "tranche",
  "galette",
  "tortilla",
];

/** Mots après lesquels l'accord s'arrête : « bâtons de cannelle », « œufs (pour le bò tái) ». */
const STOP_WORDS = new Set([
  "de",
  "du",
  "des",
  "à",
  "au",
  "aux",
  "en",
  "pour",
  "avec",
  "sans",
  "et",
  "ou",
  "&",
  "dans",
  "sur",
  "par",
  "le",
  "la",
  "les",
]);
/** Pluriels irréguliers qu'on croise en cuisine — le reste suit les règles générales. */
const AL_EN_S = new Set(["bal", "carnaval", "festival", "récital", "régal", "chacal"]);
const OU_EN_X = new Set(["bijou", "caillou", "chou", "genou", "hibou", "joujou", "pou"]);
const EU_EN_S = new Set(["pneu", "bleu", "émeu", "landau", "sarrau"]);

function pluralWord(w: string): string {
  const l = w.toLocaleLowerCase("fr");
  if (/[sxz]$/.test(l)) return w;
  if (/al$/.test(l) && !AL_EN_S.has(l)) return w.slice(0, -2) + "aux";
  if (/(eau|au|eu)$/.test(l)) return EU_EN_S.has(l) ? w + "s" : w + "x";
  if (/ou$/.test(l)) return OU_EN_X.has(l) ? w + "x" : w + "s";
  return w + "s";
}

/**
 * Accorde un nom d'ingrédient au nombre : chaque mot prend la marque du pluriel jusqu'à
 * la première préposition, élision ou parenthèse — « citron vert » → « citrons verts »,
 * « bâton de cannelle » → « bâtons de cannelle », « œuf (pour le bò tái) » → « œufs
 * (pour le bò tái) ». `override` court-circuite la règle pour les appositions qu'elle
 * sur-accorderait (« piments oiseau »).
 */
export function pluralName(name: string, count: number, override?: string): string {
  if (count < 2) return name;
  if (override) return override;
  let done = false;
  return name
    .split(" ")
    .map((w) => {
      if (done) return w;
      const l = w.toLocaleLowerCase("fr");
      if (STOP_WORDS.has(l) || /^[dl]['’]/.test(l) || w.startsWith("(")) {
        done = true;
        return w;
      }
      return pluralWord(w);
    })
    .join(" ");
}

function nearestFraction(frac: number): [number, string] {
  let best = FRACTIONS[0];
  for (const f of FRACTIONS) if (Math.abs(f[0] - frac) < Math.abs(best[0] - frac)) best = f;
  return best;
}
function frenchNum(n: number, dec = 1): string {
  const r = Math.round(n * 10 ** dec) / 10 ** dec;
  return String(r).replace(".", ",");
}
function withFraction(v: number): string {
  const whole = Math.floor(v + 1e-6);
  const [fv, glyph] = nearestFraction(v - whole);
  const w = whole + (fv === 1 ? 1 : 0);
  if (fv === 0 || fv === 1) return w === 0 ? "0" : String(w);
  return w === 0 ? glyph : `${w} ${glyph}`;
}
function plural(unit: string, v: number): string {
  if (!unit || v < 2) return unit;
  if (/^(g|kg|ml|cl|l|c\. à s\.|c\. à c\.)$/.test(unit)) return unit;
  return unit.endsWith("s") || unit.endsWith("x") ? unit : unit + "s";
}

/** L'accord porte sur l'unité quand il y en a une, sur le nom de l'ingrédient sinon. */
function agree(qty: string, unit: string, count: number, opts: ScaleOptions): ScaledQty {
  const u = plural(unit, count);
  if (opts.name === undefined) return { qty, unit: u };
  return { qty, unit: u, name: u ? opts.name : pluralName(opts.name, count, opts.plural) };
}

/** Met à l'échelle et formate une quantité. Retourne { qty, unit, name } affichables. */
export function scaleQty(
  qty: number,
  unit: string | undefined,
  servings: number,
  baseServings: number,
  opts: ScaleOptions = {},
): ScaledQty {
  const v = (qty * servings) / baseServings;
  const u = (unit || "").trim();
  // Denrée indivisible : pas de demi-pièce, jamais moins d'une. Ce qui se vend en calibres
  // rattrape l'écart sur la taille — au-delà d'un sixième de pièce, en deçà ça ne se voit pas.
  if (opts.whole || opts.calibre) {
    const n = Math.floor(v + 1e-6);
    const frac = v - n;
    const rounded = frac < 0.6 ? n : n + 1;
    const c = Math.max(1, rounded);
    // Sous la pièce on en sert une quand même : aucun calibre ne rattrape cet écart-là.
    const gap = rounded < 1 ? 0 : v - c;
    const fem = opts.calibre === "f";
    const size = gap > 0 ? (fem ? "grosse" : "gros") : fem ? "petite" : "petit";
    const q = opts.calibre && Math.abs(gap) >= 0.15 ? `${c} ${plural(size, c)}` : String(c);
    return agree(q, u, c, opts);
  }
  if (u === "g" || u === "ml") {
    let r;
    if (v < 10) r = Math.round(v * 2) / 2;
    else if (v < 100) r = Math.round(v / 5) * 5;
    else r = Math.round(v / 10) * 10;
    if (r >= 1000) return agree(frenchNum(r / 1000), u === "g" ? "kg" : "l", r / 1000, opts);
    return agree(frenchNum(r), u, r, opts);
  }
  if (u === "c. à s." || u === "c. à c." || COUNTABLE.some((c) => u.startsWith(c)) || u === "") {
    const r = Math.round(v * 4) / 4;
    return agree(withFraction(r), u, r, opts);
  }
  return agree(frenchNum(v), u, v, opts);
}

/**
 * Catalogue de démonstration. Les accords (`plural`, `whole`, `calibre`) y sont écrits une
 * fois pour toutes : l'anis étoilé ne se coupe pas, l'œuf se vend en calibres, le piment
 * oiseau ne s'accorde pas sur son apposition — c'est vrai de la denrée, pas de la recette.
 */
export const DEMO_PANTRY: Pantry = {
  "nouilles-banh-pho": { name: "nouilles de riz bánh phở", aisle: "épicerie" },
  "plat-de-cote": { name: "plat de côte de bœuf", aisle: "boucherie" },
  "os-a-moelle": { name: "os à moelle", aisle: "boucherie" },
  "gite-de-boeuf": { name: "gîte de bœuf", aisle: "boucherie" },
  eau: { name: "eau", aisle: "épicerie" },
  oignon: { name: "oignon", aisle: "primeur" },
  gingembre: { name: "gingembre frais", aisle: "primeur" },
  "anis-etoile": { name: "anis étoilé", aisle: "épicerie", whole: true },
  "baton-cannelle": { name: "bâton de cannelle", aisle: "épicerie" },
  "nuoc-mam": { name: "nuoc-mâm", aisle: "épicerie" },
  "sauce-soja": { name: "sauce soja claire", aisle: "épicerie" },
  oeuf: { name: "œuf", aisle: "crèmerie", calibre: true },
  tomate: { name: "tomate", aisle: "primeur", calibre: "f" },
  "coriandre-basilic": { name: "coriandre & basilic thaï", aisle: "primeur" },
  "germes-de-soja": { name: "germes de soja", aisle: "primeur" },
  "citron-vert": { name: "citron vert", aisle: "primeur" },
  "piment-oiseau": { name: "piment oiseau", aisle: "primeur", plural: "piments oiseau" },
  "piment-cayenne": { name: "piment de Cayenne", aisle: "épicerie" },
  "piment-espelette": { name: "piment d'Espelette", aisle: "épicerie" },
  "paprika-fume": { name: "paprika fumé", aisle: "épicerie" },
  "crevettes-sechees": { name: "crevettes séchées", aisle: "épicerie" },
  "sauce-hoisin": { name: "sauce hoisin", aisle: "épicerie" },
  sriracha: { name: "sriracha", aisle: "épicerie" },
};

/** Jeu d'ingrédients de démonstration (Phở bò, base 4 personnes). */
export const DEMO_INGREDIENTS: Ingredient[] = [
  { ref: "nouilles-banh-pho", qty: 400, unit: "g" },
  { ref: "plat-de-cote", qty: 800, unit: "g" },
  { ref: "eau", qty: 2000, unit: "ml", prep: "pour le bouillon" },
  { ref: "oignon", qty: 2 },
  { ref: "gingembre", qty: 60, unit: "g" },
  { ref: "anis-etoile", qty: 3 },
  { ref: "nuoc-mam", qty: 3, unit: "c. à s." },
  { ref: "oeuf", qty: 1.33, prep: "pour le bò tái" },
  { ref: "coriandre-basilic", qty: 1, unit: "botte" },
];

/** Le même Phở bò découpé en sous-préparations (base 4 personnes). */
export const DEMO_INGREDIENT_GROUPS: IngredientGroup[] = [
  {
    title: "Pour le bouillon",
    note: "À lancer la veille — il ne doit jamais bouillir, seulement frémir.",
    items: [
      { ref: "os-a-moelle", qty: 1500, unit: "g" },
      { ref: "plat-de-cote", qty: 800, unit: "g" },
      { ref: "eau", qty: 2000, unit: "ml" },
      { ref: "oignon", qty: 2, prep: "à griller à sec" },
      { ref: "gingembre", qty: 60, unit: "g" },
      { ref: "anis-etoile", qty: 3 },
      { ref: "baton-cannelle", qty: 1 },
      {
        ref: "nuoc-mam",
        qty: 3,
        unit: "c. à s.",
        alternatives: [{ ref: "sauce-soja", note: "sans poisson" }],
      },
    ],
  },
  {
    title: "Pour les bols",
    items: [
      { ref: "nouilles-banh-pho", qty: 400, unit: "g" },
      { ref: "gite-de-boeuf", qty: 300, unit: "g", prep: "à trancher fin" },
      { ref: "oeuf", qty: 1.33, prep: "pour le bò tái" },
    ],
  },
  {
    title: "Pour le service",
    note: "Tout arrive cru sur la table, chacun compose son bol.",
    items: [
      { ref: "coriandre-basilic", qty: 1, unit: "botte" },
      { ref: "germes-de-soja", qty: 150, unit: "g" },
      { ref: "citron-vert", qty: 2 },
      {
        ref: "piment-oiseau",
        qty: 2,
        optional: true,
        alternatives: [{ ref: "piment-cayenne", qty: 0.5, unit: "c. à c.", note: "plus fort" }],
      },
    ],
  },
  {
    title: "Pour la sauce piquante",
    note: "Les puristes de Hanoï s'en passent — c'est une habitude du Sud.",
    optional: true,
    items: [
      { ref: "sauce-hoisin", qty: 2, unit: "c. à s." },
      { ref: "sriracha", qty: 1, unit: "c. à s." },
    ],
  },
];
