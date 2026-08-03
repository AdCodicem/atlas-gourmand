// Point d'entrée opt-in `@atlas-gourmand/ui/country-maps` (~200 Ko de tracés).
// L'importer enregistre les silhouettes des pays du monde auprès de `Stamp` :
// tout pays sans motif dessiné main reçoit alors sa carte plutôt que la rose
// des vents. Silhouettes dérivées de mapsicon (© djaiss, attribution requise).
import { COUNTRY_MAP_PATHS } from "./components/stamps/country-maps.generated";
import { registerCountryMaps } from "./components/stamps/motifs";

registerCountryMaps(COUNTRY_MAP_PATHS);

export { COUNTRY_MAP_PATHS };
