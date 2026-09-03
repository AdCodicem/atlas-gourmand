// Point d'entrée opt-in `@atlas-gourmand/ui/world-map` (~185 Ko de tracés).
// L'importer enregistre les silhouettes des 229 pays auprès d'`AtlasMap` et de
// `Waypoint` : sans lui les deux composants fonctionnent, mais ne montrent que
// le quadrillage de l'atlas — les épingles, elles, restent à leur place, la
// projection ne dépend pas des tracés.
//
// Frontières dérivées de Natural Earth 1:50m (naturalearthdata.com), domaine
// public — aucune attribution requise, mais elle est portée au readme.
// Régénération : `node scripts/generate-world-map.mjs <countries-50m.json> <ne_50m_admin_0_countries.geojson>`
import { WORLD_COUNTRIES } from "./components/map/world-map.generated";
import { registerWorldMap } from "./components/map/geo";

registerWorldMap(WORLD_COUNTRIES);

export { WORLD_COUNTRIES };
