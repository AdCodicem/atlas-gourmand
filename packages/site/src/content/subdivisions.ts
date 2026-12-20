/*
 * Where a recipe lies, below its country — the subdivisions of the countries the journal details
 * and the terroirs of its recipes (ADR 0016). Structure only: ids, parents, slugs, outlines; the
 * names are each language's (`content/<lang>/places.ts`, `subdivisions`). The geometry the maps
 * draw is `@atlas-gourmand/ui/subdivisions`' — keyed by the same ISO 3166-2 codes, which
 * `subdivisions.test.ts` checks against it.
 */

/** A subdivision of a detailed country: France's regions, then their departments. */
export interface SubdivisionStructure {
  /** ISO 3166-2 code — « FR-HDF » for a region, « FR-59 » for a department */
  id: string;
  /** The subdivision above it — a department's region; none at the top rung */
  parent?: string;
  /** Its explore page's address segment, per language — hierarchical, under its country's */
  slugs: { fr: string; en: string };
}

/** A country the journal details: its explore page's segment, and its subdivisions. */
export interface DetailedCountry {
  slugs: { fr: string; en: string };
  /** Top rung first, each region followed by its departments, alphabetical in French */
  subdivisions: SubdivisionStructure[];
}

/**
 * The countries detailed below their country's rung — France, metropolitan: its thirteen regions
 * and ninety-six departments. Another country joins with its subdivisions here, its names in the
 * text modules and its geometry generated in `@atlas-gourmand/ui/subdivisions`.
 */
export const DETAILED_COUNTRIES: Record<string, DetailedCountry> = {
  FR: {
    slugs: { fr: "france", en: "france" },
    subdivisions: [
      { id: "FR-ARA", slugs: { fr: "auvergne-rhone-alpes", en: "auvergne-rhone-alpes" } },
      { id: "FR-01", parent: "FR-ARA", slugs: { fr: "ain", en: "ain" } },
      { id: "FR-03", parent: "FR-ARA", slugs: { fr: "allier", en: "allier" } },
      { id: "FR-07", parent: "FR-ARA", slugs: { fr: "ardeche", en: "ardeche" } },
      { id: "FR-15", parent: "FR-ARA", slugs: { fr: "cantal", en: "cantal" } },
      { id: "FR-26", parent: "FR-ARA", slugs: { fr: "drome", en: "drome" } },
      { id: "FR-43", parent: "FR-ARA", slugs: { fr: "haute-loire", en: "haute-loire" } },
      { id: "FR-74", parent: "FR-ARA", slugs: { fr: "haute-savoie", en: "haute-savoie" } },
      { id: "FR-38", parent: "FR-ARA", slugs: { fr: "isere", en: "isere" } },
      { id: "FR-42", parent: "FR-ARA", slugs: { fr: "loire", en: "loire" } },
      { id: "FR-63", parent: "FR-ARA", slugs: { fr: "puy-de-dome", en: "puy-de-dome" } },
      { id: "FR-69", parent: "FR-ARA", slugs: { fr: "rhone", en: "rhone" } },
      { id: "FR-73", parent: "FR-ARA", slugs: { fr: "savoie", en: "savoie" } },
      { id: "FR-BFC", slugs: { fr: "bourgogne-franche-comte", en: "bourgogne-franche-comte" } },
      { id: "FR-21", parent: "FR-BFC", slugs: { fr: "cote-d-or", en: "cote-d-or" } },
      { id: "FR-25", parent: "FR-BFC", slugs: { fr: "doubs", en: "doubs" } },
      { id: "FR-70", parent: "FR-BFC", slugs: { fr: "haute-saone", en: "haute-saone" } },
      { id: "FR-39", parent: "FR-BFC", slugs: { fr: "jura", en: "jura" } },
      { id: "FR-58", parent: "FR-BFC", slugs: { fr: "nievre", en: "nievre" } },
      { id: "FR-71", parent: "FR-BFC", slugs: { fr: "saone-et-loire", en: "saone-et-loire" } },
      {
        id: "FR-90",
        parent: "FR-BFC",
        slugs: { fr: "territoire-de-belfort", en: "territoire-de-belfort" },
      },
      { id: "FR-89", parent: "FR-BFC", slugs: { fr: "yonne", en: "yonne" } },
      { id: "FR-BRE", slugs: { fr: "bretagne", en: "brittany" } },
      { id: "FR-22", parent: "FR-BRE", slugs: { fr: "cotes-d-armor", en: "cotes-d-armor" } },
      { id: "FR-29", parent: "FR-BRE", slugs: { fr: "finistere", en: "finistere" } },
      { id: "FR-35", parent: "FR-BRE", slugs: { fr: "ille-et-vilaine", en: "ille-et-vilaine" } },
      { id: "FR-56", parent: "FR-BRE", slugs: { fr: "morbihan", en: "morbihan" } },
      { id: "FR-CVL", slugs: { fr: "centre-val-de-loire", en: "centre-val-de-loire" } },
      { id: "FR-18", parent: "FR-CVL", slugs: { fr: "cher", en: "cher" } },
      { id: "FR-28", parent: "FR-CVL", slugs: { fr: "eure-et-loir", en: "eure-et-loir" } },
      { id: "FR-36", parent: "FR-CVL", slugs: { fr: "indre", en: "indre" } },
      { id: "FR-37", parent: "FR-CVL", slugs: { fr: "indre-et-loire", en: "indre-et-loire" } },
      { id: "FR-41", parent: "FR-CVL", slugs: { fr: "loir-et-cher", en: "loir-et-cher" } },
      { id: "FR-45", parent: "FR-CVL", slugs: { fr: "loiret", en: "loiret" } },
      { id: "FR-20R", slugs: { fr: "corse", en: "corsica" } },
      { id: "FR-2A", parent: "FR-20R", slugs: { fr: "corse-du-sud", en: "corse-du-sud" } },
      { id: "FR-2B", parent: "FR-20R", slugs: { fr: "haute-corse", en: "haute-corse" } },
      { id: "FR-GES", slugs: { fr: "grand-est", en: "grand-est" } },
      { id: "FR-08", parent: "FR-GES", slugs: { fr: "ardennes", en: "ardennes" } },
      { id: "FR-10", parent: "FR-GES", slugs: { fr: "aube", en: "aube" } },
      { id: "FR-67", parent: "FR-GES", slugs: { fr: "bas-rhin", en: "bas-rhin" } },
      { id: "FR-68", parent: "FR-GES", slugs: { fr: "haut-rhin", en: "haut-rhin" } },
      { id: "FR-52", parent: "FR-GES", slugs: { fr: "haute-marne", en: "haute-marne" } },
      { id: "FR-51", parent: "FR-GES", slugs: { fr: "marne", en: "marne" } },
      {
        id: "FR-54",
        parent: "FR-GES",
        slugs: { fr: "meurthe-et-moselle", en: "meurthe-et-moselle" },
      },
      { id: "FR-55", parent: "FR-GES", slugs: { fr: "meuse", en: "meuse" } },
      { id: "FR-57", parent: "FR-GES", slugs: { fr: "moselle", en: "moselle" } },
      { id: "FR-88", parent: "FR-GES", slugs: { fr: "vosges", en: "vosges" } },
      { id: "FR-HDF", slugs: { fr: "hauts-de-france", en: "hauts-de-france" } },
      { id: "FR-02", parent: "FR-HDF", slugs: { fr: "aisne", en: "aisne" } },
      { id: "FR-59", parent: "FR-HDF", slugs: { fr: "nord", en: "nord" } },
      { id: "FR-60", parent: "FR-HDF", slugs: { fr: "oise", en: "oise" } },
      { id: "FR-62", parent: "FR-HDF", slugs: { fr: "pas-de-calais", en: "pas-de-calais" } },
      { id: "FR-80", parent: "FR-HDF", slugs: { fr: "somme", en: "somme" } },
      { id: "FR-IDF", slugs: { fr: "ile-de-france", en: "ile-de-france" } },
      { id: "FR-91", parent: "FR-IDF", slugs: { fr: "essonne", en: "essonne" } },
      { id: "FR-92", parent: "FR-IDF", slugs: { fr: "hauts-de-seine", en: "hauts-de-seine" } },
      { id: "FR-75", parent: "FR-IDF", slugs: { fr: "paris", en: "paris" } },
      { id: "FR-77", parent: "FR-IDF", slugs: { fr: "seine-et-marne", en: "seine-et-marne" } },
      {
        id: "FR-93",
        parent: "FR-IDF",
        slugs: { fr: "seine-saint-denis", en: "seine-saint-denis" },
      },
      { id: "FR-95", parent: "FR-IDF", slugs: { fr: "val-d-oise", en: "val-d-oise" } },
      { id: "FR-94", parent: "FR-IDF", slugs: { fr: "val-de-marne", en: "val-de-marne" } },
      { id: "FR-78", parent: "FR-IDF", slugs: { fr: "yvelines", en: "yvelines" } },
      { id: "FR-NOR", slugs: { fr: "normandie", en: "normandy" } },
      { id: "FR-14", parent: "FR-NOR", slugs: { fr: "calvados", en: "calvados" } },
      { id: "FR-27", parent: "FR-NOR", slugs: { fr: "eure", en: "eure" } },
      { id: "FR-50", parent: "FR-NOR", slugs: { fr: "manche", en: "manche" } },
      { id: "FR-61", parent: "FR-NOR", slugs: { fr: "orne", en: "orne" } },
      { id: "FR-76", parent: "FR-NOR", slugs: { fr: "seine-maritime", en: "seine-maritime" } },
      { id: "FR-NAQ", slugs: { fr: "nouvelle-aquitaine", en: "nouvelle-aquitaine" } },
      { id: "FR-16", parent: "FR-NAQ", slugs: { fr: "charente", en: "charente" } },
      {
        id: "FR-17",
        parent: "FR-NAQ",
        slugs: { fr: "charente-maritime", en: "charente-maritime" },
      },
      { id: "FR-19", parent: "FR-NAQ", slugs: { fr: "correze", en: "correze" } },
      { id: "FR-23", parent: "FR-NAQ", slugs: { fr: "creuse", en: "creuse" } },
      { id: "FR-79", parent: "FR-NAQ", slugs: { fr: "deux-sevres", en: "deux-sevres" } },
      { id: "FR-24", parent: "FR-NAQ", slugs: { fr: "dordogne", en: "dordogne" } },
      { id: "FR-33", parent: "FR-NAQ", slugs: { fr: "gironde", en: "gironde" } },
      { id: "FR-87", parent: "FR-NAQ", slugs: { fr: "haute-vienne", en: "haute-vienne" } },
      { id: "FR-40", parent: "FR-NAQ", slugs: { fr: "landes", en: "landes" } },
      { id: "FR-47", parent: "FR-NAQ", slugs: { fr: "lot-et-garonne", en: "lot-et-garonne" } },
      {
        id: "FR-64",
        parent: "FR-NAQ",
        slugs: { fr: "pyrenees-atlantiques", en: "pyrenees-atlantiques" },
      },
      { id: "FR-86", parent: "FR-NAQ", slugs: { fr: "vienne", en: "vienne" } },
      { id: "FR-OCC", slugs: { fr: "occitanie", en: "occitania" } },
      { id: "FR-09", parent: "FR-OCC", slugs: { fr: "ariege", en: "ariege" } },
      { id: "FR-11", parent: "FR-OCC", slugs: { fr: "aude", en: "aude" } },
      { id: "FR-12", parent: "FR-OCC", slugs: { fr: "aveyron", en: "aveyron" } },
      { id: "FR-30", parent: "FR-OCC", slugs: { fr: "gard", en: "gard" } },
      { id: "FR-32", parent: "FR-OCC", slugs: { fr: "gers", en: "gers" } },
      { id: "FR-31", parent: "FR-OCC", slugs: { fr: "haute-garonne", en: "haute-garonne" } },
      { id: "FR-65", parent: "FR-OCC", slugs: { fr: "hautes-pyrenees", en: "hautes-pyrenees" } },
      { id: "FR-34", parent: "FR-OCC", slugs: { fr: "herault", en: "herault" } },
      { id: "FR-46", parent: "FR-OCC", slugs: { fr: "lot", en: "lot" } },
      { id: "FR-48", parent: "FR-OCC", slugs: { fr: "lozere", en: "lozere" } },
      {
        id: "FR-66",
        parent: "FR-OCC",
        slugs: { fr: "pyrenees-orientales", en: "pyrenees-orientales" },
      },
      { id: "FR-81", parent: "FR-OCC", slugs: { fr: "tarn", en: "tarn" } },
      { id: "FR-82", parent: "FR-OCC", slugs: { fr: "tarn-et-garonne", en: "tarn-et-garonne" } },
      { id: "FR-PDL", slugs: { fr: "pays-de-la-loire", en: "pays-de-la-loire" } },
      { id: "FR-44", parent: "FR-PDL", slugs: { fr: "loire-atlantique", en: "loire-atlantique" } },
      { id: "FR-49", parent: "FR-PDL", slugs: { fr: "maine-et-loire", en: "maine-et-loire" } },
      { id: "FR-53", parent: "FR-PDL", slugs: { fr: "mayenne", en: "mayenne" } },
      { id: "FR-72", parent: "FR-PDL", slugs: { fr: "sarthe", en: "sarthe" } },
      { id: "FR-85", parent: "FR-PDL", slugs: { fr: "vendee", en: "vendee" } },
      {
        id: "FR-PAC",
        slugs: { fr: "provence-alpes-cote-d-azur", en: "provence-alpes-cote-d-azur" },
      },
      {
        id: "FR-04",
        parent: "FR-PAC",
        slugs: { fr: "alpes-de-haute-provence", en: "alpes-de-haute-provence" },
      },
      { id: "FR-06", parent: "FR-PAC", slugs: { fr: "alpes-maritimes", en: "alpes-maritimes" } },
      { id: "FR-13", parent: "FR-PAC", slugs: { fr: "bouches-du-rhone", en: "bouches-du-rhone" } },
      { id: "FR-05", parent: "FR-PAC", slugs: { fr: "hautes-alpes", en: "hautes-alpes" } },
      { id: "FR-83", parent: "FR-PAC", slugs: { fr: "var", en: "var" } },
      { id: "FR-84", parent: "FR-PAC", slugs: { fr: "vaucluse", en: "vaucluse" } },
    ],
  },
};

/**
 * The overseas regions that are places of their own — a country's rung in the hierarchy, the map
 * included (ADR 0016) —, by their ISO 3166-1 code, with the country they belong to: the tree writes
 * « France » beside them, and a stamp prints it under their name.
 */
export const OVERSEAS: Record<string, string> = {
  GP: "FR",
  MQ: "FR",
  GF: "FR",
  RE: "FR",
  YT: "FR",
};

/** A terroir's outline: 8 to 16 points, `[lon, lat]`, drawn loosely around it. */
export type TerroirOutline = ReadonlyArray<readonly [number, number]>;

/**
 * The terroirs of the recipes whose place is an area rather than a town, by `countryCode|regionId`
 * — washed in the recipe's ink on the map and on its waypoint. Each outline is researched and
 * justified in its recipes' records (`docs/recipes/<id>.md`, « Terroir »); a town (Hanoi, Fez)
 * has none and stays a pin alone. A terroir is a place, never a filter: the search knows nothing
 * of it.
 */
export const TERROIRS: Record<string, TerroirOutline> = {
  // The Parc naturel régional de l'Avesnois (about 124 000 ha): the Sambre and the Belgian border
  // to the north and east, the Thiérache to the south, the forest of Mormal to the west.
  "FR|avesnois": [
    [3.58, 50.25],
    [3.72, 50.31],
    [3.86, 50.31],
    [4.0, 50.33],
    [4.16, 50.29],
    [4.22, 50.18],
    [4.23, 50.05],
    [4.17, 49.97],
    [4.02, 49.96],
    [3.86, 49.99],
    [3.72, 50.04],
    [3.6, 50.12],
  ],
  // Isan, Thailand's twenty north-eastern provinces on the Khorat plateau: the Mekong to the north
  // and east, the Dângrêk range to the south, the Phetchabun range to the west.
  "TH|isan": [
    [101.3, 17.9],
    [101.65, 17.9],
    [102.75, 17.88],
    [103.7, 18.4],
    [104.78, 17.4],
    [104.75, 16.55],
    [105.2, 16.05],
    [105.6, 15.3],
    [105.2, 14.35],
    [103.6, 14.4],
    [102.9, 14.2],
    [101.5, 14.35],
    [101.3, 15.6],
    [101.35, 16.8],
  ],
  // Minas Gerais, the state (14°14′ to 22°54′ S, 39°52′ to 51°03′ W): Bahia to the north, Espírito
  // Santo and Rio de Janeiro to the east, São Paulo to the south, the Triângulo to the west.
  "BR|minas-gerais": [
    [-44.2, -14.25],
    [-42.5, -14.9],
    [-40.9, -15.9],
    [-39.9, -17.6],
    [-41.2, -19.3],
    [-41.8, -20.8],
    [-43.4, -22.3],
    [-44.6, -22.85],
    [-46.6, -22.6],
    [-47.5, -20.4],
    [-49.5, -20.1],
    [-51.0, -19.7],
    [-49.8, -18.6],
    [-47.4, -17.6],
    [-47.3, -15.9],
    [-45.9, -14.9],
  ],
  // Luang Namtha province (about 9 300 km²): Yunnan to the north, the Mekong and Myanmar to the
  // north-west, Bokeo to the south-west, Oudomxay to the east.
  "LA|luang-namtha": [
    [100.55, 21.1],
    [100.85, 21.35],
    [101.15, 21.6],
    [101.5, 21.55],
    [101.75, 21.3],
    [101.85, 21.0],
    [101.75, 20.7],
    [101.55, 20.4],
    [101.2, 20.35],
    [100.9, 20.55],
    [100.6, 20.75],
  ],
};

/** A place's terroir, if it is an area. */
export const terroirOf = (countryCode: string, regionId?: string): TerroirOutline | undefined =>
  regionId ? TERROIRS[`${countryCode}|${regionId}`] : undefined;

/** A subdivision's structure, by its ISO 3166-2 code. */
export function subdivisionStructure(code: string): SubdivisionStructure | undefined {
  const cc = code.slice(0, 2);
  return DETAILED_COUNTRIES[cc]?.subdivisions.find((s) => s.id === code);
}

/** A subdivision and those above it, top rung first (`FR-59` → `["FR-HDF", "FR-59"]`). */
export function subdivisionPathOf(code: string): string[] {
  const path: string[] = [];
  for (
    let s = subdivisionStructure(code);
    s;
    s = s.parent ? subdivisionStructure(s.parent) : undefined
  )
    path.unshift(s.id);
  return path;
}
