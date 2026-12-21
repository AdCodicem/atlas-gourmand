// Opt-in entry point `@atlas-gourmand/ui/subdivisions` — the inner boundaries of the countries the
// journal details (ADR 0016): France's thirteen regions and ninety-six departments of
// metropolitan France (the five overseas regions are places of their own on the world map).
// Importing it registers them with `AtlasMap` and `Waypoint`: without it both still work, and
// simply draw no inner boundary. A page that shows a waypoint alone needn't ship them:
// `waypointBorders` picks, where the page is built, the few lines its vignette draws, which the
// page carries and hands to `Waypoint` (`borders`). A page whose map walks a detailed country
// fetches the same file once hydrated (ADR 0017): the app hands its address down
// (`MapDataProvider`, from `@atlas-gourmand/ui/subdivisions.json?url`). Detailing another country
// is generating its entry into `subdivisions.json`.
//
// Boundaries derived from Natural Earth 1:10m admin-1 states and provinces
// (naturalearthdata.com), public domain — no attribution required, but it is given in the readme.
// Regeneration: `node scripts/generate-subdivisions.mjs <ne_10m_admin_1_states_provinces.geojson>`
import data from "./components/map/subdivisions.json";
import {
  bordersInView,
  registerSubdivisions,
  subdivisionPath,
  subdivisionPathAt,
  type CountrySubdivisions,
} from "./components/map/subdivisions";
import type { WorldCountry } from "./components/map/geo";
import outlines from "./components/map/world-map.json";
import type { WaypointProps } from "./components/recipe/Waypoint";
import { waypointCamera } from "./components/recipe/waypointFrame";

/** Every detailed country's subdivisions, by lowercase ISO 3166-1 alpha-2 code. */
export const SUBDIVISIONS: Readonly<Record<string, CountrySubdivisions>> =
  data as unknown as Record<string, CountrySubdivisions>;

/** The world's outlines, read without registering them: this entry frames, the world map draws. */
const WORLD_COUNTRIES = outlines as unknown as Record<string, WorldCountry>;

registerSubdivisions(SUBDIVISIONS);

export { subdivisionPath, subdivisionPathAt, type CountrySubdivisions };

/**
 * The inner boundaries a `Waypoint` with these props draws — those of its own country that reach
 * across its frame, by rung —, or nothing for a country the journal doesn't detail: plain data (a
 * few KB), which a page's loader computes where the page is built and carries in its data, for
 * the waypoint's `borders`. The vignette is framed as from the world's outlines, whatever the
 * registry holds.
 */
export function waypointBorders(
  place: Pick<WaypointProps, "countryCode" | "lat" | "lon" | "frame" | "ratio" | "terroir">,
): Record<string, CountrySubdivisions> {
  const cc = place.countryCode.toLowerCase();
  const subs = SUBDIVISIONS[cc];
  if (!subs) return {};
  const { camera } = waypointCamera(place, WORLD_COUNTRIES);
  return { [cc]: bordersInView(camera, subs) };
}
