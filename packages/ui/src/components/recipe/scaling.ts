// Logique de mise à l'échelle des ingrédients — arrondis intelligents, formats français.

/** Variante proposée à la place d'un ingrédient — « ou du piment de Cayenne ». */
export interface IngredientAlternative {
  name: string;
  /** Quantité propre à la variante — reprend celle de l'ingrédient si absente */
  qty?: number;
  /** Unité propre à la variante — reprend celle de l'ingrédient si absente */
  unit?: string;
  /** Nuance affichée quand la variante est choisie : « plus fort », « sans poisson » */
  note?: string;
}

export interface Ingredient {
  name: string;
  qty: number;
  unit: string;
  /** Nuance affichée à côté du nom : « bien mûre », « le plus doux » */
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
    name: alt.name,
    qty: alt.qty ?? ing.qty,
    unit: alt.unit ?? ing.unit,
    note: alt.note,
  };
}

export interface ScaledQty {
  qty: string;
  unit: string;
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

/** Met à l'échelle et formate une quantité. Retourne { qty, unit } affichables. */
export function scaleQty(
  qty: number,
  unit: string,
  servings: number,
  baseServings: number,
): ScaledQty {
  const v = (qty * servings) / baseServings;
  const u = (unit || "").trim();
  if (u === "œuf") {
    const whole = Math.floor(v + 1e-6),
      frac = v - whole;
    if (frac < 0.15) return { qty: String(Math.max(1, whole)), unit: plural("œuf", whole) };
    if (frac < 0.6) return { qty: `${whole} gros`, unit: plural("œuf", whole) };
    return { qty: String(whole + 1), unit: plural("œuf", whole + 1) };
  }
  if (u === "g" || u === "ml") {
    let r;
    if (v < 10) r = Math.round(v * 2) / 2;
    else if (v < 100) r = Math.round(v / 5) * 5;
    else r = Math.round(v / 10) * 10;
    if (r >= 1000) return { qty: frenchNum(r / 1000), unit: u === "g" ? "kg" : "l" };
    return { qty: frenchNum(r), unit: u };
  }
  if (u === "c. à s." || u === "c. à c." || COUNTABLE.some((c) => u.startsWith(c)) || u === "") {
    const r = Math.round(v * 4) / 4;
    return { qty: withFraction(r), unit: plural(u, r) };
  }
  return { qty: frenchNum(v), unit: plural(u, v) };
}

/** Jeu d'ingrédients de démonstration (Phở bò, base 4 personnes). */
export const DEMO_INGREDIENTS: Ingredient[] = [
  { name: "nouilles de riz bánh phở", qty: 400, unit: "g" },
  { name: "plat de côte de bœuf", qty: 800, unit: "g" },
  { name: "bouillon (os à moelle)", qty: 2000, unit: "ml" },
  { name: "oignon", qty: 2, unit: "oignon" },
  { name: "gingembre frais", qty: 60, unit: "g" },
  { name: "anis étoilé", qty: 3, unit: "pièce" },
  { name: "nuoc-mâm", qty: 3, unit: "c. à s." },
  { name: "œufs (pour le bò tái)", qty: 1.33, unit: "œuf" },
  { name: "coriandre & basilic thaï", qty: 1, unit: "botte" },
];

/** Le même Phở bò découpé en sous-préparations (base 4 personnes). */
export const DEMO_INGREDIENT_GROUPS: IngredientGroup[] = [
  {
    title: "Pour le bouillon",
    note: "À lancer la veille — il ne doit jamais bouillir, seulement frémir.",
    items: [
      { name: "os à moelle", qty: 1500, unit: "g" },
      { name: "plat de côte de bœuf", qty: 800, unit: "g" },
      { name: "eau", qty: 2000, unit: "ml" },
      { name: "oignon", qty: 2, unit: "oignon" },
      { name: "gingembre frais", qty: 60, unit: "g" },
      { name: "anis étoilé", qty: 3, unit: "pièce" },
      { name: "bâton de cannelle", qty: 1, unit: "bâton" },
      {
        name: "nuoc-mâm",
        qty: 3,
        unit: "c. à s.",
        alternatives: [{ name: "sauce soja claire", note: "sans poisson" }],
      },
    ],
  },
  {
    title: "Pour les bols",
    items: [
      { name: "nouilles de riz bánh phở", qty: 400, unit: "g" },
      { name: "gîte de bœuf à trancher fin", qty: 300, unit: "g" },
      { name: "œufs (pour le bò tái)", qty: 1.33, unit: "œuf" },
    ],
  },
  {
    title: "Pour le service",
    note: "Tout arrive cru sur la table, chacun compose son bol.",
    items: [
      { name: "coriandre & basilic thaï", qty: 1, unit: "botte" },
      { name: "germes de soja", qty: 150, unit: "g" },
      { name: "citron vert", qty: 2, unit: "citron" },
      {
        name: "piment oiseau",
        qty: 2,
        unit: "pièce",
        optional: true,
        alternatives: [{ name: "piment de Cayenne", qty: 0.5, unit: "c. à c.", note: "plus fort" }],
      },
    ],
  },
  {
    title: "Pour la sauce piquante",
    note: "Les puristes de Hanoï s'en passent — c'est une habitude du Sud.",
    optional: true,
    items: [
      { name: "sauce hoisin", qty: 2, unit: "c. à s." },
      { name: "sriracha", qty: 1, unit: "c. à s." },
    ],
  },
];
