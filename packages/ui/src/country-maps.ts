// Opt-in entry point `@atlas-gourmand/ui/country-maps` (~200 KB of paths).
// Importing it registers the silhouettes of the world's countries with `Stamp`:
// any country without a hand-drawn motif then gets its map instead of the compass
// rose. Silhouettes derived from mapsicon (© djaiss, attribution required).
import { COUNTRY_MAP_PATHS } from "./components/stamps/country-maps.generated";
import { registerCountryMaps } from "./components/stamps/motifs";

registerCountryMaps(COUNTRY_MAP_PATHS);

export { COUNTRY_MAP_PATHS };
