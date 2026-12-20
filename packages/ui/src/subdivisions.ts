// Opt-in entry point `@atlas-gourmand/ui/subdivisions` — the inner boundaries of the countries the
// journal details (ADR 0016): France's thirteen regions and ninety-six departments of
// metropolitan France (the five overseas regions are places of their own on the world map).
// Importing it registers them with `AtlasMap` and `Waypoint`: without it both still work, and
// simply draw no inner boundary. A page that shows a waypoint alone needn't ship them:
// `waypointBorders` picks, where the page is built, the few lines its vignette draws, which the
// page carries and hands to `Waypoint` (`borders`). Detailing another country is generating its
// data and registering it below.
//
// Boundaries derived from Natural Earth 1:10m admin-1 states and provinces
// (naturalearthdata.com), public domain — no attribution required, but it is given in the readme.
// Regeneration: `node scripts/generate-subdivisions.mjs <ne_10m_admin_1_states_provinces.geojson>`
import { FR_SUBDIVISIONS } from "./components/map/subdivisions/fr.generated";
import {
  bordersInView,
  registerSubdivisions,
  subdivisionPath,
  subdivisionPathAt,
  type CountrySubdivisions,
} from "./components/map/subdivisions";
import { WORLD_COUNTRIES } from "./components/map/world-map.generated";
import type { WaypointProps } from "./components/recipe/Waypoint";
import { waypointCamera } from "./components/recipe/waypointFrame";

export const SUBDIVISIONS: Readonly<Record<string, CountrySubdivisions>> = { fr: FR_SUBDIVISIONS };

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
