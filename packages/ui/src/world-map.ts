// Opt-in entry point `@atlas-gourmand/ui/world-map` (~185 KB of outlines).
// Importing it registers the outlines of the 229 countries with `AtlasMap` and
// `Waypoint`: without it both components work, but only show the atlas grid —
// the pins, for their part, stay in place, since the projection doesn't depend
// on the outlines.
//
// Borders derived from Natural Earth 1:50m (naturalearthdata.com), public
// domain — no attribution required, but it is given in the readme.
// Regeneration: `node scripts/generate-world-map.mjs <countries-50m.json> <ne_50m_admin_0_countries.geojson>`
import { WORLD_COUNTRIES } from "./components/map/world-map.generated";
import { registerWorldMap } from "./components/map/geo";

registerWorldMap(WORLD_COUNTRIES);

export { WORLD_COUNTRIES };
