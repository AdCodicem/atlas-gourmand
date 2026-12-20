// Opt-in entry point `@atlas-gourmand/ui/world-map` (~185 KB of outlines).
// Importing it registers the outlines of the 234 countries and overseas regions with `AtlasMap` and
// `Waypoint`: without it both components work, but only show the atlas grid —
// the pins, for their part, stay in place, since the projection doesn't depend
// on the outlines. A page that shows a waypoint alone needn't ship them:
// `waypointOutlines` picks, where the page is built, the few its vignette
// draws, which the page carries and hands to `Waypoint` (`outlines`).
//
// Borders derived from Natural Earth 1:50m (naturalearthdata.com), public
// domain — no attribution required, but it is given in the readme.
// Regeneration: `node scripts/generate-world-map.mjs <countries-50m.json> <ne_50m_admin_0_countries.geojson>`
import { WORLD_COUNTRIES } from "./components/map/world-map.generated";
import { registerWorldMap, type WorldCountry } from "./components/map/geo";
import type { WaypointProps } from "./components/recipe/Waypoint";
import { waypointOutlinesIn } from "./components/recipe/waypointFrame";
import { rangeOutlinesIn, type RangeFraming } from "./components/map/rangeFrame";

registerWorldMap(WORLD_COUNTRIES);

export { WORLD_COUNTRIES };

/**
 * The outlines a `Waypoint` with these props draws — the countries across its frame, each one
 * whole, and its own —, out of the world's 234, in their order: plain data (a dozen countries,
 * ~20 KB rather than ~185 KB), which a page's loader computes where the page is built and carries
 * in its data, for the waypoint's `outlines`. The waypoint then draws exactly what it would from
 * the registry, and the page's script imports no map.
 */
export function waypointOutlines(
  place: Pick<WaypointProps, "countryCode" | "lat" | "lon" | "frame" | "ratio" | "terroir">,
): Record<string, WorldCountry> {
  return waypointOutlinesIn(place, WORLD_COUNTRIES);
}

/**
 * The outlines a `RangeMap` with these props draws — the countries its still frame shows
 * (`countriesInView`) —, out of the world's 234, in their order: plain data a page's loader
 * computes where the page is built and carries for the map's `outlines`, as `waypointOutlines`
 * does for a waypoint.
 */
export function rangeMapOutlines(framing: RangeFraming): Record<string, WorldCountry> {
  return rangeOutlinesIn(framing, WORLD_COUNTRIES);
}
