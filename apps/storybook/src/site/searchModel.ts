import {
  foldText,
  WORLD_ZONES,
  ZONE_LABELS,
  type FacetDef,
  type FacetSelection,
  type TreeNode,
  type WorldZone,
} from "@atlas-gourmand/ui";
import { countryZone, pantry, recipes, type DemoRecipe, type Season } from "./data";

/* ===== Values and their French labels ===== */

/** `[value, label]` for every facet whose values are a fixed list. */
export const VALUES = {
  course: [
    ["starter", "Entrée"],
    ["main", "Plat"],
    ["side", "Accompagnement"],
    ["soup", "Soupe"],
    ["salad", "Salade"],
    ["dessert", "Dessert"],
    ["snack", "Snack & en-cas"],
    ["breakfast", "Petit-déjeuner"],
    ["drink", "Boisson"],
    ["preparation", "Préparation"],
  ],
  spirit: [
    ["traditional", "Dans la tradition"],
    ["revisited", "Revisitée"],
    ["fusion", "Fusion"],
    ["family", "Recette de famille"],
    ["local", "Adaptée aux produits d'ici"],
    ["express", "Version express"],
    ["chef", "Recette de chef"],
    ["street", "Street food"],
    ["festive", "Recette de fête"],
  ],
  time: [
    ["20", "< 20 min"],
    ["45", "< 45 min"],
    ["90", "< 1 h 30"],
  ],
  ease: [
    ["1", "Très facile"],
    ["2", "Facile"],
    ["3", "Moyen"],
    ["4", "Exigeant"],
  ],
  cost: [
    ["1", "Petit budget"],
    ["2", "Raisonnable"],
    ["3", "Grandes occasions"],
  ],
  protein: [
    ["poultry", "Volaille"],
    ["pork", "Porc"],
    ["beef", "Bœuf"],
    ["lamb", "Agneau"],
    ["fish", "Poisson"],
    ["seafood", "Fruits de mer"],
    ["egg", "Œuf"],
    ["cheese", "Fromage"],
    ["legumes", "Légumineuses et tofu"],
    ["vegetables", "Légumes et céréales"],
  ],
  diet: [
    ["vegetarian", "Végétarien"],
    ["vegan", "Végan"],
    ["no-gluten", "Sans gluten"],
    ["no-milk", "Sans lactose"],
    ["no-pork", "Sans porc"],
  ],
  allergy: [
    ["no-nuts", "Sans fruits à coque"],
    ["no-peanut", "Sans arachide"],
    ["no-egg", "Sans œuf"],
    ["no-fish", "Sans poisson"],
    ["no-shellfish", "Sans crustacés"],
    ["no-soy", "Sans soja"],
    ["no-sesame", "Sans sésame"],
    ["no-celery", "Sans céleri"],
  ],
  spice: [
    ["0", "Pas piquant"],
    ["1", "Doux"],
    ["2", "Relevé"],
  ],
  cooking: [
    ["raw", "Sans cuisson"],
    ["simmered", "Mijoté"],
    ["baked", "Au four"],
    ["grilled", "Grillé"],
    ["sauteed", "Sauté, au wok"],
    ["fried", "Frit, poêlé"],
    ["steamed", "À la vapeur"],
    ["boiled", "Bouilli, poché"],
  ],
  season: [
    ["spring", "Printemps"],
    ["summer", "Été"],
    ["autumn", "Automne"],
    ["winter", "Hiver"],
  ],
  occasion: [
    ["weeknight", "Soir de semaine"],
    ["comfort", "Réconfort"],
    ["aperitif", "Apéro"],
    ["sharing", "À partager"],
    ["picnic", "Pique-nique"],
  ],
  ahead: [
    ["better-next-day", "Meilleur le lendemain"],
    ["keeps", "Se conserve plusieurs jours"],
    ["freezes", "Se congèle"],
    ["batch", "Batch cooking facile"],
  ],
  journal: [
    ["todo", "Pas encore cuisinée"],
    ["done", "Déjà tamponnée"],
    ["new", "D'un pays jamais goûté"],
  ],
} as const satisfies Record<string, ReadonlyArray<readonly [string, string]>>;

const label = (list: ReadonlyArray<readonly [string, string]>, v: string) =>
  list.find((x) => x[0] === v)?.[1] ?? v;

/** The facets of the column, in its order, with their titles. */
/** A diet's name, by its key — the search's « Régime et allergies » wording. */
export function dietLabel(key: string): string {
  return [...VALUES.diet, ...VALUES.allergy].find(([k]) => k === key)?.[1] ?? key;
}

/** The diets a reader can declare in their profile, in the order the profile lists them. */
export const PROFILE_DIETS = [
  "vegetarian",
  "vegan",
  "no-pork",
  "no-fish",
  "no-shellfish",
  "no-gluten",
  "no-milk",
  "no-peanut",
] as const;

export const PANELS = [
  ["course", "Au menu"],
  ["spirit", "Esprit"],
  ["time", "Temps"],
  ["ingredients", "Ingrédients"],
  ["place", "Pays et région"],
  ["ease", "Facilité"],
  ["cost", "Coût"],
  ["protein", "Protéine principale"],
  ["diet", "Régime et allergies"],
  ["spice", "Piquant"],
  ["cooking", "Cuisson"],
  ["season", "Saison"],
  ["occasion", "Occasion"],
  ["ahead", "À l'avance"],
  ["journal", "Ton carnet"],
] as const;
export type PanelId = (typeof PANELS)[number][0];

/** The engine's facets each panel holds — « Temps » holds two ceilings, « Ingrédients » two lists. */
export const PANEL_FACETS: Record<PanelId, string[]> = {
  course: ["course"],
  spirit: ["spirit"],
  time: ["total", "active"],
  ingredients: ["with", "without"],
  place: ["place"],
  ease: ["ease"],
  cost: ["cost"],
  protein: ["protein"],
  diet: ["diet"],
  spice: ["spice"],
  cooking: ["cooking"],
  season: ["season"],
  occasion: ["occasion"],
  ahead: ["ahead"],
  journal: ["journal"],
};

/** The season it is, in the northern hemisphere — where the journal's kitchen stands. */
export function currentSeason(d = new Date()): Season {
  const m = d.getMonth();
  return m < 2 || m === 11 ? "winter" : m < 5 ? "spring" : m < 8 ? "summer" : "autumn";
}
export const SEASON_NAME: Record<Season, string> = {
  spring: "printemps",
  summer: "été",
  autumn: "automne",
  winter: "hiver",
};

/* ===== Places: zone › country › region ===== */

/**
 * Keys of the « Pays et région » tree: `z:southeast-asia`, `k:VN`, `r:VN|hanoi` (the `regionId`), and `n:KR` for a country's
 * recipes that name no region — the box that keeps ticking every region from ticking the country.
 */
export function placeHit(r: DemoRecipe, key: string): boolean {
  const body = key.slice(2);
  switch (key[0]) {
    case "z":
      return countryZone[r.countryCode] === body;
    case "k":
      return r.countryCode === body;
    case "n":
      return r.countryCode === body && !r.region;
    default:
      return `${r.countryCode}|${r.regionId}` === body;
  }
}

const countryName = (cc: string) => recipes.find((r) => r.countryCode === cc)?.country ?? cc;

/** A place's name in the tree. */
export function placeLabel(key: string): string {
  const body = key.slice(2);
  if (key[0] === "z") return ZONE_LABELS[body as WorldZone] ?? body;
  if (key[0] === "k") return countryName(body);
  if (key[0] === "n") return "Sans région précise";
  const [cc, id] = body.split("|");
  return recipes.find((r) => r.countryCode === cc && r.regionId === id)?.region ?? id;
}

/** A place's name standing alone, out of the tree — as a tag. */
export function placeTag(key: string): string {
  return key[0] === "n" ? `${countryName(key.slice(2))}, sans région précise` : placeLabel(key);
}

/**
 * The tree, built from the recipes: the aisles' culinary zones in their order (those with a recipe),
 * countries and regions alphabetical.
 */
export const PLACE_TREE: TreeNode[] = WORLD_ZONES.map((id) => {
  const inside = recipes.filter((r) => countryZone[r.countryCode] === id);
  const codes = [...new Set(inside.map((r) => r.countryCode))].sort((a, b) =>
    foldText(countryName(a)).localeCompare(foldText(countryName(b))),
  );
  return {
    value: `z:${id}`,
    children: codes.map((cc) => {
      const mine = inside.filter((r) => r.countryCode === cc);
      const named = new Map(mine.flatMap((r) => (r.regionId ? [[r.regionId, r.region!]] : [])));
      const regions = [...named.keys()].sort((a, b) =>
        foldText(named.get(a)!).localeCompare(foldText(named.get(b)!)),
      );
      const rest = regions.length > 0 && mine.some((r) => !r.region);
      return {
        value: `k:${cc}`,
        children: [
          ...regions.map((rg) => ({ value: `r:${cc}|${rg}` })),
          ...(rest ? [{ value: `n:${cc}` }] : []),
        ],
      };
    }),
  };
}).filter((c) => c.children.length > 0);

/* ===== The facets, as the engine sees them ===== */

/** What the facets need to know about the reader. */
export interface SearchContext {
  isCooked: (id: string) => boolean;
  /** Countries with at least one stamped recipe */
  tasted: ReadonlySet<string>;
  season: Season;
}

const ALLERGEN_OF: Record<string, string> = {
  "no-gluten": "gluten",
  "no-milk": "milk",
  "no-nuts": "nuts",
  "no-peanut": "peanut",
  "no-egg": "egg",
  "no-fish": "fish",
  "no-shellfish": "shellfish",
  "no-soy": "soy",
  "no-sesame": "sesame",
  "no-celery": "celery",
};

export function searchFacets(ctx: SearchContext): FacetDef<DemoRecipe>[] {
  return [
    { id: "course", match: (r, v) => r.facets.courses.includes(v as never) },
    { id: "spirit", match: (r, v) => r.facets.spirit.includes(v as never) },
    // a ceiling: one pill at a time, « under it » passes
    { id: "total", match: (r, v) => r.facets.minutes.total <= Number(v) },
    { id: "active", match: (r, v) => r.facets.minutes.active <= Number(v) },
    // every « avec » required, every « sans » excluded
    { id: "with", mode: "all", match: (r, v) => r.facets.ingredients.includes(v) },
    { id: "without", mode: "all", match: (r, v) => !r.facets.ingredients.includes(v) },
    { id: "place", match: placeHit },
    { id: "ease", match: (r, v) => r.facets.ease === Number(v) },
    { id: "cost", match: (r, v) => r.facets.cost === Number(v) },
    { id: "protein", match: (r, v) => r.facets.protein === v },
    // every box of the diet adds a demand
    {
      id: "diet",
      mode: "all",
      match: (r, v) => {
        if (v === "vegetarian") return r.facets.diet === "vegetarian" || r.facets.diet === "vegan";
        if (v === "vegan") return r.facets.diet === "vegan";
        if (v === "no-pork") return !r.facets.pork;
        return !r.facets.allergens.includes(ALLERGEN_OF[v] as never);
      },
    },
    { id: "spice", match: (r, v) => r.facets.spice <= Number(v) },
    { id: "cooking", match: (r, v) => r.facets.cooking.includes(v as never) },
    // a dish of all year goes with every season
    {
      id: "season",
      match: (r, v) =>
        !r.facets.seasons.length ||
        r.facets.seasons.includes((v === "now" ? ctx.season : v) as Season),
    },
    { id: "occasion", match: (r, v) => r.facets.occasions.includes(v as never) },
    { id: "ahead", match: (r, v) => r.facets.ahead.includes(v as never) },
    {
      id: "journal",
      match: (r, v) =>
        v === "todo"
          ? !ctx.isCooked(r.id)
          : v === "done"
            ? ctx.isCooked(r.id)
            : !ctx.tasted.has(r.countryCode),
    },
  ];
}

/* ===== The typed query ===== */

/** Whether a recipe answers the typed words: its names, description, places, ingredients. */
export function queryHit(r: DemoRecipe, q: string): boolean {
  if (!q) return true;
  const texts = [
    r.title,
    r.native,
    r.subtitle,
    r.country,
    r.region,
    ...r.facets.ingredients.map((ref) => pantry[ref]?.name),
  ];
  return texts.some((t) => t && foldText(t).includes(q));
}

/* ===== Tags ===== */

const minutes = (v: string) => (v === "90" ? "1 h 30" : `${v} min`);

/** A ticked value's tag, standing alone above the results. */
export function tagLabel(facet: string, v: string, ctx: SearchContext): string {
  switch (facet) {
    case "total":
      return `< ${minutes(v)} au total`;
    case "active":
      return `< ${minutes(v)} aux fourneaux`;
    case "with":
      return `avec ${pantry[v]?.name ?? v}`;
    case "without":
      return `sans ${pantry[v]?.name ?? v}`;
    case "place":
      return placeTag(v);
    case "spice":
      return v === "0" ? "Pas piquant" : `Au plus ${label(VALUES.spice, v).toLowerCase()}`;
    case "season":
      return v === "now" ? `De saison (${SEASON_NAME[ctx.season]})` : label(VALUES.season, v);
    case "diet":
      return label([...VALUES.diet, ...VALUES.allergy], v);
    default:
      return label(
        (VALUES as Record<string, ReadonlyArray<readonly [string, string]>>)[facet] ?? [],
        v,
      );
  }
}

/** The panels whose values AND together — their tags are joined by « ET ». */
export const AND_PANELS: ReadonlySet<PanelId> = new Set(["time", "ingredients", "diet"]);

/** The selection, emptied. */
export const EMPTY: FacetSelection = Object.fromEntries(
  Object.values(PANEL_FACETS)
    .flat()
    .map((id) => [id, []]),
);

/* ===== Sorting ===== */

export type SortId = "relevance" | "quick" | "easy" | "cheap" | "discovery";

export function sortRecipes(list: DemoRecipe[], sort: SortId, ctx: SearchContext): DemoRecipe[] {
  const f = (r: DemoRecipe) => r.facets;
  const by: Record<Exclude<SortId, "relevance">, (a: DemoRecipe, b: DemoRecipe) => number> = {
    quick: (a, b) => f(a).minutes.total - f(b).minutes.total,
    easy: (a, b) => f(a).ease - f(b).ease || f(a).minutes.active - f(b).minutes.active,
    cheap: (a, b) => f(a).cost - f(b).cost || f(a).minutes.total - f(b).minutes.total,
    // what you haven't cooked first, from countries you haven't tasted first
    discovery: (a, b) =>
      Number(ctx.isCooked(a.id)) - Number(ctx.isCooked(b.id)) ||
      Number(ctx.tasted.has(a.countryCode)) - Number(ctx.tasted.has(b.countryCode)),
  };
  return sort === "relevance" ? list : [...list].sort(by[sort]);
}

/** A time written as the journal writes it: « 45 min », « 2 h 30 », « 3 jours ». */
export function formatMinutes(m: number): string {
  if (m >= 1440) {
    const d = Math.round(m / 1440);
    return `${d} jour${d > 1 ? "s" : ""}`;
  }
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${h} h${mm ? ` ${mm < 10 ? "0" : ""}${mm}` : ""}`;
}

export const EASE_LABEL: Record<number, string> = {
  1: "Très facile",
  2: "Facile",
  3: "Moyen",
  4: "Exigeant",
};
export const COST_LABEL: Record<number, string> = {
  1: "Petit budget",
  2: "Budget raisonnable",
  3: "Grandes occasions",
};
export const SPICE_LABEL: Record<number, string> = { 1: "Doux", 2: "Relevé", 3: "Brûlant" };

/** Keywords that call up a protein from the search field (« poulet » → Volaille). */
export const PROTEIN_WORDS: Record<string, string[]> = {
  poultry: ["poulet", "dinde", "canard", "volaille", "poule"],
  pork: ["porc", "cochon", "lard", "jambon"],
  beef: ["bœuf", "veau"],
  lamb: ["agneau", "mouton"],
  fish: ["poisson", "morue", "cabillaud", "thon"],
  seafood: ["crevette", "fruits de mer", "calamar", "moule"],
  egg: ["œuf"],
  cheese: ["fromage"],
  legumes: ["lentille", "pois chiche", "haricot", "tofu"],
  vegetables: ["légume"],
};
