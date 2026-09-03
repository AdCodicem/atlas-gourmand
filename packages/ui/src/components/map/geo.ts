import { buildIsoIndex, countryKey } from "../../countryIndex";
import { boxOfBounds, type Box } from "./projection";

/**
 * Les cinq continents du carnet. Les Amériques restent d'un seul tenant, comme
 * dans le filtre « Explorer » et comme on en parle en français — on dit qu'on
 * a mangé « en Amérique du Sud », mais on feuillette « les Amériques ».
 */
export type ContinentId = "africa" | "americas" | "asia" | "europe" | "oceania";

export const CONTINENT_IDS: ContinentId[] = ["africa", "americas", "asia", "europe", "oceania"];

/**
 * Un pays de la mappemonde, tel que le génère `scripts/generate-world-map.mjs`.
 * Les noms de champs sont courts parce qu'ils sont répétés 229 fois dans le
 * fichier généré.
 */
export interface WorldCountry {
  /** Nom français (Natural Earth) */
  n: string;
  /** Nom anglais */
  e: string;
  /** Continent */
  c: ContinentId;
  /** Coin haut-gauche du tracé, dans le repère monde */
  x: number;
  /** Coin haut du tracé, dans le repère monde */
  y: number;
  /** Facteur d'échelle de la grille locale vers le repère monde */
  k: number;
  /** Cadre de cadrage [x, y, l, h] — sans les territoires lointains */
  b: Box;
  /** Tracé, dans la grille locale du pays */
  d: string;
}

/**
 * Cadrage de chaque continent, en degrés (ouest, sud, est, nord). Écrit à la
 * main plutôt que déduit des pays qui le composent : la Russie est européenne
 * pour Natural Earth, et une Europe calculée s'étirerait jusqu'au Pacifique.
 */
const BOUNDS: Record<ContinentId, [number, number, number, number]> = {
  africa: [-20, -36, 52, 38],
  americas: [-170, -56, -33, 73],
  asia: [25, -11, 150, 57],
  europe: [-25, 34, 45, 71],
  oceania: [110, -48, 180, -6],
};

export const CONTINENT_LABELS: Record<ContinentId, string> = {
  africa: "Afrique",
  americas: "Amériques",
  asia: "Asie",
  europe: "Europe",
  oceania: "Océanie",
};

const views = {} as Record<ContinentId, Box>;
/** Cadre d'un continent dans le repère monde. */
export function continentView(id: ContinentId): Box {
  return (views[id] ??= boxOfBounds(...BOUNDS[id]));
}

/**
 * Registre des silhouettes de pays, alimenté par l'import de
 * `@atlas-gourmand/ui/world-map` — opt-in, sur le modèle de `country-maps` :
 * les tracés ne pèsent que sur les pages qui montrent une carte. Sans lui,
 * `AtlasMap` et `Waypoint` restent fonctionnels mais n'affichent pas de fond
 * de carte.
 */
let registry: Record<string, WorldCountry> = {};
let index: Map<string, string> | null = null;

export function registerWorldMap(countries: Record<string, WorldCountry>): void {
  registry = { ...registry, ...countries };
  index = null;
}

/** Toutes les silhouettes enregistrées, par code ISO 3166-1 alpha-2. */
export function worldMap(): Record<string, WorldCountry> {
  return registry;
}

/** Vrai dès que les tracés ont été chargés. */
export function hasWorldMap(): boolean {
  return Object.keys(registry).length > 0;
}

/** Code ISO2 d'un pays nommé en français, en anglais, ou déjà en code. */
export function lookupCountryCode(country: string): string | undefined {
  const codes = Object.keys(registry);
  if (!codes.length) return undefined;
  // Les graphies du jeu de données priment sur celles de CLDR : Natural Earth
  // écrit « Viêt Nam », le carnet « Việt Nam », CLDR « Vietnam » — les trois
  // doivent répondre, et la normalisation les ramène au même mot.
  index ??= buildIsoIndex(codes, (cc) => [registry[cc].n, registry[cc].e]);
  return index.get(countryKey(country));
}

/** Silhouette d'un pays nommé en français, en anglais, ou par son code. */
export function lookupCountry(country: string): WorldCountry | undefined {
  const cc = lookupCountryCode(country);
  return cc ? registry[cc] : undefined;
}

/**
 * Le pays tel qu'il doit s'afficher. La graphie du carnet l'emporte toujours
 * sur celle du jeu de données : le contenu écrit « Việt Nam », Natural Earth
 * « Viêt Nam », et c'est le carnet qui a raison — les noms de lieux gardent
 * leur langue et leurs diacritiques. Le nom du jeu de données ne sert donc que
 * lorsque l'appelant n'a rien écrit à afficher, c'est-à-dire un code ISO 2.
 */
export function countryLabel(country: string): string {
  if (!/^[A-Za-z]{2}$/.test(country)) return country;
  return lookupCountry(country)?.n ?? country;
}
