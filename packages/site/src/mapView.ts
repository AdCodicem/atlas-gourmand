import type { AtlasView, MapPlace } from "@atlas-gourmand/ui";

/*
 * The map's view in its address (#187): one parameter, `view`, naming the rung with the search's
 * keys — `k:LA` (a country), `r:VN|hanoi` (a region), `s:FR-59` (a detailed country's
 * subdivision) —, the same in both languages; the world, and a continent (which the search's tree
 * has no key for), are the bare address. Pure: no content, no React — the map's page reads and
 * writes it, a recipe's page writes its waypoint's link with it.
 */

/** The address's parameter. */
export const MAP_VIEW_PARAM = "view";

/** The key naming a view — none for the world or a continent. */
export function mapViewKey(view: AtlasView): string | undefined {
  const cc = view.countryCode?.toUpperCase();
  if (!cc) return undefined;
  switch (view.level) {
    case "country":
      return `k:${cc}`;
    case "region":
      // A region the places don't key by id can't be named in an address: its country stands in.
      return view.regionId ? `r:${cc}|${view.regionId}` : `k:${cc}`;
    case "subdivision":
      return view.subdivision ? `s:${view.subdivision}` : `k:${cc}`;
    default:
      return undefined;
  }
}

/** The query naming a view (`?view=s%3AFR-59`), empty for the world. */
export function mapViewQuery(view: AtlasView): string {
  const key = mapViewKey(view);
  return key ? `?${new URLSearchParams({ [MAP_VIEW_PARAM]: key })}` : "";
}

const WORLD: AtlasView = { level: "world" };

/**
 * The view an address names, among the map's places: a key no place stands in — a country, a
 * region or a subdivision without a recipe, a word the map doesn't know — is the world.
 */
export function readMapView(
  query: string | URLSearchParams,
  places: readonly MapPlace[],
): AtlasView {
  const params = typeof query === "string" ? new URLSearchParams(query) : query;
  const key = params.get(MAP_VIEW_PARAM) ?? "";
  const body = key.slice(2);
  switch (key.slice(0, 2)) {
    case "k:": {
      const place = places.find((p) => p.countryCode.toUpperCase() === body);
      return place ? { level: "country", countryCode: place.countryCode } : WORLD;
    }
    case "r:": {
      const [cc, regionId] = body.split("|");
      const place = places.find(
        (p) => p.countryCode.toUpperCase() === cc && p.regionId && p.regionId === regionId,
      );
      return place
        ? {
            level: "region",
            countryCode: place.countryCode,
            regionId: place.regionId,
            region: place.region,
          }
        : WORLD;
    }
    case "s:": {
      const place = places.find((p) => p.subdivisions?.some((s) => s.id === body));
      return place
        ? { level: "subdivision", countryCode: place.countryCode, subdivision: body }
        : WORLD;
    }
    default:
      return WORLD;
  }
}

/** What a recipe's place is, as its page knows it: its card's country and region, its places. */
export interface RecipePlace {
  countryCode: string;
  regionId?: string;
  /** Its country, then its region and department in a detailed country (ADR 0016) */
  places: readonly { id: string }[];
}

/**
 * The view the map opens on from a recipe's waypoint: its department in a detailed country, its
 * region, its country when it names neither.
 */
export function recipeMapView({ countryCode, regionId, places }: RecipePlace): AtlasView {
  const subdivision = places.length > 1 ? places.at(-1)!.id : undefined;
  if (subdivision) return { level: "subdivision", countryCode, subdivision };
  if (regionId) return { level: "region", countryCode, regionId };
  return { level: "country", countryCode };
}
